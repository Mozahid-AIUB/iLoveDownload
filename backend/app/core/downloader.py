"""
In-memory progress tracking + background thread launcher for downloads.
v2: swap this for Celery + Redis for multi-worker/distributed setup.
"""

import threading
from typing import Dict, Any, Callable, Optional

from app.services.ytdlp_service import YTDLPService
from app.core.config import settings

# --- In-memory store ---
_progress: Dict[int, Dict[str, Any]] = {}


def get_progress(download_id: int) -> Dict[str, Any]:
    return _progress.get(
        download_id,
        {"status": "unknown", "progress": 0, "speed": None, "eta": None},
    )


def _update_progress(
    download_id: int,
    percent: float,
    speed: str,
    eta: str,
    status: str,
):
    _progress[download_id] = {
        "status": status,
        "progress": round(percent, 1),
        "speed": speed,
        "eta": eta,
    }


def start_download_thread(
    download_id: int,
    url: str,
    format_id: str,
    db_callback: Callable,
    title: Optional[str] = None,
):
    """Launch download in a daemon thread so FastAPI stays non-blocking."""

    def run():
        try:
            _progress[download_id] = {"status": "downloading", "progress": 0}

            filename = YTDLPService.download(
                url=url,
                format_id=format_id,
                output_dir=settings.DOWNLOAD_DIR,
                download_id=download_id,
                progress_callback=_update_progress,
                title=title,
            )

            _progress[download_id] = {
                "status": "done",
                "progress": 100,
                "filename": filename,
            }
            db_callback(download_id, "done", filename)

        except Exception as exc:
            _progress[download_id] = {
                "status": "error",
                "progress": 0,
                "error": str(exc),
            }
            db_callback(download_id, "error", None, str(exc))

    thread = threading.Thread(target=run, daemon=True)
    thread.start()

