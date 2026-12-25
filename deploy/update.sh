#!/usr/bin/env bash
# Tokyo 机器上一键更新：拉代码 → 装依赖 → 构建 → 重启服务
# 用法：sudo -u wzsj ./deploy/update.sh
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/wzsj-atlas}"
SERVICE="${SERVICE:-wzsj-atlas}"

cd "$APP_DIR"

echo "==> 拉取最新代码"
git fetch --prune origin
git reset --hard origin/main

echo "==> 安装依赖（含 devDependencies，构建需要 vite/tsx/typescript）"
npm ci

echo "==> 构建产物"
npm run build

echo "==> 重启服务"
sudo systemctl restart "$SERVICE"
sleep 2
sudo systemctl --no-pager --lines=5 status "$SERVICE" || true

echo "==> 本机健康检查"
curl -fsS "http://127.0.0.1:${PORT:-8787}/api/health" && echo

echo "==> 完成。公网地址：https://wzsj.gor.dpdns.org/"
