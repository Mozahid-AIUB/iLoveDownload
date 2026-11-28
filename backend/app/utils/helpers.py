def get_platform_name(url: str) -> str:
    url_lower = url.lower()
    platforms = {
        "youtube.com": "YouTube",
        "youtu.be": "YouTube",
        "facebook.com": "Facebook",
        "fb.watch": "Facebook",
        "instagram.com": "Instagram",
        "tiktok.com": "TikTok",
        "twitter.com": "Twitter/X",
        "x.com": "Twitter/X",
        "vimeo.com": "Vimeo",
        "dailymotion.com": "Dailymotion",
        "soundcloud.com": "SoundCloud",
        "reddit.com": "Reddit",
        "twitch.tv": "Twitch",
        "bilibili.com": "Bilibili",
    }
    for domain, name in platforms.items():
        if domain in url_lower:
            return name
    return "Web"


def format_duration(seconds: int) -> str:
    if not seconds:
        return "Unknown"
    h = seconds // 3600
    m = (seconds % 3600) // 60
    s = seconds % 60
    if h:
        return f"{h:02d}:{m:02d}:{s:02d}"
    return f"{m:02d}:{s:02d}"


def format_filesize(byte_size: int) -> str:
    if not byte_size:
        return "Unknown"
    for unit in ["B", "KB", "MB", "GB"]:
        if byte_size < 1024:
            return f"{byte_size:.1f} {unit}"
        byte_size /= 1024
    return f"{byte_size:.1f} TB"

