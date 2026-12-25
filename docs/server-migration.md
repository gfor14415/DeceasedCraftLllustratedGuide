# 迁移到 Tokyo 内网机：保持公网可访问

> 目标：网站从 Zeabur 搬到 Tailscale 内网里的 Tokyo 机器，域名 `wzsj.gor.dpdns.org` 不变、公网可访问。
> 结论：**用 Cloudflare Tunnel（cloudflared）**，不是 Tailscale Funnel。

## 0. 为什么是 Cloudflare Tunnel

| 方案 | 能不能用自定义域名 | 说明 |
|---|---|---|
| **Cloudflare Tunnel** | ✅ 能 | 机器只发起**出站**长连接到 CF，不需要公网 IP、不开入站端口；浏览器 → CF 边缘 → 隧道 → `localhost:8787` |
| Tailscale Funnel | ❌ 不能 | Funnel 只对外提供 `*.ts.net` 主机名，**无法绑定 `wzsj.gor.dpdns.org`** |
| 端口映射 / 公网 IP | 能但要暴露 | 家庭/内网出口通常拿不到公网 IP，且要自己管 TLS |

选了 Tunnel 之后：TLS、DDoS、缓存仍然全部由 Cloudflare 负责，和现在完全一样；Tailscale 继续只用于 SSH / 运维。

```
浏览器
  ↓  HTTPS
Cloudflare 边缘（缓存 / DDoS / 规则 / R2 媒体）
  ↓  Cloudflare Tunnel（出站长连接，无需入站端口）
Tokyo 机器  cloudflared → 127.0.0.1:8787  →  Node(Hono) → R2
```

## 1. 机器准备

```bash
# Node 22.12+（package.json engines）
node -v

sudo useradd -r -m -d /opt/wzsj-atlas wzsj
sudo mkdir -p /opt/wzsj-atlas /var/lib/wzsj
sudo chown -R wzsj:wzsj /opt/wzsj-atlas /var/lib/wzsj

sudo -u wzsj git clone git@github.com:ffdkj/DeceasedCraftLllustratedGuide.git /opt/wzsj-atlas
cd /opt/wzsj-atlas
sudo -u wzsj npm ci
sudo -u wzsj npm run build          # 产物 dist/（约 28MB）
```

> 也可以直接用仓库里的 `Dockerfile`：`docker build -t wzsj . && docker run -p 127.0.0.1:8787:8787 --env-file .env -v /var/lib/wzsj:/data wzsj`

## 2. 数据搬迁（唯一不能忘的部分）

运行时状态只有两处：

| 位置 | 内容 | 现状 |
|---|---|---|
| `DATA_DIR`（`/var/lib/wzsj`） | `admin.db`（覆盖版本/换图/会话/审计/浏览统计）、`admin-state.json` | **已同步到 R2**（`public/admin/state.json`），启动时会自动回灌 |
| `COMMUNITY_DATA`（默认 `.data/community.json`） | 社区帖子 / 照片索引 / 已探索记录 | **只存本地磁盘**——见下方警告 |

⚠️ **发现一个既有隐患**：`community.json` 只写容器本地盘，Zeabur 上没有挂卷，所以**每次重新部署社区数据都会丢**。搬到新机器后务必把它放进持久目录：

```bash
# 在 Zeabur 上先把现有数据抓下来（若有）
#   容器内 cat /app/.data/community.json   → 复制到本地
# 新机器上放好
sudo mkdir -p /var/lib/wzsj
sudo cp community.json /var/lib/wzsj/community.json
```

并在环境变量里统一指向同一个目录：

```bash
DATA_DIR=/var/lib/wzsj
COMMUNITY_DATA=/var/lib/wzsj/community.json
```

## 3. 环境变量

新建 `/opt/wzsj-atlas/.env`（`chmod 600`，已在 .gitignore 里）：

```bash
NODE_ENV=production
PORT=8787

# 运行时数据
DATA_DIR=/var/lib/wzsj
COMMUNITY_DATA=/var/lib/wzsj/community.json

# 对象存储（Cloudflare R2）
S3_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
S3_BUCKET=wzsj-media
S3_ACCESS_KEY=<R2 Access Key ID>
S3_SECRET_KEY=<R2 Secret Access Key>
S3_REGION=auto

# 管理员
ADMIN_EMAIL=<你的邮箱>
ADMIN_PASSWORD=<强口令>
```

> 这几个值就是从 Zeabur 上现在生效的那套（`S3_*` + `ADMIN_*`），原样搬过去即可。

## 4. 建 Cloudflare Tunnel

### 4.1 在 Dashboard 建（推荐，5 分钟）

1. **Zero Trust → Networks → Tunnels → Create a tunnel** → 选 **Cloudflared**
2. 命名 `wzsj-tokyo` → 复制页面上给的安装命令（形如 `cloudflared service install eyJhIjoi...`）
3. 在 Tokyo 机器上执行那条命令（它会把 cloudflared 装成 systemd 服务并自动重连）
4. 回到页面 → **Public Hostname** 添加：
   - Subdomain: `wzsj`
   - Domain: `gor.dpdns.org`
   - Service: **`http://localhost:8787`**
5. 保存后 CF 会自动改 DNS：`wzsj.gor.dpdns.org` → `wzsj-tokyo.cfargotunnel.com`（**必须保持橙色云代理**）

### 4.2 或者用命令行（等价）

```bash
cloudflared tunnel login
cloudflared tunnel create wzsj-tokyo
cloudflared tunnel route dns wzsj-tokyo wzsj.gor.dpdns.org
# /etc/cloudflared/config.yml
```

```yaml
tunnel: wzsj-tokyo
credentials-file: /etc/cloudflared/<TUNNEL_ID>.json
ingress:
  - hostname: wzsj.gor.dpdns.org
    service: http://127.0.0.1:8787
  - service: http_status:404
```

```bash
sudo cloudflared service install
```

## 5. 常驻（systemd）

`/etc/systemd/system/wzsj-atlas.service`：

```ini
[Unit]
Description=wzsj-atlas
After=network-online.target

[Service]
Type=simple
User=wzsj
WorkingDirectory=/opt/wzsj-atlas
EnvironmentFile=/opt/wzsj-atlas/.env
ExecStart=/usr/bin/node dist/server/index.js
Restart=always
RestartSec=3
# 只监听本机，公网流量一律走隧道
Environment=HOST=127.0.0.1

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now wzsj-atlas
curl -s http://127.0.0.1:8787/api/health   # {"ok":true,...}
```

## 6. 灰度与切换

1. **先建一个临时子域**（例如 `staging.gor.dpdns.org`）指向同一个隧道，公网验证：首页、`/media/…`、上传、后台登录；
2. 验证通过后，把 `wzsj.gor.dpdns.org` 的公网主机名改到隧道（或直接删掉指向 Zeabur 的旧记录，让隧道主机的记录生效）；
3. **清 Cloudflare 缓存**（Dashboard → Caching → Purge Everything），否则边缘可能还在发旧主机的响应；
4. 观察 `cloudflared` 日志与 `wzsj-atlas` 日志各 10 分钟。

**回滚**：把 `wzsj.gor.dpdns.org` 的 DNS 记录改回 Zeabur 那个 target 即可，Zeabur 服务先别删。

## 7. 验证清单

```bash
# 机器上
curl -s http://127.0.0.1:8787/api/health
sudo systemctl status wzsj-atlas cloudflared --no-pager

# 公网
curl -sI https://wzsj.gor.dpdns.org/ | head -3
curl -s -o /dev/null -w '%{http_code}\n' https://wzsj.gor.dpdns.org/media/images/guides/bg_home.webp
curl -s -o /dev/null -w '%{http_code}\n' https://wzsj.gor.dpdns.org/api/health
curl -sI -H 'Range: bytes=0-1023' https://wzsj.gor.dpdns.org/media/audio/hope.m4a | grep -i content-range
```

浏览器侧再确认：首页、`#/loot`、`#/bestiary`、`#/gear/guns`、`#/world/monsters`、后台登录与换图。

## 7.5 Cloudflare 边缘加速（可选，但建议配）

整站在 Tokyo 之后，**CF 边缘缓存是性能的主要来源**。建议的 Cache Rules（Rules → Cache Rules，Free 10 条）：

| 优先级 | 匹配 | 设置 | 作用 |
|---|---|---|---|
| 1 | `http.request.uri.path matches "\\.(?:webp|png|jpg|m4a|woff2)$"` | Cache Everything + Edge TTL 1 年 | 图片/音频/字体完全由边缘出，几乎不回源 |
| 2 | `http.request.uri.path matches "^/(js|css|data)/"` | Cache Everything + Edge TTL 4 小时 | 脚本与数据（本站已有此效果，确认即可） |
| 3 | `http.request.uri.path eq "/" or http.request.uri.path eq "/index.html"` | Cache Everything + Edge TTL **60 秒** | 把每次导航回源省掉；后台换图的版本号最多延迟 1 分钟 |

> 第 3 条是新的收益点：现在 HTML 是 `no-cache`，**每次打开页面都要跨洋回源一次**（实测 TTFB 1.15–1.41 s）。给它 60 秒边缘 TTL，绝大多数导航就变成边缘直出。
> 代价：后台换图后最多 60 秒生效；需要立刻生效就 Purge URL。

另外两条与缓存无关但建议保留：

- **Brotli**：默认开启，`/js`、`/data` 这些靠它把 1.2 MB 压到 70 KB；
- **Rocket Loader 关掉**：它会给回归测试带来噪声。

## 8. 迁移后要补的运维动作

| 项 | 说明 |
|---|---|
| 备份 | `cron`: 每天 `tar czf /backup/wzsj-$(date +%F).tgz /var/lib/wzsj`，保留 7 天 |
| R2 版本 | 给 `wzsj-media` 开对象版本或生命周期，防误删 |
| 日志 | `journalctl -u wzsj-atlas -f`；有需要再上 CF Logpush |
| 隧道健康 | CF Zero Trust 面板会显示连接状态；掉线时边缘直接 502 |
| 静态缓存 | 见 7.5；发布后如需立刻生效，Purge 对应 URL |
| 社区数据 | 建议后续把 `community.json` 也写进 R2，彻底摆脱"换机即丢" |

## 9. 不需要做的事

- ❌ 不需要开 80/443 入站端口
- ❌ 不需要公网 IP 或 DDNS
- ❌ 不需要在 Tailscale 上开 Funnel
- ❌ 不需要动 R2 里的对象（`public/` 前缀保持不变，`S3_*` 环境变量原样迁移）
