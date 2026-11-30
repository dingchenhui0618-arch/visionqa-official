#!/usr/bin/env bash
set -euo pipefail
TS=20261130123851
BASE=/www/wwwroot/visionqa.dionysusding.cn/official
mkdir -p "$BASE/releases"
rm -rf "$BASE/releases/site-$TS"
mkdir -p "$BASE/releases/site-$TS"
tar -xzf "/tmp/site-$TS.tgz" -C "$BASE/releases/site-$TS"
chown -R www:www "$BASE"
ln -sfn "$BASE/releases/site-$TS" "$BASE/current"
cp /etc/nginx/conf.d/visionqa.dionysusding.cn.conf "/etc/nginx/conf.d/visionqa.dionysusding.cn.conf.bak-$TS"
cp /tmp/visionqa-official.nginx.conf /etc/nginx/conf.d/visionqa.dionysusding.cn.conf
nginx -t
systemctl reload nginx
echo "== files =="
ls -la "$BASE/current" | head -20
echo "== local =="
curl -s -o /dev/null -w "%{http_code} %{content_type}\n" -H "Host: visionqa.dionysusding.cn" -k https://127.0.0.1/
curl -s -o /dev/null -w "%{http_code} %{content_type}\n" -H "Host: visionqa.dionysusding.cn" -k https://127.0.0.1/assets/img/app-workbench.webp

