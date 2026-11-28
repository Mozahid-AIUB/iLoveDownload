from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class DownloadInfoRequest(BaseModel):
    url: str


class FormatInfo(BaseModel):
    format_id: str
    format_name: str
    ext: str
    resolution: Optional[str] = None
    filesize: Optional[int] = None
    note: Optional[str] = None


class VideoInfo(BaseModel):
    title: str
    thumbnail: Optional[str] = None
    duration: Optional[int] = None
    uploader: Optional[str] = None
    platform: Optional[str] = None
    formats: List[FormatInfo]


class DownloadStartRequest(BaseModel):
    url: str
    format_id: str
    format_name: str
    title: Optional[str] = None
    thumbnail: Optional[str] = None


class DownloadResponse(BaseModel):
    id: int
    url: str
    title: Optional[str] = None
    thumbnail: Optional[str] = None
    format_name: Optional[str] = None
    file_path: Optional[str] = None
    file_size: Optional[float] = None
    status: str
    progress: float
    error_message: Optional[str] = None
    created_at: datetime
    completed_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class ProgressResponse(BaseModel):
    id: int
    status: str
    progress: float
    speed: Optional[str] = None
    eta: Optional[str] = None
    filename: Optional[str] = None
    error: Optional[str] = None

