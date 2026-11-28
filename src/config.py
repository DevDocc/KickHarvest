import os
from pathlib import Path

# 数据存储路径
DATA_DIR = Path(os.environ.get("KICK_DATA_DIR", "/app/data"))
DATA_DIR.mkdir(parents=True, exist_ok=True)

# 文件路径
COOKIES_FILE = DATA_DIR / "cookies.json"
STATE_FILE = DATA_DIR / "state.json"
LOG_FILE = DATA_DIR / "farmer.log"


def get_target_games():
    """Return normalized lowercase game filters from TARGET_GAMES env var."""
    raw = os.environ.get("TARGET_GAMES", "")
    return [g.strip().lower() for g in raw.split(",") if g.strip()]


def matches_target_games(category, targets=None):
    """Return True if a Kick category dict matches TARGET_GAMES (or if no filter is set)."""
    if targets is None:
        targets = get_target_games()
    if not targets:
        return True
    if not isinstance(category, dict):
        return False
    haystack = f"{category.get('name') or ''} {category.get('slug') or ''}".lower()
    return any(t in haystack for t in targets)
