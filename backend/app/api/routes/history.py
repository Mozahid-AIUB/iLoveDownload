from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.download import Download
from app.schemas.download import DownloadResponse

router = APIRouter(tags=["history"])


@router.get("", response_model=List[DownloadResponse])
@router.get("/", response_model=List[DownloadResponse], include_in_schema=False)
def get_history(db: Session = Depends(get_db)):
    return (
        db.query(Download)
        .order_by(Download.created_at.desc())
        .limit(100)
        .all()
    )


@router.delete("/{download_id}")
def delete_history(download_id: int, db: Session = Depends(get_db)):
    dl = db.query(Download).filter(Download.id == download_id).first()
    if not dl:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(dl)
    db.commit()
    return {"message": "Deleted"}


@router.delete("")
@router.delete("/", include_in_schema=False)
def clear_history(db: Session = Depends(get_db)):
    db.query(Download).delete()
    db.commit()
    return {"message": "History cleared"}

