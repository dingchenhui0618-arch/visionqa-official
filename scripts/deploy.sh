#!/usr/bin/env bash
# 官网发布：静态站铺到 visionqa.cn 根目录，工作台目录（site/workbench/）必须原样保留。
# 2026-12-09 合并后：官网 https://visionqa.cn/ ，工作台 https://visionqa.cn/workbench/
set -euo pipefail
TS=${1:?用法: bash deploy.sh <时间戳，例如 20261209180000>}
SITE=/www/wwwroot/visionqa.cn/site
STAGE=/tmp/site-$TS
rm -rf "$STAGE"
mkdir -p "$STAGE"
tar -xzf "/tmp/site-$TS.tgz" -C "$STAGE"
# 保留 workbench/（工作台产物），其余按本次产物对齐
rsync -a --delete --exclude 'workbench/' "$STAGE/" "$SITE/"
chown -R www:www "$SITE"
echo "== site =="
ls -la "$SITE" | head -20
echo "== local =="
curl -s -o /dev/null -w "home:%{http_code} %{content_type}\n" -H "Host: visionqa.cn" -k https://127.0.0.1/
curl -s -o /dev/null -w "asset:%{http_code}\n" -H "Host: visionqa.cn" -k https://127.0.0.1/main.js
curl -s -o /dev/null -w "workbench:%{http_code}\n" -H "Host: visionqa.cn" -k https://127.0.0.1/workbench/
