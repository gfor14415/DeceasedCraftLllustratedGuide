# 架构评估：亡者世界图鉴线上形态（2026-11）

> 评估对象：`wzsj.gor.dpdns.org`（Zeabur 服务 `6ad8ea61…`，跟随 `main` 自动部署）
> 方法：线上实测（HTTP 头 / 体积 / 路由探测）+ 与 `origin/main` 逐字节比对 + 全量资源引用静态分析
> 约束：**前端页面表现不变**——所有建议都不改变用户看到的界面。

## 0. TL;DR

> 本轮的落地结果见文末「7. 已实施」；下面 1–6 节是评估时的原始数据。

| 结论 | 数据 |
|---|---|
| 线上形态 | Node(Hono) 服务 + `public/guide` 静态快照（不是 Vite atlas 构建） |
| 首屏传输 | **353 KB**（br）/ 原始 **3.5 MB** JS，16 个阻塞 `<script>` |
| 真 bug | **6 个 404 资源**：`js/pinyin-pro.js`、`js/ambient.js` + 4 个 `.webp` 图标 |
| 构建产物 | 实测 **67 MB**，其中只有 32 MB 被服务（`public/guide` 被复制了两遍） |
| 死资产 | guide/images 中 **593 个文件 / 2.81 MB** 无任何引用（车图 546 张） |
| R2 | 已就绪（1003 对象 + 域名 + 缓存规则），**当前零引用** |

## 1. 现状实测

### 1.1 请求走向

```
浏览器 → Cloudflare 边缘（缓存 / DDoS / 规则）
       → Zeabur 容器（Node 22 + Hono，跟随 main）
          ├─ /            → public/guide/index.html      no-cache
          ├─ /images/*    → public/guide/images/**       immutable 1 年
          ├─ /js /css /data → public/guide/{js,css,data}  CF 改写为 max-age=14400
          ├─ /api/*       → community.ts / db.ts / admin-auth.ts（SQLite + 覆盖层）
          └─ /media/*     → media.ts → RustFS（LRU + singleflight + 5s 超时）
```

依据：`/index.html`、`/js/app.js`、`/data/guides.js`、`/css/app.css` 与 `origin/main:public/guide/**` **sha256 完全一致**；`/assets/index-*.js` 为 404（无 Vite 产物）。

### 1.2 首屏成本（线上 brotli 实测）

| 资源 | 原始 | 传输 |
|---|---:|---:|
| `/data/loot.js` | 1245 KB | 70.7 KB |
| `/data/guides.js` | 1035 KB | 88.5 KB |
| `/js/app.js` | 311 KB | 64.2 KB |
| `/data/gunsmith.js` | 264 KB | 21.9 KB |
| `/data/monsters-difficulty.js` | 261 KB | 15.0 KB |
| 其余 10 个脚本 | ≈ 260 KB | ≈ 49 KB |
| **合计** | **≈ 3.5 MB** | **≈ 323 KB** |
| `/css/app.css` | 176 KB | 30 KB |

压缩已经做到位（`precompressed: true` + brotli），瓶颈不在带宽，在**原始 3.5 MB 的解析**与**串行加载**。

### 1.3 缓存策略

| 路径 | Cache-Control | 边缘 |
|---|---|---|
| `/`、`/index.html` | `no-cache` | DYNAMIC ✅ 正确 |
| `/images` `/textures` `/icons` `/audio` | `public, max-age=31536000, immutable` | HIT ✅ |
| `/js` `/css` `/data` | `max-age=14400`（CF 规则改写，origin 本来是 no-cache） | EXPIRED→HIT |

`/js`、`/data` 没有内容指纹，只有 4 小时 TTL：发布后最长 4 小时才全量生效，回滚同理。

## 2. 问题清单

### P0 · 正确性（线上就是坏的）

| 资源 | 状态 | 影响 |
|---|---|---|
| `./js/pinyin-pro.js` | 404（**仓库里根本没有这个文件**） | 拼音搜索静默失效 |
| `./js/ambient.js` | 404（同上） | 环境音功能静默失效 |
| `./icons/apple-touch-icon.webp` | 404（仓库只有 `.png`） | iOS 添加到主屏无图标 |
| `./icons/icon-192.webp` | 404（同上） | PWA 安装图标缺失 |
| `./icons/icon-512.webp`、`./icons/icon-maskable-512.webp`（manifest 引用） | 404（仓库只有 `.png`） | PWA 不满足可安装条件 |

> 根因：`index.html` 与 `manifest.webmanifest` 被改成引用 `.webp`（提交「品牌图标改用 WebP」），但文件没有跟着改名/补入；两个 JS 来自社区分支，未入库。
> 注：4 个 `.png` 原件都在（`public/guide/icons/*.png`，线上 200），所以**最小修法是把 4 处引用改回 `.png`**，不必新增文件。

### P1 · 镜像与仓库冗余

| 项 | 体积 | 说明 |
|---|---:|---|
| 顶层 `public/*`（非 guide） | **9.4 MB / 864 文件** | `staticRoot` 优先 `public/guide`，这棵树**从不被服务**；其中 616 个与 guide 同路径，抽样 400 个里 390 个字节完全相同 |
| guide/images 无引用文件 | **2.81 MB / 593 个** | 车图 546 张（如 `belroftmotors_harpy_olive.webp` 全站 0 次出现），其余为 guides/monsters/containers 等零散遗留 |

构建产物 43 MB → 实际服务 31 MB，**约 12 MB 是纯载荷**。

### P2 · 性能

1. **16 个阻塞脚本**串行解析 3.5 MB；`loot.js`(1.2 MB) + `guides.js`(1.0 MB) 在任何页面都要先加载完，即使首屏只用其中一小部分。
2. 90 多张图之外，`images/vehicles` 638 个文件里有 546 个从不加载——不影响运行，只压镜像。
3. 无内容指纹 → 无法用 `immutable`，只能 4 小时 TTL。

### P3 · 架构

1. 图片 10.4 MB 随镜像走，每次部署都要重建/上传；R2 侧已备好但未被引用。
2. `/media` 代理只为后台换图服务（全站仅 `js/admin.js` 引用 2 处），却背着 LRU/singleflight/超时一整套逻辑。

## 3. 优化方案

### A. 零风险（改完界面完全一致，可立即做）

| # | 动作 | 收益 | 风险 |
|---|---|---|---|
| A1 | 用 sharp 把 `apple-touch-icon.png` / `icon-192.png` / `icon-512.png` 生成 `.webp` 并落到 `public/guide/icons/` | 消除 3–5 个 404，PWA 恢复可安装 | 无（新增文件） |
| A2 | 删除 593 个无引用图片 | 镜像 −2.81 MB，仓库更干净 | 低（已在全站文本中确认 0 引用） |
| A3 | 构建时不复制顶层 `public/*` 到产物（只保留 `public/guide/**`） | 镜像 **−9.4 MB**，部署更快 | 低（需同步改脚本读取路径） |
| A4 | 删除 `wzsj-20261021/`、清理 `_cleanup-20261021/` 里的遗留引用 | 仓库整洁 | 无 |

> A1 顺带验证一条原则：`.webp` 图标在不支持的旧浏览器会失败，`<link rel="apple-touch-icon">` 对格式敏感——建议**同时保留 `.png` 并改回引用 `.png`**（比转 webp 更稳），或用 `<link>` 双写。

### B. 低风险（需实测确认）

| # | 动作 | 收益 | 风险 |
|---|---|---|---|
| B1 | 静态资源加构建指纹（`app.js?v=<hash>` 写进 index.html），`/js` `/data` 改 `immutable` | 边缘命中率↑，发布即生效，可回滚 | 中（要改生成脚本；`?v` 已在图片上用过，模式一致） |
| B2 | `loot.js` / `guides.js` 拆成「首屏必需 + 按路由懒加载」 | 首屏原始 JS 可望从 3.5 MB 降到 ~1 MB | 中高（app.js 全局变量改造，需逐页回归） |
| B3 | 图片迁 R2（`https://media.gor.dpdns.org/images/...`） | 镜像 −10.4 MB；容器不再扛图片请求 | 中（跨域、首屏多一次 DNS/TLS；需回归 638 张图） |

### C. 结构性

- 拆分 311 KB 的单体 `app.js`（模块化 + 按路由加载）。
- 数据层改为「编译期生成 + 按需 fetch」而不是 16 个同步 `<script>`。
- 后台换图链路从 RustFS 收拢到 R2，删掉 `/media` 代理与整条 LRU 逻辑。

## 4. 建议执行顺序

1. **A1 + A4**（今天，纯收益）
2. **A2 + A3**（本周，镜像 −12 MB）
3. **B1**（发布体验：改完即生效）
4. 视流量再决定 **B3**（迁 R2）与 **B2**（数据懒加载）

## 5. 怎么验证「界面没变」

1. 改动前后各抓一次首页与 5 个代表性路由（`#/loot`、`#/bestiary`、`#/gear/guns`、`#/world/monsters`、`#/me`）的 `document.body.innerText` 与关键节点数量；
2. 对比 `Network` 里 200/404 列表（404 只应减少，不应新增）；
3. `git diff --stat` 确认只动了预期文件。

## 6. 附：本次评估用到的实测命令

```bash
# 线上与仓库逐字节比对
curl -s https://wzsj.gor.dpdns.org/js/app.js | sha256sum
git show origin/main:public/guide/js/app.js | sha256sum

# 缓存与压缩
curl -sI -H 'Accept-Encoding: br, gzip' https://wzsj.gor.dpdns.org/js/app.js

# 路由探测
curl -s https://wzsj.gor.dpdns.org/api/health
```


## 7. 已实施（分支 `arch/optimize`）

| 项 | 动作 | 结果 |
|---|---|---|
| A1 | 4 个 `.webp` 图标引用改回 `.png`；删掉两个不存在的 `<script>`（`pinyin-pro.js`、`ambient.js`）；`sw.js`、`music.js` 里的图标同步修正 | 线上 404 从 6 个 → 0 |
| A3 | `vite.config.ts` 关掉 `publicDir`（不再重复复制 `public/`）；`copy-guide-root` 改为落到 `dist/client/guide` | 构建产物 **67 MB → 28 MB**，布局与线上完全一致（`/sw.js` 仍是 guide 那份） |
| A2 | 新增 `scripts/prune-unused-guide-images.ts`，按「无引用 + 文件名零出现 + 动态目录豁免」三重条件删除 | 删除 **696 个 / 2.94 MB**，图片树 1591 → 895 个 |
| B1 | 内容指纹（`scripts/fingerprint.ts` 已存在） | **暂不接入**：guide 客户端不认 `WZ_ASSET_MAP`，接入会打断 `images/ammo/tacz/` 这类运行时拼接路径 |
| B2/C | 数据懒加载、拆分 `app.js` | **未做**：属前端行为改造，需逐页回归，单独排期 |

验证：`npm run check` 通过；本地起服务后 `/`、`/sw.js`、`/js/app.js`、`/data/*`、`/images/*`、`/icons/*` 全 200，`/assets/`、`/media-manifest.json` 仍为 404（与线上一致）；`dist/client/guide/index.html` 与线上 diff 只包含上面 A1 的两处改动。

已知的既有问题（**非本轮引入**）：`check:assets` 报 105 条 `-thumb.webp` 缺失，因为这些缩略图只存在于**不被服务**的顶层 `public/images/`，而校验读的却是顶层 `public/data/`；`verify:guide` 有 6 条断言失败，同样在改动前就失败。
