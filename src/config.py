import json
import os
from pathlib import Path

# 数据存储路径
DATA_DIR = Path(os.environ.get("KICK_DATA_DIR", "/app/data"))
DATA_DIR.mkdir(parents=True, exist_ok=True)

# 文件路径
COOKIES_FILE = DATA_DIR / "cookies.json"
STATE_FILE = DATA_DIR / "state.json"
LOG_FILE = DATA_DIR / "farmer.log"
SETTINGS_FILE = DATA_DIR / "settings.json"


def _settings_path(data_dir=None):
    return (Path(data_dir) / "settings.json") if data_dir else SETTINGS_FILE


def load_runtime_settings(data_dir=None):
    """Load persisted settings.json if present."""
    p = _settings_path(data_dir)
    try:
        if p.exists():
            return json.loads(p.read_text())
    except Exception:
        pass
    return {}


def get_target_games(data_dir=None):
    """Return normalized lowercase game filters from settings.json or TARGET_GAMES env var."""
    s = load_runtime_settings(data_dir)
    raw = s["target_games"] if "target_games" in s else os.environ.get("TARGET_GAMES", "")
    return [g.strip().lower() for g in str(raw or "").split(",") if g.strip()]


def get_target_campaign_id(data_dir=None):
    """Return manually selected campaign ID if set in settings.json."""
    return str(load_runtime_settings(data_dir).get("target_campaign_id") or "").strip()


def get_campaign_queue(data_dir=None):
    """Return ordered list of queued campaign IDs (falling back to target_campaign_id if set)."""
    s = load_runtime_settings(data_dir)
    q = s.get("campaign_queue")
    if isinstance(q, list) and q:
        seen = []
        for cid in q:
            val = str(cid or "").strip()
            if val and val not in seen:
                seen.append(val)
        return seen
    legacy = str(s.get("target_campaign_id") or "").strip()
    return [legacy] if legacy else []


def get_skipped_campaigns(data_dir=None):
    """Return list of campaign IDs the user chose to skip/ignore."""
    s = load_runtime_settings(data_dir)
    raw = s.get("skipped_campaigns")
    if not isinstance(raw, list):
        return []
    seen = []
    for cid in raw:
        val = str(cid or "").strip()
        if val and val not in seen:
            seen.append(val)
    return seen


def save_runtime_settings_fields(updates, data_dir=None):
    """Merge updates into settings.json safely."""
    p = _settings_path(data_dir)
    s = load_runtime_settings(data_dir)
    s.update(updates)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(s, indent=4, ensure_ascii=False))
    return s


def matches_target_games(category, targets=None, data_dir=None):
    """Return True if a Kick category dict matches TARGET_GAMES (or if no filter is set)."""
    if targets is None:
        targets = get_target_games(data_dir)
    if not targets:
        return True
    if not isinstance(category, dict):
        return False
    haystack = f"{category.get('name') or ''} {category.get('slug') or ''}".lower()
    return any(t in haystack for t in targets)
