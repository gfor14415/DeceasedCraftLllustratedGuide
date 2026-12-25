import { defineConfig } from 'vite';

export default defineConfig({
  // 站点以 public/guide 为准，由 scripts/copy-guide-root.ts 铺到 dist/client 根。
  // 若这里再让 Vite 复制一遍 public/，会额外产生 dist/client/guide（32MB 重复），
  // 且它会被 resolveStaticRoot 优先命中，造成「服务的和执行的两套」。
  publicDir: false,
  server: {
    proxy: {
      '/api': 'http://localhost:8787',
      '/media': 'http://localhost:8787'
    }
  },
  build: {
    outDir: 'dist/client',
    emptyOutDir: true
  }
});
