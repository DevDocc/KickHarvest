import asyncio
import json
import logging
import os
import time
from datetime import datetime, timezone
import http.client
import ssl
import concurrent.futures

from pathlib import Path

from src.state import state as default_state
from src.client import KickClient
from src import config
from src.cookies import load_session_token, load_cookie_header

logger = logging.getLogger("kick_miner.farmer")

SETTINGS_FILE = str(config.DATA_DIR / "settings.json")

# Thread pool for offloading sync HTTP calls from the async event loop
_executor = concurrent.futures.ThreadPoolExecutor(max_workers=4, thread_name_prefix="http_worker")

# SSL context for HTTPS connections (uses system defaults with proper verification)
_ssl_ctx = ssl.create_default_context()


async def _run_sync(func, *args, **kwargs):
    """Run a synchronous function in a thread pool to avoid blocking the event loop."""
    loop = asyncio.get_running_loop()
    return await loop.run_in_executor(_executor, lambda: func(*args, **kwargs))


# Use shared cookie loading from src.cookies
load_cookies = load_session_token


def _get_progress(cookies, client):
    """Fetch progress data and return campaign-level completion info."""
    token = cookies.get("session_token")
    if not token:
        return {}
    try:
        headers = {
            'Authorization': f'Bearer {token}',
            'Accept': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        }
        data = client._request(
            "https://web.kick.com/api/v1/drops/progress",
            extra_headers=headers,
        )
        if not data:
            return {}
        progress_list = data if isinstance(data, list) else data.get("data", [])
        result = {}
        for item in progress_list:
            cid = str(item.get("campaign_id") or item.get("id", ""))
            progress_units = item.get("progress_units", 0)
            rewards_done = {}
            for r in item.get("rewards", []):
                rid = r.get("reward_id") or r.get("id", "")
                claimed = bool(r.get("claimed", False))
                required = r.get("required_units", 0)
                r_progress = r.get("progress", 0)
                rewards_done[rid] = {
                    "claimed": claimed,
                    "required": required,
                    "progress": r_progress,
                    "complete": claimed,
                }
            result[cid] = {
                "progress_units": progress_units,
                "rewards": rewards_done,
                "all_complete": all(rd["complete"] for rd in rewards_done.values()) if rewards_done else False,
            }
        return result
    except Exception as e:
        logger.debug(f"Progress fetch error: {e}")
        return {}


def _is_reward_ready(reward, campaign_progress):
    """Return True if a reward reached 100% (Kick returns progress as 0..1 ratio alongside minute progress_units)."""
    required = int(reward.get("required_units") or 0)
    if required <= 0:
        return False
    if int(campaign_progress or 0) >= required:
        return True
    r_prog = reward.get("progress")
    if r_prog is None:
        return False
    val = float(r_prog)
    return val >= 1.0 if val <= 1.0 else val >= required


def _is_reward_done(reward, campaign_id, progress_data):
    """Check if a reward is truly done (claimed OR progress >= required)."""
    rid = reward.get("id") or reward.get("reward_id", "")
    # Check claimed field (True = definitely done, False/None = check progress)
    if reward.get("claimed") is True:
        return True
    # Check progress data
    cam_prog = progress_data.get(str(campaign_id), {})
    reward_prog = cam_prog.get("rewards", {}).get(str(rid), {})
    if reward_prog.get("complete"):
        return True
    return False


def _classify_campaigns(campaigns, progress_data=None):
    """Split campaigns into specific (has channels) vs general (no channels).
    
    Uses progress_data to determine if rewards are truly complete.
    """
    if progress_data is None:
        progress_data = {}
    specific, general = [], []
    for c in campaigns:
        channels = c.get("channels", [])
        cid = str(c.get("id", ""))
        unclaimed = [r for r in c.get("rewards", []) if not _is_reward_done(r, cid, progress_data)]
        if not unclaimed:
            continue
        entry = {
            "campaign": c,
            "channels": [ch.get("slug") for ch in channels if ch.get("slug")],
            "unclaimed_count": len(unclaimed),
            "name": c.get("name", ""),
        }
        (specific if channels else general).append(entry)
    # Team drops: 3-tier priority
    #   1. Ending soonest (shortest deadline remaining) → highest
    #   2. Shortest watch time (min required_units) → medium
    #   3. Normal team drops → lowest
    now = datetime.now(timezone.utc)
    def _parse_dt(s):
        if s:
            try:
                return datetime.fromisoformat(s.replace("Z", "+00:00"))
            except Exception:
                pass
        return None
    def _min_watch_time(entry):
        """Get minimum required_units (minutes) among unclaimed rewards."""
        rewards = entry["campaign"].get("rewards", [])
        units = [r.get("required_units", 0) for r in rewards if r.get("required_units", 0) > 0]
        return min(units) if units else float('inf')
    def _team_sort_key(entry):
        c = entry["campaign"]
        ends = _parse_dt(c.get("ends_at"))
        # Tier 1: ending soonest
        if ends:
            remaining = (ends - now).total_seconds()
            if remaining > 0:
                return (0, remaining, 0)
        # Tier 2: shortest watch time
        watch = _min_watch_time(entry)
        if watch < float('inf'):
            return (1, watch, entry["unclaimed_count"])
        # Tier 3: normal
        return (2, 0, entry["unclaimed_count"])
    specific.sort(key=_team_sort_key)
    general.sort(key=_team_sort_key)
    return specific, general


def _post_request(url, headers, body, timeout=10, client=None, return_status=False):
    """Make a POST request (using tls_client session when available, else http.client)."""
    def _ret(data, status):
        return (data, status) if return_status else data

    if client is not None and getattr(client, "session", None) is not None:
        try:
            req_headers = dict(headers)
            if getattr(client, "cookie_header", None) and "kick.com" in url:
                req_headers["Cookie"] = client.cookie_header
            resp = client.session.post(url, headers=req_headers, data=body, timeout_seconds=timeout)
            if 200 <= resp.status_code < 300:
                if resp.text and resp.text.strip():
                    try:
                        return _ret(resp.json(), resp.status_code)
                    except Exception:
                        return _ret({"ok": True}, resp.status_code)
                return _ret({"ok": True}, resp.status_code)
            logger.warning(f"POST {url} returned {resp.status_code}: {resp.text[:200]}")
            return _ret(None, resp.status_code)
        except Exception as e:
            logger.warning(f"tls_client POST failed, falling back: {e}")

    from urllib.parse import urlparse
    parsed = urlparse(url)
    path = parsed.path + ("?" + parsed.query if parsed.query else "")

    conn = None
    try:
        conn = http.client.HTTPSConnection(parsed.hostname, context=_ssl_ctx, timeout=timeout)
        conn.request("POST", path, body=body, headers=headers)
        resp = conn.getresponse()
        resp_body = resp.read()
        if 200 <= resp.status < 300:
            if resp_body and resp_body.strip():
                try:
                    return _ret(json.loads(resp_body), resp.status)
                except Exception:
                    return _ret({"ok": True}, resp.status)
            return _ret({"ok": True}, resp.status)
        else:
            logger.warning(f"POST {url} returned {resp.status}: {resp_body[:200]}")
            return _ret(None, resp.status)
    except Exception as e:
        logger.error(f"POST request failed: {e}")
        return _ret(None, 0)
    finally:
        if conn:
            try:
                conn.close()
            except Exception:
                pass


class Farmer:
    def __init__(self, data_dir=None, state_obj=None):
        self.data_dir = Path(data_dir) if data_dir else config.DATA_DIR
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.state = state_obj or default_state
        self.settings_file = str(self.data_dir / "settings.json")
        self.client = KickClient(data_dir=self.data_dir)
        self.is_running = False
        self._run_lock = asyncio.Lock()  # Prevent double-start race condition
        self._last_claim_check = 0
        self._claim_check_interval = 30
        self._claim_fail_cooldown = 1800  # 30 minutes cooldown after failure
        self._claim_failed_file = self.data_dir / "claim_failed.json"
        self._claim_failed_rewards = self._load_claim_failures()
        self._claim_task = None
        self._settings_cache = None
        self._settings_cache_time = 0
        self._active_campaign_id = None
        self._active_streamer = None
        self._last_progress_units = None
        self._last_progress_time = 0.0
        self._stalled_streamers = {}

    def _get_excluded_streamers(self):
        """Return currently stalled streamers whose cooldown hasn't expired."""
        now = time.time()
        self._stalled_streamers = {u: exp for u, exp in self._stalled_streamers.items() if exp > now}
        return list(self._stalled_streamers.keys())

    def _load_claim_failures(self):
        try:
            if self._claim_failed_file.exists():
                with open(self._claim_failed_file) as f:
                    return json.load(f)
        except Exception:
            pass
        return {}

    def _get_settings(self, max_age=10):
        """Read settings with caching (default 10s TTL)."""
        now = time.time()
        if self._settings_cache is not None and now - self._settings_cache_time < max_age:
            return self._settings_cache
        try:
            with open(self.settings_file, "r") as f:
                self._settings_cache = json.load(f)
                self._settings_cache_time = now
        except Exception:
            self._settings_cache = {}
        return self._settings_cache

    def _save_claim_failure(self, reward_id):
        self._claim_failed_rewards[reward_id] = time.time()
        try:
            with open(self._claim_failed_file, 'w') as f:
                json.dump(self._claim_failed_rewards, f)
        except Exception as e:
            logger.warning(f"Failed to save claim failure record: {e}")

    def _clear_claim_failure(self, reward_id):
        self._claim_failed_rewards.pop(reward_id, None)
        try:
            with open(self._claim_failed_file, 'w') as f:
                json.dump(self._claim_failed_rewards, f)
        except Exception as e:
            logger.warning(f"Failed to update claim failure record: {e}")

    async def _sleep_interruptible(self, seconds):
        """Sleep up to `seconds` while breaking promptly on stop_signal."""
        for _ in range(int(seconds)):
            if self.state.stop_signal:
                break
            await asyncio.sleep(1)

    async def _claim_checker(self, cookies):
        """Background task to check and claim rewards while watching."""
        while self.is_running and not self.state.stop_signal:
            try:
                await asyncio.sleep(self._claim_check_interval)
                if self.is_running and not self.state.stop_signal:
                    await self._try_claim_rewards(cookies)
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.debug(f"Claim checker error: {e}")

    async def run(self):
        state = self.state
        # Guard against double-start with async lock
        if self._run_lock.locked():
            state.log("Farmer is already running.")
            return
        async with self._run_lock:
            if self.is_running:
                state.log("Farmer is already running.")
                return
            state.clear_stop()
            state.clear_stop()
        state.network_error = None
        self.client.last_auth_error = False
        self.is_running = True
        state.log("Farmer started for category: Auto (Smart Priority)")

        # Load cookie header for direct auth (bypasses Bearer token if available)
        cookie_header = load_cookie_header(self.data_dir)
        if cookie_header:
            self.client.cookie_header = cookie_header
            state.log("Loaded browser cookies for direct authentication.")

        try:
            while not state.stop_signal:
                try:
                    cookies = load_cookies(self.data_dir)
                    if not cookies:
                        state.log("No cookies found. Waiting...")
                        await self._sleep_interruptible(30)
                        continue

                    raw_campaigns = await self._get_campaigns(cookies)
                    skipped_ids = set(config.get_skipped_campaigns(self.data_dir))
                    if skipped_ids and raw_campaigns:
                        raw_campaigns = [c for c in raw_campaigns if str(c.get("id", "")) not in skipped_ids]
                    target = None

                    if raw_campaigns:
                        # Fetch progress data to determine actual completion status
                        progress_data = await _run_sync(_get_progress, cookies, self.client)
                        if self.client.last_auth_error:
                            if not state.network_error:
                                state.network_error = "Kick session expired (401/403) — re-upload cookies.txt"
                                state.log(state.network_error)
                            await self._sleep_interruptible(60)
                            continue
                        state.network_error = None

                        def _has_work(camp):
                            cid = str(camp.get("id", ""))
                            return any(not _is_reward_done(r, cid, progress_data) for r in camp.get("rewards", []))

                        active_with_work = []
                        queue = config.get_campaign_queue(self.data_dir)
                        if queue:
                            by_id = {str(c.get("id", "")): c for c in raw_campaigns}
                            new_queue = [cid for cid in queue if cid in by_id and _has_work(by_id[cid])]
                            if new_queue != queue:
                                config.save_runtime_settings_fields({
                                    "campaign_queue": new_queue,
                                    "target_campaign_id": new_queue[0] if new_queue else "",
                                }, self.data_dir)
                                self._settings_cache = None
                                if not new_queue:
                                    state.log("Campaign queue completed — looking for other campaigns...")
                            if new_queue:
                                active_with_work = [by_id[cid] for cid in new_queue]

                        checked_ids = set()
                        for camp in active_with_work:
                            checked_ids.add(str(camp.get("id", "")))
                            target = await self._find_target_smart([camp], cookies, progress_data)
                            if target:
                                break

                        if not target:
                            target_game_campaigns = [
                                c for c in raw_campaigns
                                if str(c.get("id", "")) not in checked_ids
                                and config.matches_target_games(c.get("category"), data_dir=self.data_dir)
                                and _has_work(c)
                            ]
                            if target_game_campaigns:
                                checked_ids.update(str(c.get("id", "")) for c in target_game_campaigns)
                                target = await self._find_target_smart(target_game_campaigns, cookies, progress_data)

                        if not target:
                            other_campaigns = [
                                c for c in raw_campaigns
                                if str(c.get("id", "")) not in checked_ids and _has_work(c)
                            ]
                            if other_campaigns:
                                state.log("No matching/queued streams live — checking all other active campaigns...")
                                target = await self._find_target_smart(other_campaigns, cookies, progress_data)
                    else:
                        state.log("No active campaigns found — checking followed channels...")

                    if not target:
                        target = await self._find_followed_target(cookies)

                    if target:
                        # Start background claim checker
                        self._claim_task = asyncio.create_task(self._claim_checker(cookies))

                        await self._farm_stream(target, cookies)
                        state.clear_switch()

                        # Cancel claim checker when stream ends
                        if self._claim_task:
                            self._claim_task.cancel()
                            try:
                                await self._claim_task
                            except asyncio.CancelledError:
                                pass
                            self._claim_task = None
                    else:
                        state.log("No suitable streamers found. Retrying in 60s...")
                        await self._sleep_interruptible(60)
                except Exception as e:
                    logger.exception("Error in farmer main loop iteration")
                    state.log(f"Iteration error: {e}, retrying in 60s...")
                    await self._sleep_interruptible(60)
        except Exception as e:
            logger.exception("Farmer crashed")
            state.log(f"Fatal error: {e}")
        finally:
            self.is_running = False
            if self._claim_task:
                self._claim_task.cancel()
            state.log("Farmer stopped.")

    async def _get_campaigns(self, cookies):
        try:
            data = await _run_sync(
                self.client._request,
                "https://web.kick.com/api/v1/drops/campaigns",
                extra_headers={"Authorization": f"Bearer {cookies.get('session_token')}"},
            )
            if not data:
                return []
            raw_active = [c for c in data.get("data", []) if c.get("status") == "active"]
            if not raw_active and data.get("data"):
                logger.info(f"No active campaigns ({len(data['data'])} total, all expired/upcoming)")
            return raw_active
        except Exception as e:
            logger.error(f"Failed to fetch campaigns: {e}")
        return []

    async def _find_target_smart(self, campaigns, cookies, progress_data=None):
        """Priority/Followed-first within eligible campaign → Team streamers → General random."""
        state = self.state
        priorities = [p.lower() for p in state.get_priorities()]
        priority_set = set(priorities)

        # 1. Classify campaigns
        specific, general = _classify_campaigns(campaigns, progress_data)
        if specific:
            state.log(f"Smart priority: {len(specific)} Team drops, {len(general)} General drops")

        # 2. Team streamers (prefer any channel in user's priority list first)
        for entry in specific:
            channels = list(entry["channels"])
            if priority_set:
                channels.sort(key=lambda u: (0 if u.lower() in priority_set else 1, priorities.index(u.lower()) if u.lower() in priority_set else 0))
            for username in channels:
                try:
                    data = await _run_sync(
                        self.client._request,
                        f"https://kick.com/api/v2/channels/{username}",
                    )
                    if data and data.get("livestream"):
                        state.log(f"Found Team streamer: {username} (live) → {entry['name']}")
                        return {
                            "username": username,
                            "channel_id": data.get("id"),
                            "campaign_id": str(entry["campaign"].get("id") or ""),
                            "campaign_name": entry["name"],
                            "is_campaign_channel": True,
                            "expected_category_id": (entry["campaign"].get("category") or {}).get("id"),
                        }
                except Exception:
                    continue

        # 3. General fallback (prefer live priority streamers in the matching category first)
        for entry in general:
            cat_id = str(entry["campaign"].get("category", {}).get("id", ""))
            cat_name = entry["campaign"].get("category", {}).get("name", "Unknown")
            if cat_id:
                for p_user in state.get_priorities():
                    try:
                        data = await _run_sync(
                            self.client._request,
                            f"https://kick.com/api/v2/channels/{p_user}",
                        )
                        ls = data.get("livestream") if isinstance(data, dict) else None
                        cats = (ls.get("categories") or []) if isinstance(ls, dict) else []
                        if ls and ls.get("is_live") is not False and any(str(c.get("id") or "") == cat_id for c in cats):
                            state.log(f"Priority streamer {p_user} is live in {cat_name}!")
                            return {
                                "username": data.get("slug") or p_user,
                                "channel_id": data.get("id"),
                                "campaign_id": str(entry["campaign"].get("id") or ""),
                                "campaign_name": entry["name"],
                                "is_campaign_channel": False,
                                "expected_category_id": cat_id,
                            }
                    except Exception:
                        pass
                state.log(f"No Team streamers live, falling back to random {cat_name} streamer")
                target = await _run_sync(self.client.get_random_stream, cat_id, self._get_excluded_streamers())
                if target:
                    target["campaign_id"] = str(entry["campaign"].get("id") or "")
                    target["campaign_name"] = entry["name"]
                    target["is_campaign_channel"] = False
                    target["expected_category_id"] = cat_id
                    return target

        # 5. Any general campaign fallback (never pick random category streams for Team drops)
        for c in campaigns:
            if c.get("channels"):
                continue
            cat_id = str(c.get("category", {}).get("id", ""))
            if cat_id:
                target = await _run_sync(self.client.get_random_stream, cat_id, self._get_excluded_streamers())
                if target:
                    target["campaign_id"] = str(c.get("id") or "")
                    target["campaign_name"] = c.get("name") or "Fallback"
                    target["is_campaign_channel"] = False
                    target["expected_category_id"] = cat_id
                    return target
        return None

    async def _find_followed_target(self, cookies):
        """Fall back to preferred streamers first, then any live followed channel."""
        state = self.state
        exclude_set = {u.lower() for u in self._get_excluded_streamers()}
        for username in state.get_priorities():
            if username.lower() in exclude_set:
                continue
            try:
                data = await _run_sync(
                    self.client._request,
                    f"https://kick.com/api/v2/channels/{username}",
                )
                ls = data.get("livestream") if isinstance(data, dict) else None
                if ls and ls.get("is_live") is not False:
                    slug = data.get("slug") or username
                    state.log(f"No drop campaigns live — watching preferred channel: {slug}")
                    return {
                        "username": slug,
                        "channel_id": data.get("id"),
                        "campaign_name": "Preferred Channel",
                        "is_campaign_channel": False,
                        "is_followed_fallback": True,
                    }
            except Exception:
                pass

        live = await _run_sync(self.client.get_followed_channels, cookies.get("session_token"))
        if not live:
            return None
        chosen = next((ch for ch in live if ch["username"].lower() not in exclude_set), live[0])
        cat = f" ({chosen['category_name']})" if chosen.get("category_name") else ""
        state.log(f"No drop campaigns live — watching followed channel: {chosen['username']}{cat}")
        return {
            "username": chosen["username"],
            "channel_id": chosen["channel_id"],
            "campaign_name": "Followed Channel",
            "is_campaign_channel": False,
            "is_followed_fallback": True,
        }

    async def _farm_stream(self, target, cookies):
        state = self.state
        username = target["username"]
        is_campaign = target.get("is_campaign_channel", False)
        is_followed = target.get("is_followed_fallback", False)

        campaign_name = target.get("campaign_name", "Unknown")
        tag = "Campaign" if is_campaign else ("Followed" if is_followed else "Fallback")
        state.log(f"Farming: {username} [{tag}]")
        state.set_streamer(username, tag, campaign_name)

        # Get channel info including livestream_id
        channel_info = await _run_sync(self.client.get_channel_info, username)
        livestream_id = None
        if channel_info:
            livestream_id = channel_info.get("livestream_id")
            if livestream_id:
                state.log(f"Found livestream_id: {livestream_id}")
            else:
                state.log("Warning: Could not get livestream_id, using channel_id as fallback")

        token = await _run_sync(self.client.get_ws_token, cookies.get("session_token"))
        if not token:
            if self.client.last_auth_error:
                state.network_error = "Kick session expired (401/403) — re-upload cookies.txt"
                state.log(state.network_error)
            else:
                state.log("Failed to get connection token.")
            await self._sleep_interruptible(30)
            state.set_streamer(None)
            return
        state.network_error = None

        self._active_campaign_id = target.get("campaign_id") or None
        self._active_streamer = username
        self._last_progress_units = None
        self._last_progress_time = time.time()
        try:
            await self.client.connect_ws(
                target["channel_id"],
                token,
                username,
                livestream_id,
                expected_category_id=target.get("expected_category_id"),
                ignore_target_games=is_followed,
                max_duration=300 if is_followed else None,
                state_obj=state,
            )
        finally:
            self._active_campaign_id = None
            self._active_streamer = None
            state.set_streamer(None)

    def _auto_skip_campaign(self, campaign_id):
        """Persist an unclaimable campaign to skipped_campaigns and remove from queue."""
        state = self.state
        cid = str(campaign_id or "").strip()
        if not cid:
            return
        skipped = config.get_skipped_campaigns(self.data_dir)
        if cid not in skipped:
            skipped.append(cid)
        queue = [q for q in config.get_campaign_queue(self.data_dir) if q != cid]
        config.save_runtime_settings_fields({
            "skipped_campaigns": skipped,
            "campaign_queue": queue,
            "target_campaign_id": queue[0] if queue else "",
        }, self.data_dir)
        self._settings_cache = None
        state.log(f"Auto-skipped unclaimable campaign {cid[:12]}... (account link/requirements not met)")
        if self._active_campaign_id and str(self._active_campaign_id) == cid and not state.switch_requested:
            state.request_switch()

    async def _try_claim_rewards(self, cookies):
        """Check progress and auto-claim completed rewards."""
        state = self.state
        # Check if auto-claim is enabled (uses cached settings)
        settings = self._get_settings()
        if not settings.get("auto_claim", True):
            return

        token = cookies.get("session_token")
        if not token:
            return

        try:
            headers = {
                'Authorization': f'Bearer {token}',
                'Accept': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Origin': 'https://kick.com',
                'Referer': 'https://kick.com/',
            }

            # Fetch progress
            data = await _run_sync(
                self.client._request,
                "https://web.kick.com/api/v1/drops/progress",
                extra_headers=headers,
            )

            progress_list = [] if not data else (data if isinstance(data, list) else data.get("data", []))
            skipped_ids = set(config.get_skipped_campaigns(self.data_dir))

            for item in progress_list:
                campaign_id = item.get("campaign_id") or item.get("id")
                if campaign_id and str(campaign_id) in skipped_ids:
                    continue
                campaign_progress = item.get("progress_units", 0)

                if (
                    self._active_campaign_id
                    and self._active_streamer
                    and str(campaign_id) == str(self._active_campaign_id)
                    and not state.switch_requested
                ):
                    units = int(campaign_progress or 0)
                    now_ts = time.time()
                    if self._last_progress_units is None or units > self._last_progress_units:
                        self._last_progress_units = units
                        self._last_progress_time = now_ts
                    elif now_ts - self._last_progress_time >= 300:
                        self._stalled_streamers[self._active_streamer.lower()] = now_ts + 600
                        state.log(f"No progress on {self._active_streamer} for 5 min, switching streamer...")
                        state.request_switch()

                rewards = item.get("rewards", [])
                for r in rewards:
                    reward_id = r.get("reward_id") or r.get("id")
                    claimed = r.get("claimed", False)

                    if not claimed and reward_id and campaign_id and _is_reward_ready(r, campaign_progress):
                        # Check cooldown after failure
                        now = time.time()
                        if reward_id in self._claim_failed_rewards:
                            last_fail = self._claim_failed_rewards[reward_id]
                            if now - last_fail < self._claim_fail_cooldown:
                                continue  # Skip, still in cooldown

                        state.log(f"Auto-claiming reward {(reward_id or '')[:16]}...")
                        try:
                            # Use direct POST request for claiming
                            claim_headers = {
                                **headers,
                                'Content-Type': 'application/json',
                            }
                            claim_body = json.dumps({
                                "campaign_id": campaign_id,
                                "reward_id": reward_id,
                            })
                            claim_data, status_code = await _run_sync(
                                _post_request,
                                "https://web.kick.com/api/v1/drops/claim",
                                headers=claim_headers,
                                body=claim_body,
                                client=self.client,
                                return_status=True,
                            )
                            if claim_data is not None:
                                r["claimed"] = True
                                state.record_claim()
                                state.log(f"✓ Claimed reward successfully!")
                                self._clear_claim_failure(reward_id)
                            elif status_code == 400:
                                self._auto_skip_campaign(campaign_id)
                                break
                            else:
                                state.log(f"✗ Claim failed")
                                self._save_claim_failure(reward_id)
                        except Exception as e:
                            logger.error(f"Claim error: {e}")
                            self._save_claim_failure(reward_id)

                if (
                    self._active_campaign_id
                    and str(campaign_id) == str(self._active_campaign_id)
                    and rewards
                    and all(rw.get("claimed", False) for rw in rewards)
                    and not state.switch_requested
                ):
                    state.log("All rewards claimed for this campaign! Switching to next...")
                    state.request_switch()

        except Exception as e:
            logger.debug(f"Claim check error: {e}")

        await self._try_claim_daily_challenges(headers)
        await self._refresh_session_xp(headers)

    async def _refresh_session_xp(self, headers):
        """Fetch current total_xp so backend session XP gained stays accurate."""
        try:
            data = await _run_sync(
                self.client._request,
                "https://web.kick.com/api/v1/gamification/user/level",
                extra_headers=headers,
            )
            lvl = data.get("data") if isinstance(data, dict) and isinstance(data.get("data"), dict) else data
            if isinstance(lvl, dict) and lvl.get("total_xp") is not None:
                self.state.update_total_xp(int(lvl.get("total_xp", 0)))
        except Exception:
            pass

    async def _try_claim_daily_challenges(self, headers):
        """Auto-claim completed daily Kick challenges (Daily Reward, Sunset Reward Case, etc.)."""
        state = self.state
        try:
            data = await _run_sync(
                self.client._request,
                "https://web.kick.com/api/v1/gamification/challenges",
                extra_headers=headers,
            )
            challenges = data.get("data") if isinstance(data, dict) else []
            if not isinstance(challenges, list):
                return
            now = time.time()
            for ch in challenges:
                if not isinstance(ch, dict):
                    continue
                cid = str(ch.get("id") or "")
                status = str(ch.get("status") or "").lower()
                cond = ch.get("condition") if isinstance(ch.get("condition"), dict) else {}
                prog = cond.get("progress", 0) or 0
                thresh = cond.get("threshold", 0) or 0
                if not cid or status == "claimed" or thresh <= 0 or prog < thresh:
                    continue
                fail_key = f"challenge:{cid}"
                was_failed = fail_key in self._claim_failed_rewards
                if was_failed and now - self._claim_failed_rewards[fail_key] < 1800:
                    continue
                name = ch.get("name") or cid[:12]
                if not was_failed:
                    state.log(f"Auto-claiming daily challenge: {name}...")
                claim_headers = {**headers, "Content-Type": "application/json"}
                resp = await _run_sync(
                    _post_request,
                    f"https://web.kick.com/api/v1/gamification/challenges/{cid}/claim",
                    headers=claim_headers,
                    body="{}",
                    client=self.client,
                )
                if resp is not None:
                    state.record_claim()
                    state.log(f"✓ Claimed daily challenge: {name}!")
                    self._clear_claim_failure(fail_key)
                else:
                    if not was_failed:
                        state.log(f"✗ Daily challenge claim failed: {name}")
                    self._save_claim_failure(fail_key)
        except Exception as e:
            logger.debug(f"Daily challenge check error: {e}")


farmer = Farmer()
