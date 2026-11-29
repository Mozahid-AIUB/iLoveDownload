from unittest.mock import MagicMock, patch

from app.services import rapidapi_youtube


def _make_mock_client(payloads):
    calls = []
    responses = iter(payloads)

    def fake_get(endpoint, headers=None, params=None):
        calls.append({"endpoint": endpoint, "headers": headers, "params": params})
        resp = MagicMock()
        resp.raise_for_status.return_value = None
        resp.json.return_value = next(responses)
        return resp

    client_instance = MagicMock()
    client_instance.get.side_effect = fake_get
    client_cm = MagicMock()
    client_cm.__enter__.return_value = client_instance
    client_cm.__exit__.return_value = False
    return client_cm, calls


SAMPLE_PROXIED_RESPONSE = {
    "errorId": "Success",
    "title": "Sample Proxied Video",
    "lengthSeconds": "125",
    "channel": {"name": "Test Channel"},
    "thumbnails": [{"url": "https://cdn.example.com/thumb.jpg"}],
    "audios": {
        "items": [
            {"url": "https://proxy.example.com/audio.m4a", "extension": "m4a"},
        ]
    },
    "videos": {
        "items": [
            {
                "url": "https://proxy.example.com/720.mp4",
                "extension": "mp4",
                "quality": "720p",
                "hasAudio": True,
                "size": 10485760,
                "sizeText": "10 MB",
            },
            {
                "url": "https://proxy.example.com/1080.mp4",
                "extension": "mp4",
                "quality": "1080p",
                "hasAudio": False,
                "size": 20971520,
                "sizeText": "20 MB",
            },
        ]
    },
}


def test_default_url_access_is_normal_and_parses_formats(monkeypatch):
    monkeypatch.setenv("RAPIDAPI_KEY", "test-key")
    monkeypatch.delenv("RAPIDAPI_HOST", raising=False)
    monkeypatch.delenv("RAPIDAPI_URL_ACCESS", raising=False)

    client_cm, calls = _make_mock_client([SAMPLE_PROXIED_RESPONSE])
    with patch("app.services.rapidapi_youtube.httpx.Client", return_value=client_cm):
        info = rapidapi_youtube.get_video_info("https://www.youtube.com/watch?v=G33j5Qi4rE8")

    assert len(calls) == 1
    assert calls[0]["params"] == {
        "videoId": "G33j5Qi4rE8",
        "urlAccess": "normal",
        "videos": "auto",
        "audios": "auto",
    }
    assert info["title"] == "Sample Proxied Video"
    assert info["duration"] == 125
    assert info["uploader"] == "Test Channel"
    assert info["thumbnail"] == "https://cdn.example.com/thumb.jpg"

    format_ids = [f["format_id"] for f in info["formats"]]
    assert format_ids == [
        "rapidapi_audio:https://proxy.example.com/audio.m4a",
        "rapidapi:https://proxy.example.com/720.mp4",
        "rapidapi_mux:https://proxy.example.com/1080.mp4||https://proxy.example.com/audio.m4a",
    ]


def test_url_access_respects_blocked_and_rejects_invalid_values(monkeypatch):
    monkeypatch.setenv("RAPIDAPI_KEY", "test-key")
    monkeypatch.delenv("RAPIDAPI_HOST", raising=False)

    monkeypatch.setenv("RAPIDAPI_URL_ACCESS", "blocked")
    client_cm, calls = _make_mock_client([SAMPLE_PROXIED_RESPONSE])
    with patch("app.services.rapidapi_youtube.httpx.Client", return_value=client_cm):
        rapidapi_youtube.get_video_info("https://youtu.be/G33j5Qi4rE8")
    assert calls[0]["params"]["urlAccess"] == "blocked"

    # 'proxied' is rejected by the API, so it must fall back to 'normal'
    monkeypatch.setenv("RAPIDAPI_URL_ACCESS", "proxied")
    client_cm, calls = _make_mock_client([SAMPLE_PROXIED_RESPONSE])
    with patch("app.services.rapidapi_youtube.httpx.Client", return_value=client_cm):
        rapidapi_youtube.get_video_info("https://youtu.be/G33j5Qi4rE8")
    assert calls[0]["params"]["urlAccess"] == "normal"


def test_retries_with_true_when_auto_returns_no_streams(monkeypatch):
    monkeypatch.setenv("RAPIDAPI_KEY", "test-key")
    monkeypatch.delenv("RAPIDAPI_HOST", raising=False)
    monkeypatch.delenv("RAPIDAPI_URL_ACCESS", raising=False)

    empty_auto = {
        "errorId": "Success",
        "title": "Sample Proxied Video",
        "audios": {"items": []},
        "videos": {"items": []},
    }
    client_cm, calls = _make_mock_client([empty_auto, SAMPLE_PROXIED_RESPONSE])
    with patch("app.services.rapidapi_youtube.httpx.Client", return_value=client_cm):
        info = rapidapi_youtube.get_video_info("https://www.youtube.com/watch?v=G33j5Qi4rE8")

    assert len(calls) == 2
    assert calls[0]["params"]["videos"] == "auto"
    assert calls[0]["params"]["audios"] == "auto"
    assert calls[1]["params"] == {
        "videoId": "G33j5Qi4rE8",
        "urlAccess": "normal",
        "videos": "true",
        "audios": "true",
    }
    assert len(info["formats"]) == 3

