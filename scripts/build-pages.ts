/**
 * 生成 Cloudflare Pages 可直传的产物：dist/pages
 *
 * 与原产物（dist/client/guide）的差别：
 *  1. images/ 与 audio/ 不进包——它们已经由 scripts/upload-assets-r2.ts 传到 R2，
 *     HTML/CSS/JS/数据里的引用被改写成 https://media.gor.dpdns.org/<路径>；
 *  2. 生成 Pages/Workers 的 _headers（缓存策略）；不生成 _redirects（见文件末尾说明）；
 *  3. 其余（index.html / css / js / data / textures / icons / manifest）保持原样，
 *     继续用仓库里的预压缩产物由 Pages 自动压缩。
 *
 * 用法：npm run build:pages   （须在 npm run build 之后）
 */
import { copyFile, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SRC = path.resolve('dist/client/guide');
const OUT = path.resolve('dist/pages');
const ASSET_BASE = process.env.ASSET_BASE ?? 'https://media.gor.dpdns.org';
const SKIP_DIRS = new Set(['images', 'audio']);
const TEXT_EXT = /\.(?:html|css|js|webmanifest)$/i;

/** ./images/x、images/x、/media/images/x、../images/x 一律换成 R2 绝对地址（幂等） */
const REF = /(?:\.\.\/|\.\/|\/)?((?:images|audio)\/[\w\u4e00-\u9fff@%.\-/+]+)/g;

function rewrite(text: string): { text: string; n: number } {
  let n = 0;
  const out = text.replace(REF, (full, rel: string) => {
    if (full.startsWith(ASSET_BASE)) return full;
    n += 1;
    return `${ASSET_BASE}/${rel}`;
  });
  return { text: out, n };
}

async function copyTree(from: string, to: string, counters: { files: number; bytes: number }): Promise<void> {
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) && from === SRC) continue;
      await mkdir(dst, { recursive: true });
      await copyTree(src, dst, counters);
      continue;
    }
    if (entry.name.endsWith('.br') || entry.name.endsWith('.gz')) continue; // Pages 自己协商压缩
    if (TEXT_EXT.test(entry.name)) {
      const raw = await readFile(src, 'utf8');
      const { text, n } = rewrite(raw);
      await writeFile(dst, text, 'utf8');
      counters.files += 1;
      counters.bytes += Buffer.byteLength(text);
      if (n) rewritten += n;
      continue;
    }
    await copyFile(src, dst);
    const info = await stat(dst);
    counters.files += 1;
    counters.bytes += info.size;
  }
}

let rewritten = 0;

async function main(): Promise<void> {
  const exists = await stat(SRC).catch(() => null);
  if (!exists) {
    console.error('找不到 dist/client/guide，先跑 npm run build');
    process.exit(1);
  }

  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  const counters = { files: 0, bytes: 0 };
  await copyTree(SRC, OUT, counters);

  // HTML 走边缘短缓存（Pages 每次部署会自动失效），静态资源长缓存
  await writeFile(
    path.join(OUT, '_headers'),
    [
      '/*',
      '  X-Content-Type-Options: nosniff',
      '',
      '/index.html',
      '  Cache-Control: public, max-age=0, s-maxage=300',
      '',
      '/*.html',
      '  Cache-Control: public, max-age=0, s-maxage=300',
      '',
      '/js/*',
      '  Cache-Control: public, max-age=14400',
      '',
      '/css/*',
      '  Cache-Control: public, max-age=14400',
      '',
      '/data/*',
      '  Cache-Control: public, max-age=14400',
      '',
      '/textures/*',
      '  Cache-Control: public, max-age=31536000, immutable',
      '',
      '/icons/*',
      '  Cache-Control: public, max-age=31536000, immutable',
      '',
      '/fonts/*',
      '  Cache-Control: public, max-age=31536000, immutable',
      ''
    ].join('\n'),
    'utf8'
  );

  /* 不生成 _redirects：/* → /index.html 200 会被 Cloudflare 判成无限循环
     （它会先把 /index.html 归一化成 /，于是又命中同一条规则，报 100324）。
     本站是 hash 路由（#/loot 这类），深链根本不经过服务端路径，所以不需要回落规则；
     Workers 方案用 wrangler.jsonc 里的 assets.not_found_handling = single-page-application 兜底。 */

  console.log(`dist/pages 生成完成：${counters.files} 个文件，${(counters.bytes / 1048576).toFixed(2)} MB`);
  console.log(`改写为 R2 绝对地址的引用：${rewritten} 处（base=${ASSET_BASE}）`);
  console.log('images/ 与 audio/ 未进包，需先跑 npm run assets:upload');
}

main().catch((err) => {
  console.error('build:pages failed:', err?.name ?? '', err?.message ?? err);
  process.exit(1);
});
