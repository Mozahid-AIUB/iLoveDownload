from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    APP_NAME: str = "iLoveDownload"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    DATABASE_URL: str = "sqlite:///./iloveDL.db"
    DOWNLOAD_DIR: str = str(Path(__file__).parent.parent.parent / "downloads")

    MAX_CONCURRENT_DOWNLOADS: int = 3

    class Config:
        env_file = ".env"


settings = Settings()

