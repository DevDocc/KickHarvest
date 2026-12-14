"""Shared cookie loading logic for Kick Miner."""

import json
import logging
from urllib.parse import unquote
from src import config

logger = logging.getLogger("kick_miner.cookies")


def parse_netscape_text(text):
    """Parse Netscape cookies.txt content and return (cookies_dict, session_token)."""
    cookies = {}
    session_token = None
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split("\t")
        if len(parts) >= 7:
            domain = parts[0]
            name = parts[5]
            value = unquote(parts[6])
            if ".kick.com" in domain or "kick.com" in domain:
                cookies[name] = value
                if name == "session_token" and value:
                    session_token = value
    return cookies, session_token


def validate_netscape_cookies(text):
    """Validate Netscape cookies.txt text contains a Kick session_token."""
    if not text or not text.strip():
        return False, "empty"
    _, session_token = parse_netscape_text(text)
    if not session_token:
        return False, "missing_token"
    return True, None


def _parse_netscape_cookies(path):
    """Parse Netscape format cookies.txt and return Kick cookies as dict."""
    try:
        return parse_netscape_text(path.read_text(encoding="utf-8", errors="replace"))
    except Exception as e:
        logger.warning(f"Failed to parse cookies file {path}: {e}")
        return {}, None


def _base_dir(data_dir=None):
    from pathlib import Path
    return Path(data_dir) if data_dir else config.DATA_DIR


def load_session_token(data_dir=None):
    """Load session_token from cookies.json or cookies.txt.

    Returns:
        dict with "session_token" key, or None if not found.
    """
    base = _base_dir(data_dir)
    cookies_json = base / "cookies.json"
    if cookies_json.exists():
        try:
            data = json.loads(cookies_json.read_text())
            token = data.get("session_token")
            if token:
                return {"session_token": token}
        except Exception as e:
            logger.warning(f"Failed to parse cookies.json: {e}")

    # Netscape txt format (cookies.txt)
    txt_file = base / "cookies.txt"
    if txt_file.exists():
        _, session_token = _parse_netscape_cookies(txt_file)
        if session_token:
            return {"session_token": session_token}

    return None


def load_cookie_header(data_dir=None):
    """Load full cookie header string from cookies.txt for direct Cookie auth.

    Returns:
        str like "name1=value1; name2=value2" or None.
    """
    txt_file = _base_dir(data_dir) / "cookies.txt"
    if txt_file.exists():
        cookies, _ = _parse_netscape_cookies(txt_file)
        if cookies:
            return "; ".join(f"{k}={v}" for k, v in cookies.items())
    return None


def get_token_string(data_dir=None):
    """Load and return just the session_token string (or None)."""
    cookies = load_session_token(data_dir)
    return cookies.get("session_token") if cookies else None


def cookies_exist(data_dir=None):
    """Check if any cookies file exists."""
    base = _base_dir(data_dir)
    return (base / "cookies.json").exists() or (base / "cookies.txt").exists()
