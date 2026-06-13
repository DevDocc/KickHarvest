<p align="center">
  <a href="./README_CN.md">中文</a> | <a href="./README.md">English</a>
</p>

# kick-miner-pro

An automated Kick.com Drops farming tool with smart priority scheduling, multi-account management, and a Web control panel.

---

## Features

- 🎯 **Smart Priority Scheduling** — Team drops first, auto-sorted by deadline and watch duration
- 🔄 **Auto-Claim Rewards** — Automatically claims completed rewards
- 🖥️ **Web Control Panel** — Visual priority management and real-time logs
- 🐳 **One-Click Docker Deploy** — Supports x86/ARM architectures
- 🍪 **Browser Cookie Import** — Use your browser login session directly
- 📊 **Multi-Account Support** — Run multiple instances with the same image
- 🔒 **TLS Fingerprint** — Bypass Cloudflare bot detection with Chrome TLS fingerprint
- 📦 **Version Check** — Automatic update detection from GitHub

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

### Docker Deploy (Recommended)

```bash
# Pull the latest image
docker pull ghcr.io/ab-code520/kick-miner-pro:latest

# Run the container
docker run -d \
  --name kick-miner \
  --restart unless-stopped \
  -p 3200:3200 \
  -v ./data:/app/data \
  -e TZ=Asia/Shanghai \
  ghcr.io/ab-code520/kick-miner-pro:latest
```

### Docker Compose

```yaml
version: "3.8"
services:
  kick-miner:
    image: ghcr.io/ab-code520/kick-miner-pro:latest
    container_name: kick-miner
    restart: unless-stopped
    ports:
      - "3200:3200"
    volumes:
      - ./data:/app/data
    environment:
      - TZ=Asia/Shanghai
      # Uncomment below for China mainland server
      # - HTTP_PROXY=http://your-proxy:7890
      # - HTTPS_PROXY=http://your-proxy:7890
```

### Multi-Account Deploy

```bash
# User 1
docker run -d --name user1 -p 3200:3200 -v ./data_user1:/app/data ghcr.io/ab-code520/kick-miner-pro:latest

# User 2
docker run -d --name user2 -p 3201:3200 -v ./data_user2:/app/data ghcr.io/ab-code520/kick-miner-pro:latest

# User 3
docker run -d --name user3 -p 3202:3200 -v ./data_user3:/app/data ghcr.io/ab-code520/kick-miner-pro:latest
```

---

## Cookie Setup

### Step 1: Install Browser Extension

Install the "Get cookies.txt LOCALLY" extension to export Kick.com cookies:

| Browser | Download |
|---------|----------|
| Chrome / Brave / Edge | [Chrome Web Store](https://chromewebstore.google.com/detail/get-cookiestxt-locally/cclelndahbckbenkjhflpdbgdldlbecc) |
| China Mirror | [crxsoso.com](https://www.crxsoso.com/webstore/detail/cclelndahbckbenkjhflpdbgdldlbecc) |

### Step 2: Log into Kick

Log into your Kick account (must be linked with Steam): https://kick.com

### Step 3: Export Cookie

1. Open https://kick.com
2. Click the extension icon in the browser toolbar
3. Click **「Export ALL cookies」** to export all cookies

### Step 4: Import Cookie

Two methods are supported:

**Method A (Recommended) — Web Panel Import:**

Open the Web control panel at `http://your-server:3200`, paste the copied cookie text into the input field, and click save. No manual file management needed.

**Method B — File Import:**

Place the exported `cookies.txt` into the Docker-mounted data directory:

```bash
# Copy to data directory
cp cookies.txt ./data/cookies.txt
```

The container will automatically load the file on startup.

> ⚠️ Cookies are stored locally only — no data is sent to external servers.

---

## Web Control Panel

Visit `http://your-server:3200` to open the panel:

- View farming status and real-time logs
- Manage priority streamer list
- Start/stop farmer manually
- View campaigns and reward progress
- Check for updates automatically

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Web service port | `3200` |
| `TZ` | Timezone | `UTC` |
| `HTTP_PROXY` | HTTP proxy | - |
| `HTTPS_PROXY` | HTTPS proxy | - |
| `KICK_DATA_DIR` | Data directory | `/app/data` |

---

## Supported Architectures

| Architecture | Description |
|--------------|-------------|
| `linux/amd64` | x86_64 (Intel/AMD) |
| `linux/arm64` | ARM64 (Apple M1/M2, Raspberry Pi, etc.) |

---

## Architecture

```
/app
├── src/
│   ├── farmer.py      # Core scheduling logic
│   ├── client.py      # Kick API client with TLS fingerprint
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

## Docker Images

```bash
# GitHub Container Registry (Recommended)
docker pull ghcr.io/ab-code520/kick-miner-pro:latest

# Docker Hub (Legacy)
docker pull hugoabu/kick-miner:1.0.1
```

---

## Changelog

### v1.0.3 (Latest)
- 🔧 Fix WebSocket progress not updating (livestream_id type fix)
- 🔧 Fix status display logic (show "未完成" correctly)
- ⚡ Optimize user_event interval (precise 60 seconds)
- ✨ Add TLS fingerprint (tls_client Chrome 120)
- ✨ Add version check feature
- ✨ Add GitHub Actions for multi-arch Docker build
- 🎨 Unified green theme (#00c853)
- 🎨 Improve Footer display (version + GitHub link)

### v1.0.2
- Team drops 3-tier priority sorting
- Auto-claim rewards
- Web control panel
- Multi-account Docker support

---

## License

MIT License
