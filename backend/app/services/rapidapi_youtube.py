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


def _get_url_access() -> str:
    """youtube-media-downloader only accepts 'normal' or 'blocked' (not 'proxied')."""
    val = os.environ.get("RAPIDAPI_URL_ACCESS", "normal").strip().lower()
    return val if val in ("normal", "blocked") else "normal"


def _fetch_rapidapi_get(
    endpoint: str, headers: Dict[str, str], params: Dict[str, str]
) -> Dict[str, Any]:
    with httpx.Client(timeout=20.0) as client:
        resp = client.get(endpoint, headers=headers, params=params)
        resp.raise_for_status()
        data = resp.json()

    error_id = data.get("errorId")
    if data.get("status") == "fail" or data.get("error") or (error_id and str(error_id).lower() != "success"):
        raise RuntimeError(data.get("msg") or data.get("error") or str(error_id) or "RapidAPI error")
    return data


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

    if "social-download-all-in-one" in api_host:
        endpoint = f"https://{api_host}/v1/social/autolink"
        with httpx.Client(timeout=25.0) as client:
            resp = client.post(
                endpoint,
                headers={**headers, "Content-Type": "application/json"},
                json={"url": url},
            )
            resp.raise_for_status()
            data = resp.json()

        if data.get("error"):
            raise RuntimeError(data.get("message") or data.get("error") or "RapidAPI error")

        formats: List[Dict[str, Any]] = []
        medias = data.get("medias") or []

        audios = [m for m in medias if (m.get("type") or "").lower() == "audio" and m.get("url")]
        orig_audios = [
            a for a in audios
            if (a.get("audioTrack") or {}).get("audioIsDefault") is True
            or ("audioTrack" not in a and "dub" not in (a.get("quality") or "").lower())
        ] or audios
        m4a_audios = [a for a in orig_audios if (a.get("extension") or "").lower() == "m4a"]
        audio_pool = m4a_audios or orig_audios
        audio_pool.sort(key=lambda a: int(a.get("bitrate") or 0), reverse=True)
        best_audio = audio_pool[0] if audio_pool else None
        best_audio_url = best_audio["url"] if best_audio else None

        if best_audio_url:
            formats.append({
                "format_id": f"rapidapi_audio:{best_audio_url}",
                "format_name": "🎵 MP3 Audio — Best Quality",
                "ext": "mp3",
                "resolution": "Audio Only",
                "filesize": None,
                "note": "Converted via FFmpeg",
            })

        videos = [m for m in medias if (m.get("type") or "").lower() == "video" and m.get("url")]
        mp4_videos = [v for v in videos if (v.get("extension") or "").lower() == "mp4"] or videos
        # Sort highest resolution first; prefer muxed (is_audio) and H.264 (avc1) over av01
        mp4_videos.sort(
            key=lambda v: (
                int(v.get("height") or 0),
                1 if v.get("is_audio") else 0,
                0 if "av01" in (v.get("mimeType") or "").lower() else 1,
            ),
            reverse=True,
        )

        seen_q = set()
        for v in mp4_videos:
            has_audio = bool(v.get("is_audio"))
            if not has_audio and not m4a_audios:
                continue
            h = v.get("height")
            q = f"{h}p" if h else str(v.get("qualityLabel") or v.get("label") or v.get("quality") or "HD")
            if q in seen_q:
                continue
            seen_q.add(q)

            ext = (v.get("extension") or "mp4").lower()
            fid = f"rapidapi:{v['url']}" if has_audio else f"rapidapi_mux:{v['url']}||{best_audio_url}"
            cl = v.get("contentLength")
            size_bytes = int(cl) if cl and str(cl).isdigit() else None
            size_txt = f"{size_bytes / (1024 * 1024):.1f} MB" if size_bytes else ""
            formats.append({
                "format_id": fid,
                "format_name": f"🎬 {ext.upper()} {q}" + (f" ({size_txt})" if size_txt else ""),
                "ext": ext,
                "resolution": q,
                "filesize": size_bytes,
                "note": size_txt,
            })

        if not formats and data.get("download_url"):
            formats.append({
                "format_id": f"rapidapi:{data['download_url']}",
                "format_name": "🎬 MP4 Best Available",
                "ext": "mp4",
                "resolution": "HD",
                "filesize": None,
                "note": "",
            })

        if not formats:
            raise RuntimeError("No downloadable formats returned by RapidAPI.")

        dur = data.get("duration")
        return {
            "title": data.get("title") or "Video",
            "thumbnail": data.get("thumbnail") or f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg",
            "duration": int(dur) if isinstance(dur, (int, float)) else None,
            "uploader": data.get("author") or None,
            "formats": formats,
        }

    if "ytstream" in api_host:
        endpoint = f"https://{api_host}/dl"
        params = {"id": video_id}
        url_access: Optional[str] = None
    else:
        url_access = _get_url_access()
        endpoint = f"https://{api_host}/v2/video/details"
        params = {
            "videoId": video_id,
            "urlAccess": url_access,
            "videos": "auto",
            "audios": "auto",
        }

    data = _fetch_rapidapi_get(endpoint, headers, params)

    formats: List[Dict[str, Any]] = []

    if "ytstream" in api_host:
        raw_formats = data.get("formats", []) or []
        raw_adaptive = data.get("adaptiveFormats", []) or []

        audio_items = [
            f for f in raw_adaptive
            if "audio" in (f.get("mimeType") or "").lower() and f.get("url")
        ]
        best_audio_url = audio_items[0]["url"] if audio_items else None

        if best_audio_url:
            formats.append({
                "format_id": f"rapidapi_audio:{best_audio_url}",
                "format_name": "🎵 MP3 Audio — Best Quality",
                "ext": "mp3",
                "resolution": "Audio Only",
                "filesize": None,
                "note": "Converted via FFmpeg",
            })

        seen_q = set()
        for f in raw_formats:
            if f.get("url"):
                q = str(f.get("qualityLabel") or f.get("quality") or "HD")
                if q in seen_q:
                    continue
                seen_q.add(q)
                formats.append({
                    "format_id": f"rapidapi:{f['url']}",
                    "format_name": f"🎬 MP4 {q}",
                    "ext": "mp4",
                    "resolution": q,
                    "filesize": None,
                    "note": "",
                })

        if best_audio_url:
            for f in raw_adaptive:
                mime = (f.get("mimeType") or "").lower()
                if "video/mp4" in mime and f.get("url"):
                    q = str(f.get("qualityLabel") or f.get("quality") or "")
                    if q and q not in seen_q:
                        seen_q.add(q)
                        formats.append({
                            "format_id": f"rapidapi_mux:{f['url']}||{best_audio_url}",
                            "format_name": f"🎬 MP4 {q}",
                            "ext": "mp4",
                            "resolution": q,
                            "filesize": None,
                            "note": "FFmpeg HD merge",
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
        if not audios and not videos:
            # 'auto' sometimes returns nothing; ask explicitly once before giving up
            params = {
                "videoId": video_id,
                "urlAccess": url_access,
                "videos": "true",
                "audios": "true",
            }
            data = _fetch_rapidapi_get(endpoint, headers, params)
            audios = (data.get("audios") or {}).get("items") or []
            videos = (data.get("videos") or {}).get("items") or []

        # Prefer m4a audio track so FFmpeg can stream-copy straight into MP4
        m4a_audios = [a for a in audios if a.get("url") and a.get("extension") == "m4a"]
        best_audio = (m4a_audios[0] if m4a_audios else (audios[0] if audios else None))
        best_audio_url = best_audio.get("url") if best_audio else None

        if best_audio_url:
            formats.append({
                "format_id": f"rapidapi_audio:{best_audio_url}",
                "format_name": "🎵 MP3 Audio — Best Quality",
                "ext": "mp3",
                "resolution": "Audio Only",
                "filesize": None,
                "note": "Converted via FFmpeg",
            })

        # Deduplicate by quality, preferring mp4 extension
        mp4_videos = [v for v in videos if v.get("url") and v.get("extension") == "mp4"]
        seen_q = set()
        for v in mp4_videos:
            q = str(v.get("quality") or "HD")
            if q in seen_q:
                continue
            seen_q.add(q)
            if v.get("hasAudio"):
                fid = f"rapidapi:{v['url']}"
            elif best_audio_url:
                fid = f"rapidapi_mux:{v['url']}||{best_audio_url}"
            else:
                fid = f"rapidapi:{v['url']}"

            size_txt = v.get("sizeText") or ""
            label = f"🎬 MP4 {q}" + (f" ({size_txt})" if size_txt else "")
            formats.append({
                "format_id": fid,
                "format_name": label,
                "ext": "mp4",
                "resolution": q,
                "filesize": v.get("size"),
                "note": size_txt,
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


def _download_to_file(
    client: httpx.Client,
    url: str,
    dest_path: str,
    download_id: int,
    progress_callback: Optional[Callable],
    pct_start: float = 0.0,
    pct_span: float = 95.0,
) -> None:
    with client.stream("GET", url) as resp:
        resp.raise_for_status()
        total = int(resp.headers.get("content-length") or 0)
        downloaded = 0
        with open(dest_path, "wb") as f:
            for chunk in resp.iter_bytes(chunk_size=65536):
                f.write(chunk)
                downloaded += len(chunk)
                if progress_callback and total > 0:
                    pct = min(pct_start + (downloaded / total) * pct_span, 99.0)
                    progress_callback(download_id, pct, "Fast", "—", "downloading")


def download_stream(
    format_id: str,
    title: str,
    output_dir: str,
    download_id: int,
    progress_callback: Optional[Callable] = None,
) -> str:
    os.makedirs(output_dir, exist_ok=True)

    with httpx.Client(timeout=None, follow_redirects=True) as client:
        if format_id.startswith("rapidapi_mux:"):
            payload = format_id.split(":", 1)[1]
            video_url, audio_url = payload.split("||", 1)
            vid_tmp = os.path.join(output_dir, _safe_filename(title, "vtmp.mp4", download_id))
            aud_tmp = os.path.join(output_dir, _safe_filename(title, "atmp.m4a", download_id))
            out_path = os.path.join(output_dir, _safe_filename(title, "mp4", download_id))

            _download_to_file(client, video_url, vid_tmp, download_id, progress_callback, 0.0, 80.0)
            _download_to_file(client, audio_url, aud_tmp, download_id, progress_callback, 80.0, 15.0)

            if progress_callback:
                progress_callback(download_id, 98.0, "0 B/s", "0s", "processing")
            subprocess.run(
                ["ffmpeg", "-y", "-i", vid_tmp, "-i", aud_tmp, "-c", "copy", out_path],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            for p in (vid_tmp, aud_tmp):
                if os.path.exists(p):
                    os.remove(p)
            return out_path

        is_audio = format_id.startswith("rapidapi_audio:")
        direct_url = format_id.split(":", 1)[1]
        raw_ext = "m4a" if is_audio else "mp4"
        raw_path = os.path.join(output_dir, _safe_filename(title, raw_ext, download_id))

        _download_to_file(client, direct_url, raw_path, download_id, progress_callback, 0.0, 95.0)

        if is_audio:
            if progress_callback:
                progress_callback(download_id, 98.0, "0 B/s", "0s", "processing")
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
