"""
RapidAPI YouTube fallback service.
Used automatically when yt-dlp hits cloud IP restrictions on YouTube and RAPIDAPI_KEY is set.
Supports both:
  - youtube-media-downloader.p.rapidapi.com (default)
  - ytstream-download-youtube-videos.p.rapidapi.com
"""

import os
import re
import subprocess
from typing import Any, Callable, Dict, List, Optional
from urllib.parse import parse_qs, urlparse

import httpx


def extract_youtube_id(url: str) -> Optional[str]:
    parsed = urlparse(url.strip())
    host = parsed.netloc.lower()
    if "youtu.be" in host:
        vid = parsed.path.lstrip("/").split("/")[0]
        return vid or None
    if "youtube.com" in host or "youtube-nocookie.com" in host:
        if parsed.path == "/watch":
            return parse_qs(parsed.query).get("v", [None])[0]
        for prefix in ("/shorts/", "/embed/", "/live/", "/v/"):
            if parsed.path.startswith(prefix):
                return parsed.path[len(prefix):].split("/")[0] or None
    m = re.search(r"(?:v=|/)([0-9A-Za-z_-]{11})(?:[?&/]|$)", url)
    return m.group(1) if m else None


def is_youtube_url(url: str) -> bool:
    u = url.lower()
    return "youtube.com" in u or "youtu.be" in u


def is_configured() -> bool:
    return bool(os.environ.get("RAPIDAPI_KEY", "").strip())


def get_video_info(url: str) -> Dict[str, Any]:
    api_key = os.environ.get("RAPIDAPI_KEY", "").strip()
    api_host = os.environ.get(
        "RAPIDAPI_HOST", "youtube-media-downloader.p.rapidapi.com"
    ).strip()

    video_id = extract_youtube_id(url)
    if not video_id:
        raise ValueError("Could not extract YouTube video ID from URL.")

    headers = {
        "x-rapidapi-key": api_key,
        "x-rapidapi-host": api_host,
    }

    if "ytstream" in api_host:
        endpoint = f"https://{api_host}/dl"
        params = {"id": video_id}
    else:
        endpoint = f"https://{api_host}/v2/video/details"
        params = {"videoId": video_id}

    with httpx.Client(timeout=20.0) as client:
        resp = client.get(endpoint, headers=headers, params=params)
        resp.raise_for_status()
        data = resp.json()

    if data.get("status") == "fail" or data.get("error"):
        raise RuntimeError(data.get("msg") or data.get("error") or "RapidAPI error")

    formats: List[Dict[str, Any]] = []

    if "ytstream" in api_host:
        raw_formats = data.get("formats", []) or []
        raw_adaptive = data.get("adaptiveFormats", []) or []

        # Pick best audio for MP3 extraction
        audio_items = [
            f for f in raw_adaptive
            if "audio" in (f.get("mimeType") or "").lower() and f.get("url")
        ]
        if audio_items:
            formats.append({
                "format_id": f"rapidapi_audio:{audio_items[0]['url']}",
                "format_name": "🎵 MP3 Audio — Best Quality",
                "ext": "mp3",
                "resolution": "Audio Only",
                "filesize": None,
                "note": "Converted via FFmpeg",
            })

        # Muxed MP4 formats (have both video + audio)
        for f in raw_formats:
            if f.get("url"):
                q = f.get("qualityLabel") or f.get("quality") or "HD"
                formats.append({
                    "format_id": f"rapidapi:{f['url']}",
                    "format_name": f"🎬 MP4 {q}",
                    "ext": "mp4",
                    "resolution": str(q),
                    "filesize": None,
                    "note": "",
                })

        thumb_list = data.get("thumbnail")
        thumbnail = (
            thumb_list[-1].get("url") if isinstance(thumb_list, list) and thumb_list
            else (thumb_list if isinstance(thumb_list, str) else f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg")
        )
        duration = int(data.get("lengthSeconds") or 0) or None
        uploader = data.get("channelTitle") or None
    else:
        # youtube-media-downloader.p.rapidapi.com schema
        audios = (data.get("audios") or {}).get("items") or []
        videos = (data.get("videos") or {}).get("items") or []

        if audios and audios[0].get("url"):
            formats.append({
                "format_id": f"rapidapi_audio:{audios[0]['url']}",
                "format_name": "🎵 MP3 Audio — Best Quality",
                "ext": "mp3",
                "resolution": "Audio Only",
                "filesize": None,
                "note": "Converted via FFmpeg",
            })

        # Prefer muxed MP4 items (hasAudio=True or extension=mp4)
        for v in videos:
            if v.get("url") and (v.get("extension") == "mp4" or v.get("hasAudio", True)):
                q = v.get("quality") or "HD"
                formats.append({
                    "format_id": f"rapidapi:{v['url']}",
                    "format_name": f"🎬 MP4 {q}",
                    "ext": "mp4",
                    "resolution": str(q),
                    "filesize": None,
                    "note": v.get("sizeText") or "",
                })

        thumbs = data.get("thumbnails") or []
        thumbnail = (
            thumbs[-1].get("url") if thumbs
            else f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg"
        )
        duration = data.get("lengthSeconds") or data.get("duration") or None
        if isinstance(duration, str) and duration.isdigit():
            duration = int(duration)
        uploader = (data.get("channel") or {}).get("name") or None

    if not formats:
        raise RuntimeError("No downloadable formats returned by RapidAPI.")

    return {
        "title": data.get("title") or "YouTube Video",
        "thumbnail": thumbnail,
        "duration": duration if isinstance(duration, int) else None,
        "uploader": uploader,
        "formats": formats,
    }


def _safe_filename(title: str, ext: str, download_id: int) -> str:
    clean = re.sub(r'[\\/*?:"<>|]+', "", title or "video").strip()[:70] or "video"
    return f"{download_id}_{clean}.{ext}"


def download_stream(
    format_id: str,
    title: str,
    output_dir: str,
    download_id: int,
    progress_callback: Optional[Callable] = None,
) -> str:
    os.makedirs(output_dir, exist_ok=True)
    is_audio = format_id.startswith("rapidapi_audio:")
    direct_url = format_id.split(":", 1)[1]

    raw_ext = "m4a" if is_audio else "mp4"
    raw_path = os.path.join(output_dir, _safe_filename(title, raw_ext, download_id))

    with httpx.Client(timeout=None, follow_redirects=True) as client:
        with client.stream("GET", direct_url) as resp:
            resp.raise_for_status()
            total = int(resp.headers.get("content-length") or 0)
            downloaded = 0
            with open(raw_path, "wb") as f:
                for chunk in resp.iter_bytes(chunk_size=65536):
                    f.write(chunk)
                    downloaded += len(chunk)
                    if progress_callback and total > 0:
                        pct = min((downloaded / total) * 100, 99.0)
                        progress_callback(download_id, pct, "Fast", "—", "downloading")

    if is_audio:
        if progress_callback:
            progress_callback(download_id, 99.5, "0 B/s", "0s", "processing")
        mp3_path = os.path.splitext(raw_path)[0] + ".mp3"
        subprocess.run(
            ["ffmpeg", "-y", "-i", raw_path, "-vn", "-ab", "192k", mp3_path],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if os.path.exists(raw_path):
            os.remove(raw_path)
        return mp3_path

    return raw_path
