/**
 * 把指南站里的大二进制资源（images / audio）上传到 Cloudflare R2，供 Pages 版前端跨域引用。
 *
 * 对象键 = 相对 public/guide 的路径（不带 public/ 前缀）：
 *   public/guide/images/guides/bg_home.webp  →  R2 键 images/guides/bg_home.webp
 *   → 公网地址 https://media.gor.dpdns.org/images/guides/bg_home.webp
 *
 * 幂等：先 HEAD 比对字节数，一致即跳过。
 *
 * 用法：
 *   npm run assets:upload            # 真上传
 *   npm run assets:upload -- --dry   # 只打印计划
 */
import { HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { loadEnvFile } from 'node:process';

try {
  loadEnvFile();
} catch {
  // 生产环境由平台注入
}

const endpoint = process.env.S3_ENDPOINT ?? process.env.RUSTFS_ENDPOINT;
const bucket = process.env.S3_BUCKET ?? process.env.RUSTFS_BUCKET ?? 'wzsj-media';
const accessKeyId = process.env.S3_ACCESS_KEY ?? process.env.RUSTFS_ACCESS_KEY;
const secretAccessKey = process.env.S3_SECRET_KEY ?? process.env.RUSTFS_SECRET_KEY;
const region = process.env.S3_REGION ?? 'us-east-1';

const STRICT = process.argv.includes('--strict');

/* CI（例如 Cloudflare Pages 构建）不一定要在这里上传资源：
   图片/音频极少变动，本地或服务器跑一次即可。缺少凭证时默认只警告并跳过，
   避免因为没配 S3_* 就把整条构建链打断（需要硬失败时加 --strict）。 */
if (!endpoint || !accessKeyId || !secretAccessKey) {
  const msg = '缺少 S3_ENDPOINT / S3_ACCESS_KEY / S3_SECRET_KEY：跳过资源上传（本地放 .env，或在此配置环境变量）';
  if (STRICT) {
    console.error(msg);
    process.exit(1);
  }
  console.warn('[skip] ' + msg);
  process.exit(0);
}

const DRY = process.argv.includes('--dry');
const GUIDE = path.resolve('public/guide');
const DIRS = ['images', 'audio'];

const s3 = new S3Client({
  endpoint,
  region,
  forcePathStyle: true,
  credentials: { accessKeyId, secretAccessKey }
});

function contentType(file: string): string {
  const ext = path.extname(file).toLowerCase();
  if (ext === '.webp') return 'image/webp';
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.m4a') return 'audio/mp4';
  if (ext === '.mp3') return 'audio/mpeg';
  return 'application/octet-stream';
}

async function walk(dir: string, out: string[] = []): Promise<string[]> {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else out.push(full);
  }
  return out;
}

async function head(key: string): Promise<number> {
  try {
    const r = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return Number(r.ContentLength ?? -1);
  } catch {
    return -1;
  }
}

async function main(): Promise<void> {
  const files: Array<{ file: string; key: string; size: number }> = [];
  for (const dir of DIRS) {
    const root = path.join(GUIDE, dir);
    const stat = await fs.stat(root).catch(() => null);
    if (!stat) continue;
    for (const file of await walk(root)) {
      const key = path.relative(GUIDE, file).split(path.sep).join('/');
      files.push({ file, key, size: (await fs.stat(file)).size });
    }
  }

  const total = files.reduce((s, f) => s + f.size, 0);
  console.log(`候选 ${files.length} 个，${(total / 1048576).toFixed(2)} MB（bucket=${bucket}）`);
  if (DRY) {
    for (const dir of DIRS) {
      const subset = files.filter((f) => f.key.startsWith(dir + '/'));
      if (!subset.length) continue;
      const bytes = subset.reduce((s, f) => s + f.size, 0);
      console.log(`  ${dir.padEnd(8)} ${String(subset.length).padStart(4)} 个 ${(bytes / 1024).toFixed(0).padStart(7)} KB`);
    }
    console.log('（只打印，未上传；去掉 --dry 执行）');
    return;
  }

  let uploaded = 0;
  let skipped = 0;
  let failed = 0;
  let bytes = 0;
  const queue = files.slice();

  async function worker(): Promise<void> {
    for (;;) {
      const item = queue.shift();
      if (!item) return;
      try {
        const size = await head(item.key);
        if (size === item.size) {
          skipped += 1;
          continue;
        }
        await s3.send(
          new PutObjectCommand({
            Bucket: bucket,
            Key: item.key,
            Body: await fs.readFile(item.file),
            ContentType: contentType(item.file),
            CacheControl: 'public, max-age=31536000, immutable'
          })
        );
        uploaded += 1;
        bytes += item.size;
        if (uploaded % 100 === 0) console.log(`  …已上传 ${uploaded}`);
      } catch (err: any) {
        failed += 1;
        if (failed <= 5) console.error(`  ✗ ${item.key}: ${err?.name ?? ''} ${err?.message ?? ''}`);
      }
    }
  }

  await Promise.all(Array.from({ length: 8 }, worker));
  console.log(`完成：上传 ${uploaded}、跳过 ${skipped}、失败 ${failed}（${(bytes / 1048576).toFixed(2)} MB）`);
  if (failed) process.exit(1);
}

main().catch((err) => {
  console.error('assets:upload failed:', err?.name ?? '', err?.message ?? err);
  process.exit(1);
});
