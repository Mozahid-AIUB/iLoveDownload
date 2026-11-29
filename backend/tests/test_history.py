import os
from pathlib import Path
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker

from app.core.database import Base, get_db
from app.main import app, ensure_download_columns
from app.models.download import Download


@pytest.fixture()
def client_and_session(tmp_path: Path):
    db_file = tmp_path / "test_history.db"
    test_engine = create_engine(
        f"sqlite:///{db_file}",
        connect_args={"check_same_thread": False},
    )
    TestingSessionLocal = sessionmaker(
        autocommit=False, autoflush=False, bind=test_engine
    )
    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client, TestingSessionLocal, tmp_path
    finally:
        app.dependency_overrides.clear()
        test_engine.dispose()


def _create_started_download(test_client: TestClient, client_id: str, url: str, title: str):
    with patch("app.api.routes.download.start_download_thread"):
        resp = test_client.post(
            "/api/download/start",
            headers={"X-Client-Id": client_id},
            json={
                "url": url,
                "format_id": "best",
                "format_name": "MP4 720p",
                "title": title,
            },
        )
    assert resp.status_code == 200
    return resp.json()


def test_history_isolated_per_client(client_and_session):
    test_client, _, _ = client_and_session

    _create_started_download(test_client, "client-a", "https://example.com/a", "Video A")
    _create_started_download(test_client, "client-b", "https://example.com/b", "Video B")

    assert test_client.get("/api/history").json() == []
    assert test_client.get("/api/history", headers={"X-Client-Id": "   "}).json() == []

    hist_a = test_client.get("/api/history", headers={"X-Client-Id": "client-a"}).json()
    hist_b = test_client.get("/api/history", headers={"X-Client-Id": "client-b"}).json()

    assert [row["title"] for row in hist_a] == ["Video A"]
    assert [row["title"] for row in hist_b] == ["Video B"]


def test_delete_and_clear_only_affect_own_client_and_preserve_stats(client_and_session):
    test_client, SessionFactory, _ = client_and_session

    row_a1 = _create_started_download(test_client, "client-a", "https://example.com/a1", "A1")
    row_a2 = _create_started_download(test_client, "client-a", "https://example.com/a2", "A2")
    row_b1 = _create_started_download(test_client, "client-b", "https://example.com/b1", "B1")

    # Mark rows as done so stats.total_downloads counts them
    with SessionFactory() as db:
        for row_id in (row_a1["id"], row_a2["id"], row_b1["id"]):
            rec = db.query(Download).filter(Download.id == row_id).first()
            rec.status = "done"
        db.commit()

    assert test_client.get("/api/stats").json()["total_downloads"] == 3

    # Missing X-Client-Id -> 400
    assert test_client.delete(f"/api/history/{row_a1['id']}").status_code == 400
    assert test_client.delete("/api/history").status_code == 400

    # Cross-client single delete -> 404 and row_b1 stays intact
    cross_del = test_client.delete(
        f"/api/history/{row_b1['id']}",
        headers={"X-Client-Id": "client-a"},
    )
    assert cross_del.status_code == 404

    # Single delete own row -> hidden from client-a, stats unchanged
    own_del = test_client.delete(
        f"/api/history/{row_a1['id']}",
        headers={"X-Client-Id": "client-a"},
    )
    assert own_del.status_code == 200
    hist_a = test_client.get("/api/history", headers={"X-Client-Id": "client-a"}).json()
    assert [r["id"] for r in hist_a] == [row_a2["id"]]
    assert test_client.get("/api/stats").json()["total_downloads"] == 3

    # Clear all for client-a -> client-a empty, client-b untouched, stats unchanged
    clear_resp = test_client.delete("/api/history", headers={"X-Client-Id": "client-a"})
    assert clear_resp.status_code == 200
    assert test_client.get("/api/history", headers={"X-Client-Id": "client-a"}).json() == []
    hist_b = test_client.get("/api/history", headers={"X-Client-Id": "client-b"}).json()
    assert [r["id"] for r in hist_b] == [row_b1["id"]]
    assert test_client.get("/api/stats").json()["total_downloads"] == 3


def test_file_download_requires_matching_client_id(client_and_session):
    test_client, SessionFactory, tmp_path = client_and_session

    media_file = tmp_path / "sample.mp4"
    media_file.write_bytes(b"fake-mp4-bytes")

    row = _create_started_download(test_client, "owner-1", "https://example.com/v", "Owned")
    with SessionFactory() as db:
        rec = db.query(Download).filter(Download.id == row["id"]).first()
        rec.status = "done"
        rec.file_path = str(media_file)
        db.commit()

    # No client_id or wrong client_id -> 403
    assert test_client.get(f"/api/download/file/{row['id']}").status_code == 403
    assert (
        test_client.get(f"/api/download/file/{row['id']}?client_id=intruder").status_code
        == 403
    )

    # Matching query param or header -> 200 with file payload
    ok_resp = test_client.get(f"/api/download/file/{row['id']}?client_id=owner-1")
    assert ok_resp.status_code == 200
    assert ok_resp.content == b"fake-mp4-bytes"


def test_startup_column_migration_on_legacy_downloads_table(tmp_path: Path):
    legacy_db = tmp_path / "legacy.db"
    legacy_engine = create_engine(
        f"sqlite:///{legacy_db}",
        connect_args={"check_same_thread": False},
    )
    try:
        with legacy_engine.begin() as conn:
            conn.execute(
                text(
                    "CREATE TABLE downloads ("
                    "id INTEGER PRIMARY KEY, "
                    "url TEXT NOT NULL, "
                    "status VARCHAR(20))"
                )
            )
            conn.execute(
                text("INSERT INTO downloads (id, url, status) VALUES (1, 'https://x.com/1', 'done')")
            )

        ensure_download_columns(legacy_engine)
        # Idempotent when run a second time
        ensure_download_columns(legacy_engine)

        cols = {c["name"] for c in inspect(legacy_engine).get_columns("downloads")}
        assert {"client_id", "hidden"}.issubset(cols)

        with legacy_engine.connect() as conn:
            row = conn.execute(text("SELECT client_id, hidden FROM downloads WHERE id = 1")).first()
            assert row[0] is None
            assert bool(row[1]) is False
    finally:
        legacy_engine.dispose()
        if os.path.exists(legacy_db):
            os.remove(legacy_db)

