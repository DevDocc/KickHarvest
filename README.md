<p align="center">
  <a href="./README_CN.md">中文</a> | <a href="./README.md">English</a>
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
# Direct deploy (overseas server)
docker run -d \
  --name kick-miner \
  --restart unless-stopped \
  -p 3200:8080 \
  -v /path/to/data:/app/data \
  -e TZ=Asia/Shanghai \
  hugoabu/kick-miner:1.0.1

# China mainland server — add proxy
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
      # Uncomment below for China mainland server
      # - HTTP_PROXY=http://your-proxy:7890
      # - HTTPS_PROXY=http://your-proxy:7890
```

### Multi-Account Deploy

```bash
# User 1
docker run -d --name user1 -p 3200:8080 -v ./data_user1:/app/data hugoabu/kick-miner:1.0.1

# User 2
docker run -d --name user2 -p 3201:8080 -v ./data_user2:/app/data hugoabu/kick-miner:1.0.1

# User 3
docker run -d --name user3 -p 3202:8080 -v ./data_user3:/app/data hugoabu/kick-miner:1.0.1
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

![Cookie Export](https://img.sunkme.com/i/2026/06/6a2645b115356.webp)

### Step 4: Import Cookie

Two methods are supported:

**Method A (Recommended) — Web Panel Import:**

Open the Web control panel at `http://your-server:3200`, paste the copied cookie text into the input field, and click save. No manual file management needed.

**Method B — File Import:**

Place the exported `cookies.txt` into the Docker-mounted data directory:

```bash
# Copy to data directory
cp cookies.txt ./data_user1/cookies.txt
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
