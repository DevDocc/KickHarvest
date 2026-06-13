<p align="center">
  <a href="./README.md">English</a> | <a href="./README_CN.md">中文</a>
</p>

<p align="center">
  <h1 align="center">kick-miner-pro</h1>
  <p align="center">Automated Kick.com Drops farming tool with TLS fingerprint bypass</p>
</p>

<p align="center">
  <a href="https://github.com/Ab-code520/kick-miner-pro/releases"><img src="https://img.shields.io/github/v/release/Ab-code520/kick-miner-pro" alt="Release"></a>
  <a href="https://github.com/Ab-code520/kick-miner-pro/actions"><img src="https://img.shields.io/github/actions/workflow/status/Ab-code520/kick-miner-pro/docker.yml" alt="Build"></a>
  <a href="https://github.com/Ab-code520/kick-miner-pro/blob/main/LICENSE"><img src="https://img.shields.io/github/license/Ab-code520/kick-miner-pro" alt="License"></a>
  <a href="https://github.com/Ab-code520/kick-miner-pro"><img src="https://img.shields.io/github/stars/Ab-code520/kick-miner-pro?style=social" alt="Stars"></a>
</p>

---

## Features

- 🎯 **Smart Priority** — Team drops first, sorted by deadline and watch time
- 🔄 **Auto-Claim** — Automatically claims completed rewards
- 🔒 **TLS Fingerprint** — Bypass Cloudflare with Chrome TLS fingerprint
- 🖥️ **Web UI** — Control panel with real-time logs
- 🐳 **Docker Ready** — One-click deploy, supports x86/ARM
- 📊 **Multi-Account** — Run multiple instances on different ports
- 📦 **Auto Update** — Version check with GitHub integration

---

## Quick Start

### 1. Export Cookies

Install [Get cookies.txt LOCALLY](https://chromewebstore.google.com/detail/get-cookiestxt-locally/cclelndahbckbenkjhflpdbgdldlbecc) extension, then:

1. Login to [Kick.com](https://kick.com)
2. Click extension icon → **Export ALL cookies**
3. Save the `cookies.txt` file

### 2. Run with Docker

```bash
docker run -d \
  --name kick-miner \
  --restart unless-stopped \
  -p 3200:3200 \
  -v ./data:/app/data \
  ghcr.io/ab-code520/kick-miner-pro:latest
```

### 3. Import Cookies

Open `http://your-server:3200` and paste your cookies, or:

```bash
cp cookies.txt ./data/cookies.txt
```

---

## Docker Compose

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
```

---

## Multi-Account

```bash
# User 1 - Port 3200
docker run -d --name user1 -p 3200:3200 -v ./data1:/app/data ghcr.io/ab-code520/kick-miner-pro:latest

# User 2 - Port 3201
docker run -d --name user2 -p 3201:3200 -v ./data2:/app/data ghcr.io/ab-code520/kick-miner-pro:latest

# User 3 - Port 3202
docker run -d --name user3 -p 3202:3200 -v ./data3:/app/data ghcr.io/ab-code520/kick-miner-pro:latest
```

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Web UI port | `3200` |
| `KICK_DATA_DIR` | Data directory | `/app/data` |
| `TZ` | Timezone | `UTC` |
| `HTTP_PROXY` | HTTP proxy (for China) | - |
| `HTTPS_PROXY` | HTTPS proxy (for China) | - |

---

## How It Works

```
1. Load cookies → Authenticate with Kick.com
2. Fetch campaigns → Get available drops
3. Smart sort → Priority by deadline & watch time
4. Connect WebSocket → Watch stream with TLS fingerprint
5. Send user_event → Report progress every 60s
6. Auto-claim → Claim rewards when complete
7. Switch → Move to next drop
```

---

## Project Structure

```
kick-miner-pro/
├── src/
│   ├── client.py      # Kick API + TLS fingerprint
│   ├── farmer.py      # Scheduling logic
│   ├── state.py       # State management
│   ├── cookies.py     # Cookie parser
│   └── web/app.py     # Flask API
├── webui/
│   ├── templates/     # HTML
│   └── static/        # JS/CSS
├── Dockerfile
└── requirements.txt
```

---

## Supported Platforms

| Architecture | Image |
|--------------|-------|
| x86_64 (Intel/AMD) | `ghcr.io/ab-code520/kick-miner-pro:latest` |
| ARM64 (M1/M2/RPi) | `ghcr.io/ab-code520/kick-miner-pro:latest` |

---

## Changelog

### v1.0.3
- ✨ TLS fingerprint bypass (Chrome 120)
- ✨ Version auto-check
- ✨ Multi-arch Docker build (amd64 + arm64)
- 🔧 Fix progress not updating
- 🔧 Fix status display
- ⚡ Optimize user_event timing (60s)

### v1.0.1
- ✨ Initial release
- ✨ Smart priority scheduling
- ✨ Auto-claim rewards
- ✨ Web control panel
- ✨ Multi-account support

---

## License

[MIT License](LICENSE)

---

## Credits

- [KickAutoDrops](https://github.com/PBA4EVSKY/kickautodrops) — Original Go implementation
- [tls-client](https://github.com/FlorianREGAZ/Python-Tls-Client) — TLS fingerprint library
