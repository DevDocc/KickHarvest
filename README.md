<p align="center">
  <a href="./README.md">中文</a> | <a href="./README_EN.md">English</a>
</p>

# Kick Miner Pro

自动化的 Kick.com 掉宝（Drops）挂机工具，支持智能优先级调度、多账户管理和 Web 控制面板。

---

## 功能特性

- 🎯 **智能优先级调度** — Team 掉宝优先，按截止时间和观看时长自动排序
- 🔄 **自动领取奖励** — 检测到奖励完成后自动 Claim
- 🖥️ **Web 控制面板** — 可视化管理优先级列表、查看实时日志
- 🐳 **Docker 一键部署** — 支持 x86/ARM 架构
- 🍪 **浏览器 Cookie 导入** — 直接使用浏览器登录态
- 📊 **多账户支持** — 同一镜像运行多个实例，互不干扰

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

### Docker 部署

```bash
# 直接部署（海外服务器）
docker run -d \
  --name kick-miner \
  --restart unless-stopped \
  -p 3200:8080 \
  -v /path/to/data:/app/data \
  -e TZ=Asia/Shanghai \
  hugoabu/kick-miner:1.0.1

# 国内服务器需要加代理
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
      # 国内服务器取消下面两行注释
      # - HTTP_PROXY=http://your-proxy:7890
      # - HTTPS_PROXY=http://your-proxy:7890
```

### 多账户部署

```bash
# 用户 1
docker run -d --name user1 -p 3200:8080 -v ./data_user1:/app/data hugoabu/kick-miner:1.0.1

# 用户 2
docker run -d --name user2 -p 3201:8080 -v ./data_user2:/app/data hugoabu/kick-miner:1.0.1

# 用户 3
docker run -d --name user3 -p 3202:8080 -v ./data_user3:/app/data hugoabu/kick-miner:1.0.1
```

---

## Cookie 配置

### 第一步：安装浏览器插件

安装 "Get cookies.txt LOCALLY" 插件，用于导出 Kick.com 的 Cookie：

| 浏览器 | 下载地址 |
|--------|---------|
| Chrome / Brave / Edge | [Chrome Web Store](https://chromewebstore.google.com/detail/get-cookiestxt-locally/cclelndahbckbenkjhflpdbgdldlbecc) |
| 国内镜像 | [crxsoso.com](https://www.crxsoso.com/webstore/detail/cclelndahbckbenkjhflpdbgdldlbecc) |

### 第二步：登录 Kick 账号

在浏览器中登录已绑定 Steam 的 Kick 账号：https://kick.com

### 第三步：导出 Cookie

1. 打开 https://kick.com
2. 点击浏览器工具栏中的插件图标
3. 点击 **「Export ALL cookies」** 导出全部 Cookie

![Cookie 导出示意图](https://img.sunkme.com/i/2026/06/6a2645b115356.webp)

### 第四步：导入 Cookie

支持两种导入方式：

**方式 A（推荐）— Web 面板导入：**

打开 Web 控制面板 `http://your-server:3200`，将复制的 Cookie 文本粘贴到输入框，点击保存即可。无需手动管理文件。

**方式 B — 文件导入：**

将导出的 `cookies.txt` 放入 Docker 挂载的数据目录中：

```bash
# 复制到数据目录
cp cookies.txt ./data_user1/cookies.txt
```

容器启动时会自动加载该文件。

> ⚠️ Cookie 仅保存在本地，不会上传到任何外部服务器。

---

## Web 控制面板

访问 `http://your-server:3200` 打开控制面板：

- 查看当前挂机状态和实时日志
- 管理优先级主播列表
- 手动启停 Farmer
- 查看 Campaign 列表和奖励进度

---

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `PORT` | Web 服务端口 | `8080` |
| `TZ` | 时区 | `UTC` |
| `HTTP_PROXY` | HTTP 代理 | - |
| `HTTPS_PROXY` | HTTPS 代理 | - |
| `KICK_CLIENT_TOKEN` | Kick WebSocket Token | 内置默认值 |

---

## 架构说明

```
/app
├── src/
│   ├── farmer.py      # 核心调度逻辑
│   ├── client.py      # Kick API 客户端
│   ├── state.py       # 应用状态管理
│   ├── cookies.py     # Cookie 加载与解析
│   ├── config.py      # 配置与路径定义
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

## Docker Hub

```bash
docker pull hugoabu/kick-miner:1.0.1
```

---

## License

MIT License
