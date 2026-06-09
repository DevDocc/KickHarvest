<p align="center">
  <a href="./README.md">🇨🇳 中文</a> | <a href="./README_EN.md">🇺🇸 English</a>
</p>

# Kick Miner Pro

An automated Kick.com Drops farming tool with smart priority scheduling, multi-account management, and a Web control panel.

---

## Features

- 🎯 **Smart Priority Scheduling** — Team drops first, auto-sorted by deadline and watch duration
- 🔄 **Auto-Claim Rewards** — Automatically claims completed rewards
- 🖥️ **Web Control Panel** — Visual priority management and real-time logs
- 🐳 **One-Click Docker Deploy** — Supports x86/ARM architectures
- 🍪 **Browser Cookie Import** — Use your browser login session directly
- 📊 **Multi-Account Support** — Run multiple instances with the same image

---

## Priority Logic

```
1. User-configured priority streamers
2. Team drops (sorted by):
   ├─ Ending soonest (shortest deadline) → Highest priority
   ├─ Shortest watch time (min required_units) → Medium priority
   └─ Normal team drops → Lowest priority
3. General drops (auto follow)
4. Random streamer fallback
```

---

## Quick Start

### Docker Deploy

```bash
docker run -d \
  --name kick-miner \
  --restart unless-stopped \
  -p 3200:8080 \
  -v /path/to/data:/app/data \
  -e TZ=Asia/Shanghai \
  -e HTTP_PROXY=http://your-proxy:7890 \
  -e HTTPS_PROXY=http://your-proxy:7890 \
  hugoabu/kick-miner:1.0.1
```

### Docker Compose

```yaml
version: "3.8"
services:
  kick-miner:
    image: hugoabu/kick-miner:1.0.1
    container_name: kick-miner
    restart: unless-stopped
    ports:
      - "3200:8080"
    volumes:
      - ./data:/app/data
    environment:
      - TZ=Asia/Shanghai
      - HTTP_PROXY=http://your-proxy:7890
      - HTTPS_PROXY=http://your-proxy:7890
```

### Multi-Account Deploy

```bash
# Account 1
docker run -d --name kick_abu -p 3200:8080 -v ./data_abu:/app/data hugoabu/kick-miner:1.0.1

# Account 2
docker run -d --name kick_kevin -p 3201:8080 -v ./data_kevin:/app/data hugoabu/kick-miner:1.0.1

# Account 3
docker run -d --name kick_lang -p 3202:8080 -v ./data_lang:/app/data hugoabu/kick-miner:1.0.1
```

---

## Cookie Setup

Export your Kick.com browser cookie as `cookies.txt` into the data directory, or upload via the Web panel.

Supported formats:
- Netscape format (`cookies.txt`)
- JSON format (`session_token` field)

---

## Web Control Panel

Visit `http://your-server:3200` to open the panel:

- View farming status and real-time logs
- Manage priority streamer list
- Start/stop farmer manually
- View campaigns and reward progress

---

## Environment Variables

| Variable | Description | Default |
|------|------|--------|
| `PORT` | Web service port | `8080` |
| `TZ` | Timezone | `UTC` |
| `HTTP_PROXY` | HTTP proxy | - |
| `HTTPS_PROXY` | HTTPS proxy | - |
| `KICK_CLIENT_TOKEN` | Kick WebSocket Token | Built-in default |

---

## Architecture

```
/app
├── src/
│   ├── farmer.py      # Core scheduling logic
│   ├── client.py      # Kick API client
│   ├── state.py       # Application state management
│   ├── cookies.py     # Cookie loader and parser
│   ├── config.py      # Config and path definitions
│   └── web/
│       └── app.py     # Flask web service
├── webui/
│   ├── templates/
│   │   └── index.html # Web panel page
│   └── static/
│       ├── app.js     # Frontend logic
│       └── styles.css # Styles
├── Dockerfile
└── requirements.txt
```

---

## Docker Hub

```bash
docker pull hugoabu/kick-miner:1.0.1
```

---

## License

MIT License
