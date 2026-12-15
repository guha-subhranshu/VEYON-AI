"""Reusable YOLO detection service. The model is loaded once and reused."""
import logging
import threading
from collections import Counter

import cv2
import numpy as np

from app.core.config import settings

logger = logging.getLogger("veyon.detector")


class ModelUnavailableError(RuntimeError):
    """Raised when the YOLO model cannot be loaded."""


class Detector:
    def __init__(self) -> None:
        self._model = None
        self._lock = threading.Lock()   # protects loading AND inference (one model, CPU)
        self._error: str | None = None

    @property
    def loaded(self) -> bool:
        return self._model is not None

    @property
    def error(self) -> str | None:
        return self._error

    def load(self):
        """Load the model on first use. Ultralytics downloads weights automatically."""
        if self._model is not None:
            return self._model
        with self._lock:
            if self._model is not None:
                return self._model
            try:
                from ultralytics import YOLO  # imported lazily so the server boots fast

                logger.info("Loading model %s ...", settings.model_name)
                self._model = YOLO(settings.model_name)
                self._error = None
            except Exception as exc:  # network failure, bad name, missing torch...
                self._error = str(exc)
                logger.exception("Model loading failed")
                raise ModelUnavailableError(
                    "The AI model could not be loaded. If this is the first run, the server "
                    "may still be downloading the weights. Please try again in a minute."
                ) from exc
        return self._model

    @property
    def class_names(self) -> dict[int, str]:
        return dict(self.load().names)

    def predict(self, frame_bgr: np.ndarray) -> list[dict]:
        """Run YOLO on one BGR frame and return a list of detection dicts."""
        model = self.load()
        with self._lock:
            results = model.predict(
                frame_bgr,
                imgsz=settings.inference_size,
                conf=settings.confidence_threshold,
                device="cpu",
                verbose=False,
            )
        detections: list[dict] = []
        boxes = results[0].boxes
        if boxes is None:
            return detections
        names = results[0].names
        for xyxy, conf, cls in zip(
            boxes.xyxy.cpu().numpy(), boxes.conf.cpu().numpy(), boxes.cls.cpu().numpy()
        ):
            cid = int(cls)
            detections.append(
                {
                    "class_id": cid,
                    "label": names[cid],
                    "confidence": round(float(conf), 4),
                    "bbox": [float(v) for v in xyxy],  # x1, y1, x2, y2 in pixels
                }
            )
        return detections


# ---------- drawing helpers ----------

def _color_for(class_id: int) -> tuple[int, int, int]:
    """Stable BGR colour per class, drawn from a violet/blue-leaning palette."""
    palette = [
        (246, 92, 139), (250, 165, 96), (200, 120, 255), (255, 190, 60),
        (120, 220, 160), (90, 160, 255), (230, 110, 230), (80, 210, 240),
    ]
    return palette[class_id % len(palette)]


def draw_detections(frame: np.ndarray, items: list[dict]) -> np.ndarray:
    """Draw boxes + labels. Each item needs bbox/label/confidence; 'track_id' is optional."""
    out = frame.copy()
    h, w = out.shape[:2]
    scale = max(0.5, min(w, h) / 900)
    thickness = max(2, int(round(2 * scale)))
    for it in items:
        x1, y1, x2, y2 = [int(v) for v in it["bbox"]]
        color = _color_for(it["class_id"])
        cv2.rectangle(out, (x1, y1), (x2, y2), color, thickness)
        prefix = f"#{it['track_id']} " if it.get("track_id") is not None else ""
        text = f"{prefix}{it['label']} {it['confidence'] * 100:.0f}%"
        font_scale = 0.55 * scale
        (tw, th), base = cv2.getTextSize(text, cv2.FONT_HERSHEY_SIMPLEX, font_scale, 1)
        ty = y1 - 4 if y1 - th - base - 4 > 0 else y1 + th + base + 4
        cv2.rectangle(out, (x1, ty - th - base - 2), (x1 + tw + 6, ty + base - 2), color, -1)
        cv2.putText(out, text, (x1 + 3, ty - 3), cv2.FONT_HERSHEY_SIMPLEX,
                    font_scale, (20, 14, 30), 1, cv2.LINE_AA)
    return out


def summarize(detections: list[dict]) -> dict[str, int]:
    return dict(Counter(d["label"] for d in detections).most_common())


detector = Detector()
