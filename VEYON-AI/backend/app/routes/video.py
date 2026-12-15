import logging
import re
import shutil
import subprocess
import uuid
from collections import Counter
from pathlib import Path

import cv2
from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from starlette.concurrency import run_in_threadpool

from app.core.config import ALLOWED_VIDEO_EXT, ALLOWED_VIDEO_TYPES, settings
from app.core.utils import RESULTS_DIR, cleanup_old_results, extension, save_upload_limited
from app.services.detector import ModelUnavailableError, detector, draw_detections
from app.services.tracker import CentroidIoUTracker

logger = logging.getLogger("veyon.video")
router = APIRouter(prefix="/api", tags=["video"])


def _to_browser_mp4(src: Path, dst: Path) -> bool:
    """Re-encode to H.264 so every browser can play it. Returns False if unavailable."""
    try:
        import imageio_ffmpeg

        exe = imageio_ffmpeg.get_ffmpeg_exe()
        proc = subprocess.run(
            [exe, "-y", "-i", str(src), "-c:v", "libx264", "-preset", "veryfast",
             "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", str(dst)],
            capture_output=True, timeout=180,
        )
        return proc.returncode == 0 and dst.exists() and dst.stat().st_size > 0
    except Exception:
        return False


def _process(src: Path, out_raw: Path) -> dict:
    cap = cv2.VideoCapture(str(src))
    if not cap.isOpened():
        raise HTTPException(400, "The video could not be opened. Please upload a valid MP4 file.")
    writer = None
    try:
        fps = cap.get(cv2.CAP_PROP_FPS) or 0
        if fps <= 1 or fps > 120:
            fps = 25.0
        frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
        max_frames = int(settings.max_video_duration * fps) + 1
        if frame_count and frame_count > max_frames:
            raise HTTPException(
                413, f"Video is too long ({frame_count / fps:.0f}s). "
                     f"The limit is {settings.max_video_duration:g} seconds.")

        tracker = CentroidIoUTracker()
        last_items: list[dict] = []
        stride = max(1, settings.video_frame_stride)
        idx = analysed = 0
        size = None

        while True:
            ok, frame = cap.read()
            if not ok:
                break
            if idx >= max_frames:  # metadata lied about the length
                raise HTTPException(413, f"Video is too long. The limit is "
                                         f"{settings.max_video_duration:g} seconds.")
            h, w = frame.shape[:2]
            if w > settings.video_max_width:
                s = settings.video_max_width / w
                frame = cv2.resize(
                    frame,
                    (settings.video_max_width, max(2, int(h * s))),
                    interpolation=cv2.INTER_AREA,
                )
            if size is None:
                fh, fw = frame.shape[:2]
                size = (fw - fw % 2, fh - fh % 2)  # H.264 needs even dimensions
                if size[0] < 2 or size[1] < 2:
                    raise HTTPException(400, "The video resolution is too small to process.")
                writer = cv2.VideoWriter(str(out_raw), cv2.VideoWriter_fourcc(*"mp4v"), fps, size)
                if not writer.isOpened():
                    raise HTTPException(500, "Could not create the output video.")
            frame = frame[: size[1], : size[0]]

            if idx % stride == 0:
                last_items = tracker.update(detector.predict(frame))
                analysed += 1
            # Frames in between re-use the latest boxes (cheap, keeps video smooth)
            writer.write(draw_detections(frame, last_items))
            idx += 1

        if idx == 0:
            raise HTTPException(400, "The video contains no readable frames.")

        tracks = list(tracker.all_tracks.values())
        stable = [t for t in tracks if t.hits >= 2] or tracks  # ignore one-frame flickers
        by_label = Counter(t.label for t in stable)
        return {
            "frames_total": idx,
            "frames_analysed": analysed,
            "frame_stride": stride,
            "fps": round(fps, 1),
            "duration_seconds": round(idx / fps, 1),
            "unique_objects": len(stable),
            "counts": dict(by_label.most_common()),
            "tracks": [
                {"id": t.track_id, "label": t.label,
                 "max_confidence": round(t.best_confidence, 3), "detections": t.hits}
                for t in sorted(stable, key=lambda t: t.track_id)
            ],
        }
    finally:
        if writer is not None:
            writer.release()
        cap.release()


def _run_video_pipeline(src: Path, raw: Path, final: Path) -> tuple[dict, bool]:
    try:
        detector.load()
    except ModelUnavailableError as exc:
        raise HTTPException(503, str(exc))
    try:
        summary = _process(src, raw)
    except HTTPException:
        raise
    except Exception:
        logger.exception("Video processing failed")
        raise HTTPException(500, "Video processing failed. Try a shorter or smaller clip.")

    if _to_browser_mp4(raw, final):
        return summary, True
    # fall back to the OpenCV file; downloadable, may not play in every browser
    shutil.move(str(raw), str(final))
    return summary, False


@router.post("/detect/video")
async def detect_video(file: UploadFile = File(...)):
    content_type = (file.content_type or "").split(";")[0].strip().lower()
    if extension(file.filename) not in ALLOWED_VIDEO_EXT or (
        content_type and content_type not in ALLOWED_VIDEO_TYPES
    ):
        raise HTTPException(400, "Unsupported file. Please upload a short MP4 video.")

    cleanup_old_results(settings.result_ttl_seconds)
    job = uuid.uuid4().hex
    src = RESULTS_DIR / f"{job}_in.mp4"
    raw = RESULTS_DIR / f"{job}_raw.mp4"
    final = RESULTS_DIR / f"{job}.mp4"
    try:
        await save_upload_limited(file, src, settings.max_video_size_mb)
        summary, browser_ready = await run_in_threadpool(_run_video_pipeline, src, raw, final)
        return {"job_id": job, "video_url": f"/api/video/{job}",
                "browser_playable": browser_ready, **summary}
    except HTTPException:
        final.unlink(missing_ok=True)
        raise
    finally:
        src.unlink(missing_ok=True)  # never keep uploads
        raw.unlink(missing_ok=True)


@router.get("/video/{job_id}")
def get_video(job_id: str):
    if not re.fullmatch(r"[0-9a-f]{32}", job_id):
        raise HTTPException(400, "Invalid video id.")
    path = RESULTS_DIR / f"{job_id}.mp4"
    if not path.exists():
        raise HTTPException(404, "This processed video has expired. Please process it again.")
    return FileResponse(path, media_type="video/mp4", filename="veyon-processed.mp4")
