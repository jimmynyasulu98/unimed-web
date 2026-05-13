#!/usr/bin/env bash
set -euo pipefail

DOMAIN="${DOMAIN:-}"
EXTRA_DOMAIN="${EXTRA_DOMAIN:-}"
SERVICE_NAME="${SERVICE_NAME:-unimed-web}"
PORT="${PORT:-3000}"
MAX_BODY_SIZE="${MAX_BODY_SIZE:-550M}"

if [ "${EUID}" -ne 0 ]; then
  echo "Run this script with sudo."
  exit 1
fi

if [ -z "$DOMAIN" ]; then
  echo "Set DOMAIN before running. Example:"
  echo "sudo DOMAIN=unimed.example.com EXTRA_DOMAIN=www.unimed.example.com bash scripts/setup-nginx.sh"
  exit 1
fi

if ! command -v nginx >/dev/null 2>&1; then
  echo "Nginx is not installed. Install it first with: sudo apt install -y nginx"
  exit 1
fi

SERVER_NAMES="$DOMAIN"

if [ -n "$EXTRA_DOMAIN" ]; then
  SERVER_NAMES="${SERVER_NAMES} ${EXTRA_DOMAIN}"
fi

cat >"/etc/nginx/sites-available/${SERVICE_NAME}" <<NGINX
server {
    listen 80;
    server_name ${SERVER_NAMES};

    client_max_body_size ${MAX_BODY_SIZE};

    location / {
        proxy_pass http://127.0.0.1:${PORT};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
NGINX

ln -sfn "/etc/nginx/sites-available/${SERVICE_NAME}" "/etc/nginx/sites-enabled/${SERVICE_NAME}"
nginx -t
systemctl reload nginx

echo "Nginx configured for ${SERVER_NAMES}."
echo "For HTTPS, run: sudo certbot --nginx -d ${DOMAIN}${EXTRA_DOMAIN:+ -d ${EXTRA_DOMAIN}}"
