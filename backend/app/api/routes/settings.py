from fastapi import APIRouter
from app.core.config import settings

router = APIRouter(tags=["settings"])


@router.get("/")
def get_settings():
    return {
        "app_name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "max_concurrent_downloads": settings.MAX_CONCURRENT_DOWNLOADS,
        "download_dir": settings.DOWNLOAD_DIR,
    }

