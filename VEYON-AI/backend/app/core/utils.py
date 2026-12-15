"""Small helpers shared by the routes."""
import os
import time
from pathlib import Path
import tempfile

from fastapi import HTTPException, UploadFile

RESULTS_DIR = Path(tempfile.gettempdir()) / "veyon_results"
RESULTS_DIR.mkdir(parents=True, exist_ok=True)


def extension(filename: str | None) -> str:
    return os.path.splitext(filename or "")[1].lower()


async def save_upload_limited(upload: UploadFile, dest: Path, max_mb: float) -> int:
    """Stream an upload to disk, aborting with HTTP 413 if it exceeds the limit."""
    limit = int(max_mb * 1024 * 1024)
    written = 0
    with open(dest, "wb") as fh:
        while chunk := await upload.read(1024 * 1024):
            written += len(chunk)
            if written > limit:
                fh.close()
                dest.unlink(missing_ok=True)
                raise HTTPException(
                    status_code=413,
                    detail=f"File is too large. The limit is {max_mb:g} MB.",
                )
            fh.write(chunk)
    if written == 0:
        dest.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    return written


def cleanup_old_results(ttl_seconds: int) -> None:
    """Delete processed files older than the TTL (no database, no permanent storage)."""
    now = time.time()
    for f in RESULTS_DIR.glob("*"):
        try:
            if now - f.stat().st_mtime > ttl_seconds:
                f.unlink(missing_ok=True)
        except OSError:
            pass
