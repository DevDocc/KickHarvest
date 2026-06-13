<p align="center">
  <a href="./README.md">English</a> | <a href="./README_CN.md">中文</a>
</p>

<p align="center">
  <h1 align="center">kick-miner-pro</h1>
  <p align="center">Kick.com 掉宝自动挂机工具，支持 TLS 指纹绕过</p>
</p>

<p align="center">
  <a href="https://github.com/Ab-code520/kick-miner-pro/releases"><img src="https://img.shields.io/github/v/release/Ab-code520/kick-miner-pro" alt="Release"></a>
  <a href="https://github.com/Ab-code520/kick-miner-pro/actions"><img src="https://img.shields.io/github/actions/workflow/status/Ab-code520/kick-miner-pro/docker.yml" alt="Build"></a>
  <a href="https://github.com/Ab-code520/kick-miner-pro/blob/main/LICENSE"><img src="https://img.shields.io/github/license/Ab-code520/kick-miner-pro" alt="License"></a>
  <a href="https://github.com/Ab-code520/kick-miner-pro"><img src="https://img.shields.io/github/stars/Ab-code520/kick-miner-pro?style=social" alt="Stars"></a>
</p>

---

## 功能特性

- 🎯 **智能优先级** — Team 掉宝优先，按截止时间和观看时长排序
- 🔄 **自动领取** — 检测到奖励完成后自动 Claim
- 🔒 **TLS 指纹** — 模拟 Chrome 浏览器指纹，绕过 Cloudflare 检测
- 🖥️ **Web 面板** — 可视化控制，实时日志
- 🐳 **Docker 部署** — 一键部署，支持 x86/ARM 架构
- 📊 **多账户** — 同一镜像运行多个实例，不同端口
- 📦 **版本检测** — 自动检查 GitHub 更新

---

## 快速开始

### 1. 导出 Cookies

安装 [Get cookies.txt LOCALLY](https://chromewebstore.google.com/detail/get-cookiestxt-locally/cclelndahbckbenkjhflpdbgdldlbecc) 扩展，然后：

1. 登录 [Kick.com](https://kick.com)
2. 点击扩展图标 → **Export ALL cookies**
3. 保存 `cookies.txt` 文件

### 2. Docker 运行

```bash
docker run -d \
  --name kick-miner \
  --restart unless-stopped \
  -p 3200:3200 \
  -v ./data:/app/data \
  ghcr.io/ab-code520/kick-miner-pro:latest
```

### 3. 导入 Cookies

打开 `http://你的服务器:3200` 粘贴 cookies，或者：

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

## 多账户部署

```bash
# 用户 1 - 端口 3200
docker run -d --name user1 -p 3200:3200 -v ./data1:/app/data ghcr.io/ab-code520/kick-miner-pro:latest

# 用户 2 - 端口 3201
docker run -d --name user2 -p 3201:3200 -v ./data2:/app/data ghcr.io/ab-code520/kick-miner-pro:latest

# 用户 3 - 端口 3202
docker run -d --name user3 -p 3202:3200 -v ./data3:/app/data ghcr.io/ab-code520/kick-miner-pro:latest
```

---

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `PORT` | Web 端口 | `3200` |
| `KICK_DATA_DIR` | 数据目录 | `/app/data` |
| `TZ` | 时区 | `UTC` |
| `HTTP_PROXY` | HTTP 代理（国内服务器） | - |
| `HTTPS_PROXY` | HTTPS 代理（国内服务器） | - |

---

## 工作原理

```
1. 加载 cookies → 认证 Kick.com
2. 获取活动 → 获取可用掉宝
3. 智能排序 → 按截止时间和观看时长排序
4. 连接 WebSocket → 使用 TLS 指纹观看直播
5. 发送 user_event → 每 60 秒上报进度
6. 自动领取 → 完成后自动 Claim
7. 切换 → 继续下一个掉宝
```

---

## 项目结构

```
kick-miner-pro/
├── src/
│   ├── client.py      # Kick API + TLS 指纹
│   ├── farmer.py      # 调度逻辑
│   ├── state.py       # 状态管理
│   ├── cookies.py     # Cookie 解析
│   └── web/app.py     # Flask API
├── webui/
│   ├── templates/     # HTML
│   └── static/        # JS/CSS
├── Dockerfile
└── requirements.txt
```

---

## 支持平台

| 架构 | 镜像 |
|------|------|
| x86_64 (Intel/AMD) | `ghcr.io/ab-code520/kick-miner-pro:latest` |
| ARM64 (M1/M2/树莓派) | `ghcr.io/ab-code520/kick-miner-pro:latest` |

---

## 更新日志

### v1.0.3
- ✨ TLS 指纹绕过 (Chrome 120)
- ✨ 版本自动检测
- ✨ 多架构 Docker 构建 (amd64 + arm64)
- 🔧 修复进度不更新问题
- 🔧 修复状态显示
- ⚡ 优化 user_event 间隔 (60秒)

### v1.0.1
- ✨ 首次发布
- ✨ 智能优先级调度
- ✨ 自动领取奖励
- ✨ Web 控制面板
- ✨ 多账户支持

---

## 许可证

[MIT License](LICENSE)

---

## 致谢

- [KickAutoDrops](https://github.com/PBA4EVSKY/kickautodrops) — 原始 Go 实现
- [tls-client](https://github.com/FlorianREGAZ/Python-Tls-Client) — TLS 指纹库
