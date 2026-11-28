"""
YTDLPService — wraps yt-dlp for info extraction and downloading.
Supports YouTube, Facebook, TikTok, Instagram, Twitter/X, and 1000+ sites.
"""

import os
from typing import Optional, Callable, List, Dict, Any

import yt_dlp

from app.core.config import settings


class YTDLPService:

    # ------------------------------------------------------------------ #
    #  INFO EXTRACTION                                                     #
    # ------------------------------------------------------------------ #

    @staticmethod
    def get_video_info(url: str) -> Dict[str, Any]:
        ydl_opts = {
            "quiet": True,
            "no_warnings": True,
            "extract_flat": False,
        }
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
            # Only add if height is reachable (or we have no height data)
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
    ) -> str:
        """Download and return the final file path."""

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

        if is_audio:
            ydl_opts = {
                "format": "bestaudio/best",
                "postprocessors": [
                    {
                        "key": "FFmpegExtractAudio",
                        "preferredcodec": "mp3",
                        "preferredquality": "192",
                    }
                ],
                "outtmpl": outtmpl,
                "progress_hooks": [progress_hook],
                "quiet": True,
            }
        else:
            ydl_opts = {
                "format": format_id,
                "merge_output_format": "mp4",
                "outtmpl": outtmpl,
                "progress_hooks": [progress_hook],
                "quiet": True,
            }

        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=True)
            filename = ydl.prepare_filename(info)
            if is_audio:
                base, _ = os.path.splitext(filename)
                filename = base + ".mp3"

        return filename

