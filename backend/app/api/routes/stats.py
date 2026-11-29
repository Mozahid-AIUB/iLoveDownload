import re
import time

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel
from sqlalchemy import Column, Float, String
from sqlalchemy.orm import Session

from app.core.database import Base, engine, get_db
from app.models.download import Download

router = APIRouter(tags=["stats"])

ACTIVE_TTL_SECONDS = 45
BOT_UA_RE = re.compile(
    r"bot|crawl|spider|headless|lighthouse|vercel|slurp|yandex|baidu|pingdom|uptimerobot|curl|python-requests|httpx",
    re.IGNORECASE,
)


class Visitor(Base):
    __tablename__ = "visitors"

    client_id = Column(String(64), primary_key=True, index=True)
    first_seen = Column(Float, nullable=False)
    last_seen = Column(Float, nullable=False, index=True)


# Ensure visitors table exists
Base.metadata.create_all(bind=engine)


class PingRequest(BaseModel):
    client_id: str


def _query_counts(db: Session, now: float) -> dict:
    cutoff = now - ACTIVE_TTL_SECONDS
    live_users = db.query(Visitor).filter(Visitor.last_seen >= cutoff).count()
    total_users = db.query(Visitor).count()
    # Includes hidden (soft-deleted) rows so clearing history preserves total_downloads
    total_downloads = db.query(Download).filter(Download.status == "done").count()
    return {
        "live_users": live_users,
        "total_users": total_users,
        "total_downloads": total_downloads,
    }


@router.post("/ping")
def ping_stats(req: PingRequest, request: Request, db: Session = Depends(get_db)):
    now = time.time()
    ua = request.headers.get("user-agent", "")
    cid = req.client_id.strip()[:64]

    if not cid or BOT_UA_RE.search(ua):
        return _query_counts(db, now)

    visitor = db.query(Visitor).filter(Visitor.client_id == cid).first()
    if visitor:
        visitor.last_seen = now
    else:
        visitor = Visitor(client_id=cid, first_seen=now, last_seen=now)
        db.add(visitor)
    db.commit()

    return _query_counts(db, now)


@router.get("")
@router.get("/", include_in_schema=False)
def get_stats(db: Session = Depends(get_db)):
    return _query_counts(db, time.time())
