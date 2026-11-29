import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import inspect, text

from app.api.routes import download, history, settings, stats
from app.core.config import settings as app_settings
from app.core.database import engine
from app.models.download import Base, Download


def ensure_download_columns(target_engine) -> None:
    """Safely add new columns to an existing downloads table (SQLite & PostgreSQL)."""
    table = Download.__tablename__
    inspector = inspect(target_engine)
    if not inspector.has_table(table):
        return
    existing = {col["name"] for col in inspector.get_columns(table)}
    with target_engine.begin() as conn:
        if "client_id" not in existing:
            conn.execute(text(f"ALTER TABLE {table} ADD COLUMN client_id VARCHAR(64)"))
        if "hidden" not in existing:
            conn.execute(
                text(f"ALTER TABLE {table} ADD COLUMN hidden BOOLEAN NOT NULL DEFAULT FALSE")
            )


# Create DB tables on startup and run lightweight column migrations
Base.metadata.create_all(bind=engine)
ensure_download_columns(engine)

# Ensure downloads directory exists
os.makedirs(app_settings.DOWNLOAD_DIR, exist_ok=True)

app = FastAPI(
    title=app_settings.APP_NAME,
    version=app_settings.APP_VERSION,
    description="Download videos & audio from 1000+ platforms",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# CORS — allow all origins in dev; restrict in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API routes
app.include_router(download.router, prefix="/api/download")
app.include_router(history.router, prefix="/api/history")
app.include_router(settings.router, prefix="/api/settings")
app.include_router(stats.router, prefix="/api/stats")


@app.get("/api/health")
def health_check():
    import shutil
    import yt_dlp
    from app.services import ytdlp_service

    return {
        "status": "ok",
        "ytdlp_version": yt_dlp.version.__version__,
        "has_node": bool(shutil.which("node") or shutil.which("nodejs")),
        "has_deno": bool(shutil.which("deno")),
        "has_cookies": bool(os.environ.get("YOUTUBE_COOKIES", "").strip()),
        "cookies_loaded": ytdlp_service.LAST_COOKIES_COUNT,
        "last_ytdlp_error": ytdlp_service.LAST_YTDLP_ERROR,
    }

# Serve frontend (must be last — catches all unmatched routes)
frontend_path = Path(__file__).parent.parent.parent / "frontend"
if frontend_path.exists():
    app.mount("/", StaticFiles(directory=str(frontend_path), html=True), name="frontend")

