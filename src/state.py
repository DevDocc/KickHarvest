import json
import logging
import threading
import time
from datetime import datetime, timezone

from src import config

# 使用 config 模块中的路径定义
DATA_DIR = config.DATA_DIR
STATE_FILE = config.STATE_FILE
LOG_FILE = config.LOG_FILE

# 日志配置
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler(LOG_FILE)
    ]
)
logger = logging.getLogger("kick_miner")

class AppState:
    def __init__(self, state_file=None, log_prefix=""):
        self._state_file = state_file or STATE_FILE
        self._log_prefix = log_prefix
        self._lock = threading.Lock()
        self._save_timer = None
        self.farming = False
        self.current_streamer = None
        self.current_campaign = None
        self.channel_type = None
        self.logs = []
        self.priorities = []
        self.ratings = {}
        self.campaigns = []
        self.network_error = None
        self.session_start = time.time()
        self.streamer_started_at = None
        self.session_drops_claimed = 0
        self.session_minutes = 0
        self.session_start_xp = None
        self.current_total_xp = None
        self._stop_event = threading.Event()
        self._switch_event = threading.Event()

        # 加载初始状态
        if self._state_file.exists():
            try:
                data = json.loads(self._state_file.read_text())
                self.priorities = data.get("priorities", [])
                raw_ratings = data.get("ratings") or {}
                self.ratings = {
                    str(k).lower(): max(1, min(5, int(v)))
                    for k, v in raw_ratings.items()
                    if isinstance(v, (int, float)) and int(v) > 0
                }
                for p in self.priorities:
                    if p.lower() not in self.ratings:
                        self.ratings[p.lower()] = 5
                self.priorities.sort(key=lambda u: -self.ratings.get(u.lower(), 0))
                self.logs = data.get("logs", [])[-100:]
            except Exception as e:
                logging.warning(f"Failed to load state file: {e}")

    def log(self, msg: str):
        timestamp = datetime.now().strftime("%H:%M:%S")
        line = f"[{timestamp}] {msg}"
        with self._lock:
            self.logs.append(line)
            if len(self.logs) > 200:
                self.logs = self.logs[-100:]
        logger.info(f"{self._log_prefix}{msg}" if self._log_prefix else msg)
        self._schedule_save()

    def set_streamer(self, name, channel_type=None, campaign_name=None):
        with self._lock:
            if name and name != self.current_streamer:
                self.streamer_started_at = time.time()
            elif not name:
                self.streamer_started_at = None
            self.current_streamer = name
            self.current_campaign = campaign_name
            self.channel_type = channel_type
        self._schedule_save()

    def record_claim(self):
        with self._lock:
            self.session_drops_claimed += 1

    def add_watch_minute(self):
        with self._lock:
            self.session_minutes += 1

    def update_total_xp(self, total_xp: int):
        with self._lock:
            val = int(total_xp or 0)
            if self.session_start_xp is None:
                self.session_start_xp = val
            self.current_total_xp = val

    def get_session_stats(self):
        with self._lock:
            streamer_secs = (
                int(time.time() - self.streamer_started_at)
                if (self.current_streamer and self.streamer_started_at)
                else 0
            )
            xp_gained = (
                max(0, self.current_total_xp - self.session_start_xp)
                if (self.session_start_xp is not None and self.current_total_xp is not None)
                else 0
            )
            return {
                "drops_claimed": self.session_drops_claimed,
                "minutes_watched": self.session_minutes,
                "xp_gained": xp_gained,
                "streamer_seconds": max(0, streamer_secs),
                "uptime_seconds": max(0, int(time.time() - self.session_start)),
            }

    def _sync_priorities_locked(self):
        self.priorities = [u for u in self.priorities if u.lower() in self.ratings]
        self.priorities.sort(key=lambda u: -self.ratings.get(u.lower(), 0))

    def set_rating(self, name: str, rating: int):
        clean = name.strip().lower()
        if not clean:
            return
        r = max(0, min(5, int(rating)))
        with self._lock:
            self.priorities = [u for u in self.priorities if u.lower() != clean]
            if r > 0:
                self.ratings[clean] = r
                self.priorities.append(clean)
            else:
                self.ratings.pop(clean, None)
            self._sync_priorities_locked()
        self._schedule_save()

    def add_priority(self, name: str):
        clean = name.strip().lower()
        if not clean:
            return
        with self._lock:
            if clean not in self.ratings:
                self.ratings[clean] = 5
            if not any(u.lower() == clean for u in self.priorities):
                self.priorities.append(clean)
            self._sync_priorities_locked()
        self._schedule_save()

    def remove_priority(self, name: str):
        self.set_rating(name, 0)

    def get_logs(self, n=50):
        """Thread-safe log snapshot."""
        with self._lock:
            return list(self.logs[-n:])

    def get_priorities(self):
        """Thread-safe priority snapshot (sorted 5★ → 1★)."""
        with self._lock:
            return list(self.priorities)

    def get_ratings(self):
        """Thread-safe ratings map snapshot."""
        with self._lock:
            return dict(self.ratings)

    @property
    def stop_signal(self):
        return self._stop_event.is_set()

    def request_stop(self):
        self._stop_event.set()
        self.log("Stop requested.")

    def clear_stop(self):
        self._stop_event.clear()

    @property
    def switch_requested(self):
        return self._switch_event.is_set()

    def request_switch(self):
        self._switch_event.set()
        self.log("Switching campaign/streamer...")

    def clear_switch(self):
        self._switch_event.clear()

    def _schedule_save(self):
        """Debounce state saves — only flush to disk every 2 seconds max.
        Only creates a new timer if one isn't already pending."""
        with self._lock:
            if self._save_timer is not None:
                return  # Timer already scheduled, skip creating a new one
            self._save_timer = threading.Timer(2.0, self._save)
            self._save_timer.daemon = True
            self._save_timer.start()

    def _save(self):
        try:
            with self._lock:
                self._save_timer = None  # Reset timer so next _schedule_save creates a new one
                data = {
                    "priorities": list(self.priorities),
                    "ratings": dict(self.ratings),
                    "logs": list(self.logs),
                    "streamer": self.current_streamer,
                    "campaign": self.current_campaign,
                    "channel_type": self.channel_type
                }
                # Write file inside lock to prevent race condition
                self._state_file.parent.mkdir(parents=True, exist_ok=True)
                self._state_file.write_text(json.dumps(data, indent=2))
        except Exception as e:
            logger.error(f"Failed to save state: {e}")

# 全局状态实例
state = AppState()
