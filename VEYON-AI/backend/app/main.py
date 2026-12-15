"""VEYON AI backend entry point.  Run:  uvicorn app.main:app --host 0.0.0.0 --port $PORT"""
from contextlib import asynccontextmanager
import logging
import threading

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.routes import health, image, video
from app.services.detector import ModelUnavailableError, detector

logging.basicConfig(level=logging.INFO)


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Load the model in the background so the port opens immediately (Render health checks)."""
    def _load():
        try:
            detector.load()
        except ModelUnavailableError:
            pass  # reported by /api/health; retried on the first request

    threading.Thread(target=_load, daemon=True).start()
    yield


app = FastAPI(
    title="VEYON AI",
    description="See More. Detect Smarter.",
    version="1.0.0",
    lifespan=lifespan,
)

_allow_vercel = any(o in ("*.vercel.app", "https://*.vercel.app") for o in settings.cors_origins)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=r"https://.*\.vercel\.app" if _allow_vercel else None,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(image.router)
app.include_router(video.router)


@app.exception_handler(Exception)
async def unhandled(_: Request, exc: Exception):
    logging.getLogger("veyon").exception("Unhandled error")
    return JSONResponse(status_code=500, content={"detail": "Unexpected server error."})


@app.get("/")
def root():
    return {"name": "VEYON AI", "tagline": "See More. Detect Smarter.", "docs": "/docs"}
