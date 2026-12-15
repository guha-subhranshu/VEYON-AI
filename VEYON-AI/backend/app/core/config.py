"""Application settings, read from environment variables (see .env.example)."""
import os
from dataclasses import dataclass, field
from pathlib import Path


BACKEND_DIR = Path(__file__).resolve().parents[2]


def _load_dotenv() -> None:
    """Tiny .env reader (no extra dependency). Real environment variables always win."""
    env = BACKEND_DIR / ".env"
    if not env.is_file():
        return
    for line in env.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, _, value = line.partition("=")
            os.environ.setdefault(key.strip(), value.strip().strip("\"'"))


_load_dotenv()


def _resolve_model_name(name: str) -> str:
    candidate = Path(name)
    if not candidate.is_absolute() and not candidate.exists():
        bundled = BACKEND_DIR / name
        if bundled.is_file():
            return str(bundled)
    return name


def _list(value: str) -> list[str]:
    return [v.strip().rstrip("/") for v in value.split(",") if v.strip()]


@dataclass(frozen=True)
class Settings:
    model_name: str = _resolve_model_name(os.getenv("MODEL_NAME", "yolov8n.pt"))
    confidence_threshold: float = float(os.getenv("CONFIDENCE_THRESHOLD", "0.35"))
    max_image_size_mb: float = float(os.getenv("MAX_IMAGE_SIZE_MB", "5"))
    max_video_size_mb: float = float(os.getenv("MAX_VIDEO_SIZE_MB", "15"))
    max_video_duration: float = float(os.getenv("MAX_VIDEO_DURATION", "15"))
    cors_origins: list[str] = field(
        default_factory=lambda: _list(
            os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
        )
    )
    # Inference tuning (CPU friendly)
    image_max_side: int = int(os.getenv("IMAGE_MAX_SIDE", "1280"))   # resize big photos first
    video_max_width: int = int(os.getenv("VIDEO_MAX_WIDTH", "640"))  # resize video frames
    video_frame_stride: int = int(os.getenv("VIDEO_FRAME_STRIDE", "3"))  # detect every Nth frame
    inference_size: int = int(os.getenv("INFERENCE_SIZE", "640"))
    result_ttl_seconds: int = int(os.getenv("RESULT_TTL_SECONDS", "600"))


settings = Settings()

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
ALLOWED_IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_VIDEO_TYPES = {"video/mp4", "application/octet-stream"}
ALLOWED_VIDEO_EXT = {".mp4"}
