from sqlalchemy import Boolean, Column, Integer, String, DateTime, Float, Text, text
from sqlalchemy.sql import func
from app.core.database import Base


class Download(Base):
    __tablename__ = "downloads"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(String(64), nullable=True, index=True)
    url = Column(Text, nullable=False)
    title = Column(String(500), nullable=True)
    thumbnail = Column(Text, nullable=True)
    format_id = Column(Text, nullable=True)
    format_name = Column(String(150), nullable=True)
    file_path = Column(Text, nullable=True)
    file_size = Column(Float, nullable=True)
    status = Column(String(20), default="pending")  # pending | downloading | done | error
    progress = Column(Float, default=0.0)
    error_message = Column(Text, nullable=True)
    hidden = Column(Boolean, nullable=False, default=False, server_default=text("false"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)

