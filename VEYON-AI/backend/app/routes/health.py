from fastapi import APIRouter, HTTPException

from app.core.config import settings
from app.services.detector import ModelUnavailableError, detector

router = APIRouter(prefix="/api", tags=["health"])


@router.get("/health")
def health():
    return {
        "status": "ok",
        "app": "VEYON AI",
        "model_name": settings.model_name,
        "model_loaded": detector.loaded,
        "model_error": detector.error,
    }


@router.get("/model-info")
def model_info():
    try:
        names = detector.class_names
    except ModelUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    return {
        "model_name": settings.model_name,
        "confidence_threshold": settings.confidence_threshold,
        "device": "cpu",
        "class_count": len(names),
        "classes": [names[k] for k in sorted(names)],
        "limits": {
            "max_image_size_mb": settings.max_image_size_mb,
            "max_video_size_mb": settings.max_video_size_mb,
            "max_video_duration_seconds": settings.max_video_duration,
        },
    }
