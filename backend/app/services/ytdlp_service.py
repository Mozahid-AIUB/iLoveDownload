"""
YTDLPService — wraps yt-dlp for info extraction and downloading.
Supports YouTube, Facebook, TikTok, Instagram, Twitter/X, and 1000+ sites.
"""

import http.cookiejar
import os
import re
import tempfile
from typing import Optional, Callable, List, Dict, Any

import yt_dlp

LAST_COOKIES_COUNT: int = 0
LAST_YTDLP_ERROR: Optional[str] = None

_COOKIE_ROW_RE = re.compile(
    r"([A-Za-z0-9._-]+)\s+(TRUE|FALSE)\s+(/\S*)\s+(TRUE|FALSE)\s+(\d+)\s+([^\s]+)\s+([^\s#]+)"
)


def _normalize_netscape_cookies(raw: str) -> str:
    """Repair newlines/tabs if a secret manager flattened Netscape cookies."""
    text = raw.replace("\\r\\n", "\n").replace("\\n", "\n").replace("\r\n", "\n")
    rows: List[str] = []
    for line in text.splitlines():
        s = line.strip()
        if not s or s.startswith("#"):
            continue
        parts = s.split("\t") if "\t" in s else re.split(r"\s+", s)
        if (
            len(parts) == 7
            and parts[1] in ("TRUE", "FALSE")
            and parts[3] in ("TRUE", "FALSE")
            and parts[4].isdigit()
        ):
            rows.append("\t".join(parts))

    if len(rows) <= 1 and _COOKIE_ROW_RE.search(text):
        regex_rows = ["\t".join(m.groups()) for m in _COOKIE_ROW_RE.finditer(text)]
        if len(regex_rows) > len(rows):
            rows = regex_rows

    header = "# Netscape HTTP Cookie File\n# https://curl.haxx.se/rfc/cookie_spec.html\n\n"
    return header + "\n".join(rows) + ("\n" if rows else "")


def _get_cookiefile() -> Optional[str]:
    """Write YOUTUBE_COOKIES secret (Netscape format) to temp file if configured."""
    global LAST_COOKIES_COUNT, LAST_YTDLP_ERROR
    cookies_data = os.environ.get("YOUTUBE_COOKIES", "").strip()
    if not cookies_data:
        LAST_COOKIES_COUNT = 0
        return None

    normalized = _normalize_netscape_cookies(cookies_data)
    cookie_path = os.path.join(tempfile.gettempdir(), "ilovedl_cookies.txt")
    with open(cookie_path, "w", encoding="utf-8") as f:
        f.write(normalized)

    try:
        jar = http.cookiejar.MozillaCookieJar(cookie_path)
        jar.load(ignore_discard=True, ignore_expires=True)
        LAST_COOKIES_COUNT = len(jar)
    except Exception as exc:
        LAST_COOKIES_COUNT = 0
        LAST_YTDLP_ERROR = f"Cookie parse error: {exc}"
    return cookie_path


def _base_ydl_opts() -> Dict[str, Any]:
    opts: Dict[str, Any] = {
        "quiet": True,
        "no_warnings": True,
        "js_runtimes": {"deno": {"path": None}, "node": {"path": None}},
        "remote_components": ["ejs:github"],
    }
    cookiefile = _get_cookiefile()
    if cookiefile:
        opts["cookiefile"] = cookiefile
    return opts


def friendly_error_message(raw_error: str) -> str:
    """Convert raw yt-dlp CLI errors into clean user-facing messages."""
    err = (raw_error or "").lower()
    if "sign in to confirm you're not a bot" in err or "confirm you’re not a bot" in err:
        return (
            "YouTube temporarily blocked this cloud server request. "
            "Please try Facebook, TikTok, Instagram, or try again later."
        )
    if "private video" in err or "login" in err or "registered users" in err:
        return "This video is private or requires login. Only public videos can be downloaded."
    if "video unavailable" in err or "this video is not available" in err:
        return "This video is unavailable or has been removed."
    if "unsupported url" in err or "is not a valid url" in err:
        return "Unsupported or invalid URL. Please paste a valid public video link."
    if "copyright" in err:
        return "This video cannot be accessed due to platform restrictions."
    # Strip yt-dlp wiki links & CLI flags if another error occurs
    cleaned = raw_error.split("See https://")[0].replace("ERROR:", "").strip()
    return cleaned[:180] if cleaned else "Could not process this URL. Please verify the link and try again."


class YTDLPService:

    # ------------------------------------------------------------------ #
    #  INFO EXTRACTION                                                     #
    # ------------------------------------------------------------------ #

    @staticmethod
    def get_video_info(url: str) -> Dict[str, Any]:
        ydl_opts = _base_ydl_opts()
        ydl_opts["extract_flat"] = False

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            return ydl.extract_info(url, download=False)

    @staticmethod
    def parse_formats(info: Dict[str, Any]) -> List[Dict]:
        """Return a clean list of user-friendly format options."""
        formats: List[Dict] = []

        # 1. MP3 audio (always available)
        formats.append(
            {
                "format_id": "bestaudio",
                "format_name": "🎵 MP3 Audio — Best Quality",
                "ext": "mp3",
                "resolution": "Audio Only",
                "filesize": None,
                "note": "FFmpeg converts to MP3",
            }
        )

        # 2. Collect available heights from raw formats
        available_heights: set = set()
        for f in info.get("formats", []):
            h = f.get("height")
            if h and f.get("vcodec") not in (None, "none"):
                available_heights.add(h)

        # 3. Build quality ladder
        quality_ladder = [
            (2160, "4K Ultra HD"),
            (1440, "2K QHD"),
            (1080, "Full HD 1080p"),
            (720,  "HD 720p"),
            (480,  "SD 480p"),
            (360,  "SD 360p"),
            (240,  "Low 240p"),
        ]

        for height, label in quality_ladder:
            reachable = not available_heights or any(
                h >= height for h in available_heights
            )
            if reachable:
                formats.append(
                    {
                        "format_id": f"bv[height<={height}]+ba/b[height<={height}]/bv*[height<={height}]+ba/b",
                        "format_name": f"🎬 MP4 {label}",
                        "ext": "mp4",
                        "resolution": f"{height}p",
                        "filesize": None,
                        "note": "",
                    }
                )

        # 4. Fallback best-available
        formats.append(
            {
                "format_id": "bv*+ba/b",
                "format_name": "🎬 MP4 Best Available",
                "ext": "mp4",
                "resolution": "Best",
                "filesize": None,
                "note": "Highest quality on the server",
            }
        )

        return formats

    # ------------------------------------------------------------------ #
    #  DOWNLOAD                                                            #
    # ------------------------------------------------------------------ #

    @staticmethod
    def download(
        url: str,
        format_id: str,
        output_dir: str,
        download_id: int,
        progress_callback: Optional[Callable] = None,
        title: Optional[str] = None,
    ) -> str:
        """Download and return the final file path."""

        if format_id.startswith("rapidapi:") or format_id.startswith("rapidapi_audio:") or format_id.startswith("rapidapi_mux:"):
            from app.services import rapidapi_youtube
            resolved_title = title
            if not resolved_title:
                info = rapidapi_youtube.get_video_info(url)
                resolved_title = info.get("title", "YouTube Video")
            return rapidapi_youtube.download_stream(
                format_id=format_id,
                title=resolved_title,
                output_dir=output_dir,
                download_id=download_id,
                progress_callback=progress_callback,
            )

        os.makedirs(output_dir, exist_ok=True)

        def progress_hook(d: dict):
            if not progress_callback:
                return
            if d["status"] == "downloading":
                downloaded = d.get("downloaded_bytes", 0) or 0
                total = d.get("total_bytes") or d.get("total_bytes_estimate") or 1
                pct = min((downloaded / total) * 100, 99.9)
                progress_callback(
                    download_id,
                    pct,
                    d.get("_speed_str", "—"),
                    d.get("_eta_str", "—"),
                    "downloading",
                )
            elif d["status"] == "finished":
                progress_callback(download_id, 99.9, "0 B/s", "0s", "processing")

        is_audio = format_id == "bestaudio"
        outtmpl = os.path.join(output_dir, f"{download_id}_%(title).80s.%(ext)s")
        ydl_opts = _base_ydl_opts()
        ydl_opts.update({
            "outtmpl": outtmpl,
            "progress_hooks": [progress_hook],
        })

        if is_audio:
            ydl_opts.update({
                "format": "bestaudio/best",
                "postprocessors": [
                    {
                        "key": "FFmpegExtractAudio",
                        "preferredcodec": "mp3",
                        "preferredquality": "192",
                    }
                ],
            })
        else:
            ydl_opts.update({
                "format": format_id,
                "merge_output_format": "mp4",
            })

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            filename = ydl.prepare_filename(info)
            if is_audio:
                base, _ = os.path.splitext(filename)
                filename = base + ".mp3"

        return filename
