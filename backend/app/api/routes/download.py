import asyncio
import json
import os

from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Query, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.database import get_db, SessionLocal
from app.core.downloader import get_progress, start_download_thread
from app.models.download import Download
from app.schemas.download import (
    DownloadInfoRequest,
    DownloadStartRequest,
    DownloadResponse,
    FormatInfo,
    ProgressResponse,
    VideoInfo,
)
from app.services import ytdlp_service
from app.services.ytdlp_service import YTDLPService, friendly_error_message
from app.services import rapidapi_youtube
from app.utils.helpers import get_platform_name

router = APIRouter(tags=["download"])


# ------------------------------------------------------------------ #
#  POST /info — Fetch video metadata + available formats              #
# ------------------------------------------------------------------ #
@router.post("/info", response_model=VideoInfo)
async def get_download_info(request: DownloadInfoRequest):
    try:
        info = YTDLPService.get_video_info(request.url)
        raw_formats = YTDLPService.parse_formats(info)
        return VideoInfo(
            title=info.get("title", "Unknown"),
            thumbnail=info.get("thumbnail"),
            duration=info.get("duration"),
            uploader=info.get("uploader"),
            platform=get_platform_name(request.url),
            formats=[FormatInfo(**f) for f in raw_formats],
        )
    except Exception as exc:
        ytdlp_service.LAST_YTDLP_ERROR = str(exc)[:300]
        if rapidapi_youtube.is_youtube_url(request.url) and rapidapi_youtube.is_configured():
            try:
                r_info = rapidapi_youtube.get_video_info(request.url)
                return VideoInfo(
                    title=r_info["title"],
                    thumbnail=r_info["thumbnail"],
                    duration=r_info["duration"],
                    uploader=r_info["uploader"],
                    platform="YouTube",
                    formats=[FormatInfo(**f) for f in r_info["formats"]],
                )
            except Exception as r_exc:
                raise HTTPException(status_code=400, detail=friendly_error_message(str(r_exc)))
        raise HTTPException(status_code=400, detail=friendly_error_message(str(exc)))


# ------------------------------------------------------------------ #
#  POST /start — Start a download                                     #
# ------------------------------------------------------------------ #
@router.post("/start", response_model=DownloadResponse)
async def start_download(
    request: DownloadStartRequest,
    x_client_id: Optional[str] = Header(default=None, alias="X-Client-Id"),
    db: Session = Depends(get_db),
):
    cid = (x_client_id or "").strip()[:64] or None
    dl = Download(
        client_id=cid,
        url=request.url,
        title=request.title,
        thumbnail=request.thumbnail,
        format_id=request.format_id,
        format_name=request.format_name,
        status="downloading",
    )
    db.add(dl)
    db.commit()
    db.refresh(dl)

    def db_callback(dl_id: int, status: str, file_path: str = None, error: str = None):
        from datetime import datetime

        session = SessionLocal()
        try:
            record = session.query(Download).filter(Download.id == dl_id).first()
            if record:
                record.status = status
                if file_path:
                    record.file_path = file_path
                    record.file_size = os.path.getsize(file_path) if os.path.exists(file_path) else None
                if error:
                    record.error_message = friendly_error_message(error)
                if status == "done":
                    record.progress = 100.0
                    record.completed_at = datetime.now()
                session.commit()
        finally:
            session.close()

    start_download_thread(dl.id, request.url, request.format_id, db_callback, title=request.title)
    return dl


# ------------------------------------------------------------------ #
#  GET /status/{id} — Polling endpoint for progress                  #
# ------------------------------------------------------------------ #
@router.get("/status/{download_id}", response_model=ProgressResponse)
async def get_status(download_id: int):
    prog = get_progress(download_id)
    return ProgressResponse(
        id=download_id,
        status=prog.get("status", "unknown"),
        progress=prog.get("progress", 0),
        speed=prog.get("speed"),
        eta=prog.get("eta"),
        filename=prog.get("filename"),
        error=prog.get("error"),
    )


# ------------------------------------------------------------------ #
#  WS /ws/{id} — Real-time WebSocket progress                        #
# ------------------------------------------------------------------ #
@router.websocket("/ws/{download_id}")
async def websocket_progress(websocket: WebSocket, download_id: int):
    await websocket.accept()
    try:
        while True:
            prog = get_progress(download_id)
            await websocket.send_text(json.dumps(prog))
            if prog.get("status") in ("done", "error"):
                break
            await asyncio.sleep(0.5)
    except WebSocketDisconnect:
        pass
    finally:
        await websocket.close()


# ------------------------------------------------------------------ #
#  GET /file/{id} — Serve completed file                             #
# ------------------------------------------------------------------ #
@router.get("/file/{download_id}")
async def download_file(
    download_id: int,
    client_id: Optional[str] = Query(default=None),
    x_client_id: Optional[str] = Header(default=None, alias="X-Client-Id"),
    db: Session = Depends(get_db),
):
    dl = db.query(Download).filter(Download.id == download_id).first()
    if not dl:
        raise HTTPException(status_code=404, detail="Download not found")
    if dl.client_id:
        req_cid = (x_client_id or client_id or "").strip()[:64]
        if req_cid != dl.client_id:
            raise HTTPException(status_code=403, detail="Access denied")
    if dl.status != "done":
        raise HTTPException(status_code=400, detail="Download not complete yet")
    if not dl.file_path or not os.path.exists(dl.file_path):
        raise HTTPException(status_code=404, detail="File missing on disk")
    return FileResponse(
        dl.file_path,
        filename=os.path.basename(dl.file_path),
        media_type="application/octet-stream",
    )

