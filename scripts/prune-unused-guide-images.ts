import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';

/**
 * 清理 public/guide/images 下「没有任何文本文件引用」的图。
 *
 * 判定：
 *  1. 把 public/guide 下所有 .js/.css/.html/.webmanifest 里的字面路径抽出来；
 *  2. 命中即保留；
 *  3. 运行时拼接的路径（如 "./images/ammo/tacz/" + id + ".webp"）在源码里以「目录 + /」结尾，
 *     这类目录整体保留，避免误删。
 *
 * 用法：tsx scripts/prune-unused-guide-images.ts         # 只报告
 *       tsx scripts/prune-unused-guide-images.ts --apply # 真删
 */
const GUIDE = path.resolve('public/guide');
const IMAGES = path.join(GUIDE, 'images');
const APPLY = process.argv.includes('--apply');

const TEXT_EXT = /\.(?:js|css|html|webmanifest)$/i;
const REF = /(?:\.\.\/|\.\/)?((?:images|textures|icons|audio|fonts)\/[\w\u4e00-\u9fff@%.\-/+]+)/g;

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'images') continue; // 图片只作被引用方
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (TEXT_EXT.test(entry.name)) out.push(full);
  }
  return out;
}

function walkFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

function main(): void {
  const refs = new Set<string>();
  const dynamicDirs: string[] = [];
  let corpus = '';

  for (const file of walk(GUIDE)) {
    const text = readFileSync(file, 'utf8');
    corpus += text;
    for (const m of text.matchAll(REF)) {
      const p = m[1].split('?')[0];
      if (p.endsWith('/')) {
        // "./images/ammo/tacz/" + id + ".webp" 这类拼接，整目录保留
        dynamicDirs.push(p);
        continue;
      }
      refs.add(p);
    }
  }

  const unused: Array<{ rel: string; full: string; size: number }> = [];
  for (const full of walkFiles(IMAGES)) {
    const rel = path.relative(GUIDE, full).split(path.sep).join('/');
    if (refs.has(rel)) continue;
    if (dynamicDirs.some((d) => rel.startsWith(d))) continue;
    // 保守：文件名本身在任意文本里出现过就跳过（覆盖拼接/别名引用）
    const base = path.basename(rel, '.webp');
    if (corpus.includes(base)) continue;
    unused.push({ rel, full, size: statSync(full).size });
  }

  const total = unused.reduce((s, u) => s + u.size, 0);
  console.log(`引用 ${refs.size} 条（另有 ${dynamicDirs.length} 个动态目录已豁免）`);
  console.log(`未被引用：${unused.length} 个，${(total / 1048576).toFixed(2)} MB`);

  const byGroup = new Map<string, { n: number; bytes: number }>();
  for (const u of unused) {
    const g = u.rel.split('/')[1] ?? '(root)';
    const cur = byGroup.get(g) ?? { n: 0, bytes: 0 };
    cur.n += 1;
    cur.bytes += u.size;
    byGroup.set(g, cur);
  }
  for (const [g, v] of [...byGroup.entries()].sort((a, b) => b[1].bytes - a[1].bytes)) {
    console.log(`  ${g.padEnd(14)} ${String(v.n).padStart(4)} 个 ${(v.bytes / 1024).toFixed(0).padStart(6)} KB`);
  }
  if (dynamicDirs.length) console.log('动态目录：', dynamicDirs.join(' '));

  if (!APPLY) {
    console.log('（只报告，未删除；加 --apply 执行删除）');
    return;
  }
  let removed = 0;
  for (const u of unused) {
    if (existsSync(u.full)) {
      rmSync(u.full);
      removed += 1;
    }
  }
  console.log(`已删除 ${removed} 个文件，回收 ${(total / 1048576).toFixed(2)} MB`);
}

main();
