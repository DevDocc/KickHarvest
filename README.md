# Kick Miner Pro

自动化的 Kick.com 掉宝（Drops）挂机工具，支持智能优先级调度、多账户管理和 Web 控制面板。

An automated Kick.com Drops farming tool with smart priority scheduling, multi-account management, and a Web control panel.

---

## 功能特性 / Features

- 🎯 **智能优先级调度** — Team 掉宝优先，按截止时间和观看时长自动排序
- 🔄 **自动领取奖励** — 检测到奖励完成后自动 Claim
- 🖥️ **Web 控制面板** — 可视化管理优先级列表、查看实时日志
- 🐳 **Docker 一键部署** — 支持 x86/ARM 架构
- 🍪 **浏览器 Cookie 导入** — 直接使用浏览器登录态
- 📊 **多账户支持** — 同一镜像运行多个实例，互不干扰

- 🎯 **Smart Priority Scheduling** — Team drops first, auto-sorted by deadline and watch duration
- 🔄 **Auto-Claim Rewards** — Automatically claims completed rewards
- 🖥️ **Web Control Panel** — Visual priority management and real-time logs
- 🐳 **One-Click Docker Deploy** — Supports x86/ARM architectures
- 🍪 **Browser Cookie Import** — Use your browser login session directly
- 📊 **Multi-Account Support** — Run multiple instances with the same image

---

## 优先级逻辑 / Priority Logic

```
1. 用户手动设置的优先主播 / User-configured priority streamers
2. Team 掉宝（按以下规则排序）/ Team drops (sorted by):
   ├─ 即将到期（截止时间最短）→ 最高 / Ending soonest → Highest
   ├─ 观看时间最短（required_units 最小）→ 中 / Shortest watch time → Medium
   └─ 普通 Team 掉宝 → 最低 / Normal team drops → Lowest
3. General 掉宝（自动跟进）/ General drops (auto follow)
4. 随机主播兜底 / Random streamer fallback
```

---

## 快速开始 / Quick Start

### Docker 部署 / Docker Deploy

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

### 多账户部署 / Multi-Account Deploy

```bash
# 账户 1 / Account 1
docker run -d --name kick_abu -p 3200:8080 -v ./data_abu:/app/data hugoabu/kick-miner:1.0.1

# 账户 2 / Account 2
docker run -d --name kick_kevin -p 3201:8080 -v ./data_kevin:/app/data hugoabu/kick-miner:1.0.1

# 账户 3 / Account 3
docker run -d --name kick_lang -p 3202:8080 -v ./data_lang:/app/data hugoabu/kick-miner:1.0.1
```

---

## Cookie 配置 / Cookie Setup

将浏览器中 Kick.com 的 Cookie 导出为 `cookies.txt` 放入数据目录，或通过 Web 面板上传。

Export your Kick.com browser cookie as `cookies.txt` into the data directory, or upload via the Web panel.

支持的格式 / Supported formats:
- Netscape 格式（`cookies.txt`）/ Netscape format
- JSON 格式（`session_token` 字段）/ JSON format (`session_token` field)

---

## Web 控制面板 / Web Control Panel

访问 `http://your-server:3200` 打开控制面板 / Visit `http://your-server:3200` to open the panel:

- 查看当前挂机状态和实时日志 / View farming status and real-time logs
- 管理优先级主播列表 / Manage priority streamer list
- 手动启停 Farmer / Start/stop farmer manually
- 查看 Campaign 列表和奖励进度 / View campaigns and reward progress

---

## 环境变量 / Environment Variables

| 变量 / Variable | 说明 / Description | 默认值 / Default |
|------|------|--------|
| `PORT` | Web 服务端口 / Web service port | `8080` |
| `TZ` | 时区 / Timezone | `UTC` |
| `HTTP_PROXY` | HTTP 代理 / HTTP proxy | - |
| `HTTPS_PROXY` | HTTPS 代理 / HTTPS proxy | - |
| `KICK_CLIENT_TOKEN` | Kick WebSocket Token | 内置默认值 / Built-in default |

---

## 架构说明 / Architecture

```
/app
├── src/
│   ├── farmer.py      # 核心调度逻辑 / Core scheduling logic
│   ├── client.py      # Kick API 客户端 / Kick API client
│   ├── state.py       # 应用状态管理 / Application state management
│   ├── cookies.py     # Cookie 加载与解析 / Cookie loader and parser
│   ├── config.py      # 配置与路径定义 / Config and path definitions
│   └── web/
│       └── app.py     # Flask Web 服务 / Flask web service
├── webui/
│   ├── templates/
│   │   └── index.html # Web 面板页面 / Web panel page
│   └── static/
│       ├── app.js     # 前端逻辑 / Frontend logic
│       └── styles.css # 样式 / Styles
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
