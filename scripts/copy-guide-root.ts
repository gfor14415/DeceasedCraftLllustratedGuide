import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';

const src = path.resolve('public/guide');
const out = path.resolve('dist/client/guide');
if (!existsSync(path.join(src, 'index.html'))) {
  console.log('guide root: public/guide/index.html not found, skip');
} else {
  // 落在 dist/client/guide：resolveStaticRoot 首选它，和线上既有布局一致（/sw.js 用 guide 那份）
  mkdirSync(out, { recursive: true });
  for (const entry of readdirSync(src)) {
    cpSync(path.join(src, entry), path.join(out, entry), { recursive: true, force: true });
  }
  // media-manifest.json 由 scripts/check-assets.ts 按固定路径读取，需随产物一起落盘
  const manifest = path.resolve('public/media-manifest.json');
  if (existsSync(manifest)) copyFileSync(manifest, path.resolve('dist/client/media-manifest.json'));
  console.log('guide root: copied public/guide -> dist/client/guide');
}
