# Pages + R2 版（分支 `pages-r2`）

> 目标：前端壳与数据文件放 **Cloudflare Pages**，图片/音频放 **R2**，API 仍留在 Tokyo 机器。
> 动机：HTML 是 `no-cache`，现在**每次导航都要回 Zeabur 源站**（实测 TTFB 1.15–1.41 s）；Pages 可以给 HTML 配边缘缓存。

## 产物长什么样

```
Pages（dist/pages，5.5 MB / 40 个文件）      R2（media.gor.dpdns.org，18.3 MB / 902 个对象）
  index.html  ← 图片预加载指向 R2              images/**   895 个
  css/app.css ← url() 指向 R2                  audio/**      7 个
  js/*.js     ← 拼接路径指向 R2
  data/*.js   ← 保持本地（保留预压缩 br q11）
  textures/ icons/ fonts/ sw.js manifest       ← 保持本地
```

实测对照（同一份 `loot.js`）：

| 服务方式 | 传输体积 |
|---|---|
| 现状（Node 预压缩旁挂 br q11） | **72,416 B** |
| R2 直出（边缘动态压缩） | 129,332 B |

所以**数据文件刻意留在 Pages**，只有二进制资源（图片/音频，压缩无收益）放 R2。

## 构建

```bash
npm ci
npm run build          # 生成 dist/client/guide（约 28 MB）
npm run assets:upload  # 把 images/ audio/ 传到 R2（幂等，可反复跑）
npm run build:pages    # 生成 dist/pages（5.5 MB）
```

`assets:upload` 用 `.env` 里的 `S3_*`（R2）。对象键**不带 `public/` 前缀**：

```
public/guide/images/guides/bg_home.webp → R2 键 images/guides/bg_home.webp
→ https://media.gor.dpdns.org/images/guides/bg_home.webp
```

> 注意区分两套键：`/media/*` 代理读的是 `public/…`；Pages 直连读的是无前缀 `…`。两套都在桶里，互不影响。

## Pages 项目设置

| 项 | 值 |
|---|---|
| 框架预设 | None |
| 构建命令 | `npm run build && npm run assets:upload && npm run build:pages` |
| 输出目录 | `dist/pages` |
| 环境变量 | `S3_ENDPOINT` / `S3_BUCKET` / `S3_ACCESS_KEY` / `S3_SECRET_KEY` / `S3_REGION=auto`（**只在构建期用**） |

若不便在 CI 里跑上传，也可以把 `assets:upload` 从构建命令里去掉，改为在本地/服务器手动执行（幂等）。

## 缓存策略（`dist/pages/_headers` 自动生成）

| 路径 | Cache-Control |
|---|---|
| `/*.html`、`/index.html` | `public, max-age=0, s-maxage=300`（边缘 5 分钟，部署即失效） |
| `/js/*` `/css/*` `/data/*` | `public, max-age=14400` |
| `/textures/*` `/icons/*` `/fonts/*` | `public, max-age=31536000, immutable` |
| 全部 | `X-Content-Type-Options: nosniff` |

**不生成 `_redirects`**：`/* /index.html 200` 会被 Cloudflare 判定为无限循环（它先把 `/index.html` 归一化成 `/`，又命中同一条规则，返回 `code 100324`）。本站是 hash 路由，深链不经过服务端路径，无需回落规则；Workers 方案由 `wrangler.jsonc` 的 `assets.not_found_handling = single-page-application` 兜底。

## R2 侧已配置

- 桶 CORS：`Access-Control-Allow-Origin: *`（Service Worker 跨域预缓存 `audio/*` 需要它）
- 自定义域名 `media.gor.dpdns.org`（SSL active）
- Cache Rule：忽略查询字符串 + 缓存一切 + 1 年边缘 TTL

## 这个版本**没有**的东西

| 缺失 | 原因 | 影响 |
|---|---|---|
| 后台换图立即生效 | Node 服务端会把「图片版本号」内联进 HTML，Pages 是纯静态 | 换图功能仍可用，但作用于 Node 版站点 |
| `/api/*`（社区、评论、上传、登录） | Pages 静态托管跑不了 Node + SQLite + sharp | 社区页会退回「离线版」提示 |
| 服务端 `/media/*` 代理 | Pages 没有服务端 | 页面已全部改为 R2 绝对地址，不再需要 |

如果以后要连上 API，两条路：给 Pages 加一个 `/api/*` 的 Function 反代到 Tunnel 域名；或把 API 整体搬到 Workers + D1。

## 上线与回滚

1. 先只用 Pages 预览域（`xxx.pages.dev`）验收：首页、`#/loot`、`#/bestiary`、音乐播放与拖动、图片 404 检查；
2. 验收通过后再把 `wzsj.gor.dpdns.org` 绑到 Pages（或先绑 `pages.gor.dpdns.org` 试水）；
3. 回滚：域名指回原服务即可，R2 与 Pages 都是独立资源，互不影响。

## 验收清单

```bash
# 产物里所有 R2 引用是否都真实存在（本次实测 831 条全部 200）
grep -rho 'https://media\.gor\.dpdns\.org/[^"'"'"')]*' dist/pages | sort -u | while read -r u; do
  printf '%s %s\n' "$(curl -s -o /dev/null -w '%{http_code}' --head "$u")" "$u"
done | grep -v '^200' | head
```
