<p align="center">
  <a href="./README_CN.md">中文</a> | <a href="./README.md">English</a>
</p>

# kick-miner-pro

自动化的 Kick.com 掉宝（Drops）挂机工具，支持智能优先级调度、多账户管理和 Web 控制面板。

---

## 功能特性

- 🎯 **智能优先级调度** — Team 掉宝优先，按截止时间和观看时长自动排序
- 🔄 **自动领取奖励** — 检测到奖励完成后自动 Claim
- 🖥️ **Web 控制面板** — 可视化管理优先级列表、查看实时日志
- 🐳 **Docker 一键部署** — 支持 x86/ARM 架构
- 🍪 **浏览器 Cookie 导入** — 直接使用浏览器登录态
- 📊 **多账户支持** — 同一镜像运行多个实例，互不干扰
- 🔒 **TLS 指纹伪装** — 绕过 Cloudflare 机器人检测
- 📦 **版本检测** — 自动检查 GitHub 更新

---

## 优先级逻辑

```
1. 用户手动设置的优先主播
2. Team 掉宝（按以下规则排序）：
   ├─ 即将到期（截止时间最短）→ 最高优先级
   ├─ 观看时间最短（required_units 最小）→ 中优先级
   └─ 普通 Team 掉宝 → 最低优先级
3. General 掉宝（自动跟进）
4. 随机主播兜底
```

---

## 快速开始

### Docker 部署（推荐）

```bash
# 拉取最新镜像
docker pull ghcr.io/ab-code520/kick-miner-pro:latest

# 运行容器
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
      # 国内服务器取消注释下面两行
      # - HTTP_PROXY=http://your-proxy:7890
      # - HTTPS_PROXY=http://your-proxy:7890
```

### 多账户部署

```bash
# 用户 1
docker run -d --name user1 -p 3200:3200 -v ./data_user1:/app/data ghcr.io/ab-code520/kick-miner-pro:latest

# 用户 2
docker run -d --name user2 -p 3201:3200 -v ./data_user2:/app/data ghcr.io/ab-code520/kick-miner-pro:latest

# 用户 3
docker run -d --name user3 -p 3202:3200 -v ./data_user3:/app/data ghcr.io/ab-code520/kick-miner-pro:latest
```

---

## Cookie 配置

### 第一步：安装浏览器扩展

安装 "Get cookies.txt LOCALLY" 扩展来导出 Kick.com 的 cookies：

| 浏览器 | 下载地址 |
|--------|----------|
| Chrome / Brave / Edge | [Chrome 应用商店](https://chromewebstore.google.com/detail/get-cookiestxt-locally/cclelndahbckbenkjhflpdbgdldlbecc) |
| 国内镜像 | [crxsoso.com](https://www.crxsoso.com/webstore/detail/cclelndahbckbenkjhflpdbgdldlbecc) |

### 第二步：登录 Kick

登录你的 Kick 账号（需要关联 Steam）：https://kick.com

### 第三步：导出 Cookie

1. 打开 https://kick.com
2. 点击浏览器工具栏中的扩展图标
3. 点击 **「Export ALL cookies」** 导出所有 cookies

### 第四步：导入 Cookie

支持两种方式：

**方式 A（推荐）— Web 面板导入：**

打开 Web 控制面板 `http://你的服务器:3200`，将复制的 cookie 文本粘贴到输入框，点击保存即可。无需手动管理文件。

**方式 B — 文件导入：**

将导出的 `cookies.txt` 放入 Docker 挂载的数据目录：

```bash
# 复制到数据目录
cp cookies.txt ./data/cookies.txt
```

容器启动时会自动加载该文件。

> ⚠️ Cookies 仅存储在本地，不会发送到外部服务器。

---

## Web 控制面板

访问 `http://你的服务器:3200` 打开面板：

- 查看挂机状态和实时日志
- 管理优先主播列表
- 手动启动/停止挂机
- 查看活动和奖励进度
- 自动检查更新

---

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `PORT` | Web 服务端口 | `3200` |
| `TZ` | 时区 | `UTC` |
| `HTTP_PROXY` | HTTP 代理 | - |
| `HTTPS_PROXY` | HTTPS 代理 | - |
| `KICK_DATA_DIR` | 数据目录 | `/app/data` |

---

## 支持架构

| 架构 | 说明 |
|------|------|
| `linux/amd64` | x86_64 (Intel/AMD) |
| `linux/arm64` | ARM64 (Apple M1/M2, 树莓派等) |

---

## 项目结构

```
/app
├── src/
│   ├── farmer.py      # 核心调度逻辑
│   ├── client.py      # Kick API 客户端（带 TLS 指纹）
│   ├── state.py       # 应用状态管理
│   ├── cookies.py     # Cookie 加载和解析
│   ├── config.py      # 配置和路径定义
│   └── web/
│       └── app.py     # Flask Web 服务
├── webui/
│   ├── templates/
│   │   └── index.html # Web 面板页面
│   └── static/
│       ├── app.js     # 前端逻辑
│       └── styles.css # 样式
├── Dockerfile
└── requirements.txt
```

---

## Docker 镜像

```bash
# GitHub Container Registry（推荐）
docker pull ghcr.io/ab-code520/kick-miner-pro:latest

# Docker Hub（旧版）
docker pull hugoabu/kick-miner:1.0.1
```

---

## 更新日志

### v1.0.3（最新）
- 🔧 修复 WebSocket 进度不更新的问题（livestream_id 类型修复）
- 🔧 修复状态显示逻辑（正确显示"未完成"）
- ⚡ 优化 user_event 发送间隔（精确 60 秒）
- ✨ 添加 TLS 指纹伪装（tls_client Chrome 120）
- ✨ 添加版本检测功能
- ✨ 添加 GitHub Actions 自动构建多架构 Docker 镜像
- 🎨 统一绿色主题 (#00c853)
- 🎨 优化 Footer 显示（版本号 + GitHub 链接）

### v1.0.2
- Team 掉宝三级优先级排序
- 自动领取奖励
- Web 控制面板
- 多账户 Docker 支持

---

## 许可证

MIT License
