import json
import logging
import re
import shutil
import threading
from pathlib import Path

from src import config
from src.cookies import cookies_exist
from src.farmer import Farmer
from src.state import AppState

logger = logging.getLogger("kick_miner.accounts")

ACCOUNTS_DIR = config.DATA_DIR / "accounts"
ACCOUNTS_META_FILE = config.DATA_DIR / "accounts.json"
LEGACY_FILES = ("cookies.json", "cookies.txt", "settings.json", "state.json", "claim_failed.json")


class AccountContext:
    def __init__(self, name: str, data_dir: Path, auto_start: bool = True):
        self.name = name
        self.data_dir = data_dir
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.auto_start = auto_start
        self.state = AppState(
            state_file=self.data_dir / "state.json",
            log_prefix=f"[{name}] ",
        )
        self.farmer = Farmer(data_dir=self.data_dir, state_obj=self.state)


class AccountManager:
    def __init__(self):
        self._lock = threading.Lock()
        self.accounts: dict[str, AccountContext] = {}
        self.active_account: str = ""
        self._init_accounts()

    def _migrate_legacy_if_needed(self):
        if ACCOUNTS_DIR.exists():
            return
        ACCOUNTS_DIR.mkdir(parents=True, exist_ok=True)
        has_legacy = any((config.DATA_DIR / f).exists() for f in LEGACY_FILES)
        if not has_legacy:
            return
        default_dir = ACCOUNTS_DIR / "default"
        default_dir.mkdir(parents=True, exist_ok=True)
        for fname in LEGACY_FILES:
            src = config.DATA_DIR / fname
            dst = default_dir / fname
            if src.exists() and not dst.exists():
                try:
                    shutil.copy2(src, dst)
                    logger.info(f"Migrated legacy {fname} to {dst}")
                except Exception as e:
                    logger.warning(f"Failed migrating {fname}: {e}")

    def _load_meta(self):
        if ACCOUNTS_META_FILE.exists():
            try:
                data = json.loads(ACCOUNTS_META_FILE.read_text())
                if isinstance(data, dict):
                    return data
            except Exception as e:
                logger.warning(f"Failed reading accounts.json: {e}")
        return {}

    def _save_meta_locked(self):
        meta = {
            "active_account": self.active_account,
            "accounts": {
                name: {"auto_start": ctx.auto_start}
                for name, ctx in self.accounts.items()
            },
        }
        ACCOUNTS_META_FILE.parent.mkdir(parents=True, exist_ok=True)
        ACCOUNTS_META_FILE.write_text(json.dumps(meta, indent=2))

    def _init_accounts(self):
        self._migrate_legacy_if_needed()
        meta = self._load_meta()
        saved_accounts = meta.get("accounts") if isinstance(meta.get("accounts"), dict) else {}

        names = list(saved_accounts.keys())
        if ACCOUNTS_DIR.exists():
            for p in sorted(ACCOUNTS_DIR.iterdir()):
                if p.is_dir() and p.name not in names:
                    names.append(p.name)
        if not names:
            names.append("default")

        for name in names:
            info = saved_accounts.get(name) or {}
            auto_start = bool(info.get("auto_start", True))
            self.accounts[name] = AccountContext(
                name=name,
                data_dir=ACCOUNTS_DIR / name,
                auto_start=auto_start,
            )

        active = meta.get("active_account")
        if active in self.accounts:
            self.active_account = active
        else:
            self.active_account = next(iter(self.accounts))
        self._save_meta_locked()

    def get(self, name: str | None = None) -> AccountContext:
        with self._lock:
            if name and name in self.accounts:
                return self.accounts[name]
            if name:
                for k, v in self.accounts.items():
                    if k.lower() == name.lower():
                        return v
            return self.accounts[self.active_account]

    def set_active(self, name: str) -> AccountContext | None:
        with self._lock:
            target = None
            for k in self.accounts:
                if k.lower() == name.lower():
                    target = k
                    break
            if not target:
                return None
            self.active_account = target
            self._save_meta_locked()
            return self.accounts[target]

    def set_auto_start(self, name: str, enabled: bool):
        with self._lock:
            ctx = self.accounts.get(name)
            if ctx:
                ctx.auto_start = bool(enabled)
                self._save_meta_locked()

    def add_account(self, name: str) -> AccountContext | None:
        clean = name.strip()
        if not re.match(r"^[a-zA-Z0-9_-]{1,32}$", clean):
            return None
        with self._lock:
            for k in self.accounts:
                if k.lower() == clean.lower():
                    return self.accounts[k]
            ctx = AccountContext(
                name=clean,
                data_dir=ACCOUNTS_DIR / clean,
                auto_start=True,
            )
            self.accounts[clean] = ctx
            self.active_account = clean
            self._save_meta_locked()
            return ctx

    def delete_account(self, name: str) -> bool:
        with self._lock:
            if len(self.accounts) <= 1 or name not in self.accounts:
                return False
            ctx = self.accounts.pop(name)
            ctx.state.request_stop()
            if self.active_account == name:
                self.active_account = next(iter(self.accounts))
            self._save_meta_locked()
            return True

    def list_summaries(self):
        with self._lock:
            out = []
            for name, ctx in self.accounts.items():
                out.append({
                    "name": name,
                    "active": name == self.active_account,
                    "running": ctx.farmer.is_running,
                    "auto_start": ctx.auto_start,
                    "authenticated": cookies_exist(ctx.data_dir),
                    "current_streamer": ctx.state.current_streamer,
                    "campaign": ctx.state.current_campaign,
                })
            return out


account_manager = AccountManager()
