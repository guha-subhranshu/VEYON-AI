import base64
import logging
import tempfile
from pathlib import Path

import cv2
import numpy as np
from fastapi import APIRouter, File, HTTPException, UploadFile
from starlette.concurrency import run_in_threadpool

from app.core.config import ALLOWED_IMAGE_EXT, ALLOWED_IMAGE_TYPES, settings
from app.core.utils import extension, save_upload_limited
from app.services.detector import ModelUnavailableError, detector, draw_detections, summarize

logger = logging.getLogger("veyon.image")
router = APIRouter(prefix="/api/detect", tags=["image"])


def _process_image_bytes(data: np.ndarray) -> dict:
    image = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if image is None:
        raise HTTPException(400, "The file could not be read as an image. It may be corrupted.")

    # Downscale very large photos; boxes are drawn on the resized copy.
    h, w = image.shape[:2]
    longest = max(h, w)
    if longest > settings.image_max_side:
        scale = settings.image_max_side / longest
        image = cv2.resize(
            image,
            (max(1, int(w * scale)), max(1, int(h * scale))),
            interpolation=cv2.INTER_AREA,
        )
        h, w = image.shape[:2]

    try:
        detections = detector.predict(image)
    except ModelUnavailableError as exc:
        raise HTTPException(503, str(exc))
    except Exception:
        logger.exception("Image detection failed")
        raise HTTPException(500, "Detection failed while processing this image.")

    annotated = draw_detections(image, detections)
    ok, buf = cv2.imencode(".jpg", annotated, [cv2.IMWRITE_JPEG_QUALITY, 90])
    if not ok:
        raise HTTPException(500, "Could not encode the processed image.")
    data_url = "data:image/jpeg;base64," + base64.b64encode(buf.tobytes()).decode()

    return {
        "image": data_url,
        "width": w,
        "height": h,
        "total_objects": len(detections),
        "counts": summarize(detections),
        "detections": [
            {"label": d["label"], "confidence": d["confidence"],
             "bbox": [round(v, 1) for v in d["bbox"]]}
            for d in sorted(detections, key=lambda d: -d["confidence"])
        ],
    }


@router.post("/image")
async def detect_image(file: UploadFile = File(...)):
    content_type = (file.content_type or "").split(";")[0].strip().lower()
    if extension(file.filename) not in ALLOWED_IMAGE_EXT or (
        content_type and content_type not in ALLOWED_IMAGE_TYPES
    ):
        raise HTTPException(400, "Unsupported file. Please upload a JPG, JPEG, PNG or WEBP image.")

    # Upload is streamed to a temp file (size-limited) and deleted right after decoding.
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "upload"
        await save_upload_limited(file, path, settings.max_image_size_mb)
        data = np.fromfile(str(path), dtype=np.uint8)

    return await run_in_threadpool(_process_image_bytes, data)
