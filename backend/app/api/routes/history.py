from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.models.download import Download
from app.schemas.download import DownloadResponse

router = APIRouter(tags=["history"])


def _normalize_client_id(x_client_id: Optional[str]) -> str:
    return (x_client_id or "").strip()[:64]


def _require_client_id(x_client_id: Optional[str]) -> str:
    cid = _normalize_client_id(x_client_id)
    if not cid:
        raise HTTPException(status_code=400, detail="Missing X-Client-Id header")
    return cid


@router.get("", response_model=List[DownloadResponse])
@router.get("/", response_model=List[DownloadResponse], include_in_schema=False)
def get_history(
    x_client_id: Optional[str] = Header(default=None, alias="X-Client-Id"),
    db: Session = Depends(get_db),
):
    cid = _normalize_client_id(x_client_id)
    if not cid:
        return []
    return (
        db.query(Download)
        .filter(Download.client_id == cid, Download.hidden.is_(False))
        .order_by(Download.created_at.desc())
        .limit(100)
        .all()
    )


@router.delete("/{download_id}")
def delete_history(
    download_id: int,
    x_client_id: Optional[str] = Header(default=None, alias="X-Client-Id"),
    db: Session = Depends(get_db),
):
    cid = _require_client_id(x_client_id)
    dl = (
        db.query(Download)
        .filter(
            Download.id == download_id,
            Download.client_id == cid,
            Download.hidden.is_(False),
        )
        .first()
    )
    if not dl:
        raise HTTPException(status_code=404, detail="Not found")
    dl.hidden = True
    db.commit()
    return {"message": "Deleted"}


@router.delete("")
@router.delete("/", include_in_schema=False)
def clear_history(
    x_client_id: Optional[str] = Header(default=None, alias="X-Client-Id"),
    db: Session = Depends(get_db),
):
    cid = _require_client_id(x_client_id)
    (
        db.query(Download)
        .filter(Download.client_id == cid, Download.hidden.is_(False))
        .update({"hidden": True}, synchronize_session=False)
    )
    db.commit()
    return {"message": "History cleared"}

