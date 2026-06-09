import asyncio
import os
import random
import time
import logging
import json
import http.client
import ssl

logger = logging.getLogger("kick_miner.client")

CHROME_VERSION = "124"
# Client token for Kick WebSocket API (can be overridden via environment variable)
KICK_CLIENT_TOKEN = os.environ.get(
    "KICK_CLIENT_TOKEN",
    "e1393935a959b4020a4491574f6490129f678acdaa92760471263db43487f823",
)
BASE_HEADERS = {
    "Accept": "application/json, text/plain, */*",
    "Accept-Language": "en-US,en;q=0.9",
    "Origin": "https://kick.com",
    "Referer": "https://kick.com/",
    "sec-ch-ua": f'"Chromium";v="{CHROME_VERSION}", "Google Chrome";v="{CHROME_VERSION}", "Not-A.Brand";v="99"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"Windows"',
    "User-Agent": f"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{CHROME_VERSION}.0.0.0 Safari/537.36",
}

_ssl_ctx = ssl.create_default_context()


class KickClient:
    def __init__(self, proxy=None):
        self.proxy = proxy
        self.headers = dict(BASE_HEADERS)
        self.cookie_header = None  # Full cookie header for direct auth

    def _request(self, url, extra_headers=None, timeout=10, retries=3):
        from urllib.parse import urlparse
        parsed = urlparse(url)
        path = parsed.path + ("?" + parsed.query if parsed.query else "")
        headers = dict(self.headers)
        # Add cookie header for kick.com domains if available
        if self.cookie_header and "kick.com" in (parsed.hostname or ""):
            headers["Cookie"] = self.cookie_header
        if extra_headers:
            headers.update(extra_headers)

        for attempt in range(retries):
            conn = None
            try:
                conn = http.client.HTTPSConnection(parsed.hostname, context=_ssl_ctx, timeout=timeout)
                conn.request("GET", path, headers=headers)
                resp = conn.getresponse()
                body = resp.read()
                if resp.status == 200:
                    return json.loads(body)
                # Retry on server errors (5xx) and rate limiting (429)
                if resp.status in (429, 502, 503, 504) and attempt < retries - 1:
                    retry_after = int(resp.getheader("Retry-After", 0))
                    wait = max(retry_after, 1 + attempt * 2)
                    logger.warning(f"HTTP {resp.status}, retrying in {wait}s: {url}")
                    time.sleep(wait)
                    continue
                logger.warning(f"HTTP {resp.status}: {url}")
                return None
            except (ssl.SSLError, ConnectionError, OSError, http.client.HTTPException) as e:
                if attempt < retries - 1:
                    time.sleep(1 + attempt * 2)
                    continue
                logger.error(f"Request failed after {retries} attempts: {e}")
                raise
            finally:
                if conn:
                    try:
                        conn.close()
                    except Exception:
                        pass
        return None

    def get_random_stream(self, category_id):
        url = f"https://web.kick.com/api/v1/livestreams?limit=10&sort=viewer_count_desc&category_id={category_id}"
        try:
            data = self._request(url)
            if data and "data" in data:
                streams = data["data"] if isinstance(data["data"], list) else data["data"].get("livestreams", [])
                if streams:
                    # Shuffle and try each until we find one with valid slug/id
                    candidates = streams[:5]
                    random.shuffle(candidates)
                    for s in candidates:
                        ch = s.get("channel", s)
                        username = ch.get("slug")
                        channel_id = ch.get("id")
                        if username and channel_id:
                            return {"username": username, "channel_id": channel_id}
        except Exception as e:
            logger.error(f"Failed to get random stream: {e}")
        return None

    def get_ws_token(self, session_token):
        try:
            data = self._request(
                "https://websockets.kick.com/viewer/v1/token",
                extra_headers={
                    "Authorization": f"Bearer {session_token}",
                    "X-Client-Token": KICK_CLIENT_TOKEN,
                },
            )
            if data:
                return data.get("data", {}).get("token")
        except Exception as e:
            logger.error(f"Failed to get WS token: {e}")
        return None

    def get_channel_info(self, username):
        """Get channel info including livestream_id."""
        try:
            data = self._request(f"https://kick.com/api/v2/channels/{username}")
            if data:
                livestream = data.get("livestream", {})
                return {
                    "channel_id": data.get("id"),
                    "livestream_id": livestream.get("id") if livestream else None,
                    "username": data.get("slug", username),
                }
        except Exception as e:
            logger.error(f"Failed to get channel info for {username}: {e}")
        return None

    async def connect_ws(self, channel_id, token, username, livestream_id=None):
        import websockets
        from src.state import state

        # Use channel_id as fallback if livestream_id not provided
        if livestream_id is None:
            livestream_id = channel_id

        ws_url = f"wss://websockets.kick.com/viewer/v1/connect?token={token}"
        logger.info(f"Connecting to {username}'s stream (channel={channel_id}, livestream={livestream_id})...")

        extra_headers = {k: v for k, v in self.headers.items() if k.lower() != "host"}
        try:
            async with websockets.connect(
                ws_url,
                additional_headers=extra_headers,
                ping_interval=20,
                ping_timeout=10,
                close_timeout=5,
            ) as ws:
                await ws.send(json.dumps({"type": "channel_handshake", "data": {"message": {"channelId": channel_id}}}))

                # Send initial user_event immediately after connection
                await ws.send(json.dumps({
                    "type": "user_event",
                    "data": {"message": {
                        "name": "tracking.user.watch.livestream",
                        "channel_id": channel_id,
                        "livestream_id": str(livestream_id),
                    }},
                }))

                counter = 0
                while not state.stop_signal:
                    counter += 1
                    await ws.send(json.dumps({"type": "ping"}))
                    try:
                        await asyncio.wait_for(ws.recv(), timeout=20)
                    except asyncio.TimeoutError:
                        pass
                    except Exception:
                        logger.warning("WS connection lost, reconnecting...")
                        break

                    if counter % 20 == 0:
                        await ws.send(json.dumps({
                            "type": "user_event",
                            "data": {"message": {
                                "name": "tracking.user.watch.livestream",
                                "channel_id": channel_id,
                                "livestream_id": str(livestream_id),
                            }},
                        }))
                    await asyncio.sleep(15)
                if state.stop_signal:
                    logger.info("Stop signal received, disconnecting WS...")
        except Exception as e:
            logger.error(f"WS Error: {e}")
        return False
