#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/unimed-web}"
APP_USER="${APP_USER:-unimed}"
SERVICE_NAME="${SERVICE_NAME:-unimed-web}"
PORT="${PORT:-3000}"

if [ "${EUID}" -ne 0 ]; then
  echo "Run this script with sudo."
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Install Node.js 20.9+ before running this script."
  exit 1
fi

if ! id "$APP_USER" >/dev/null 2>&1; then
  useradd --system --create-home --shell /bin/bash "$APP_USER"
fi

mkdir -p "$APP_DIR/uploads/images" "$APP_DIR/uploads/documents" "$APP_DIR/uploads/videos" "$APP_DIR/uploads/other"
chown -R "$APP_USER:$APP_USER" "$APP_DIR"
chmod 755 "$APP_DIR"
chmod -R 775 "$APP_DIR/uploads"

if [ -f "$APP_DIR/.env" ]; then
  chown "$APP_USER:$APP_USER" "$APP_DIR/.env"
  chmod 600 "$APP_DIR/.env"
else
  echo "Warning: $APP_DIR/.env does not exist yet. Create it before starting the service."
fi

cat >"/etc/systemd/system/${SERVICE_NAME}.service" <<SERVICE
[Unit]
Description=UNIMED Website
After=network.target

[Service]
Type=simple
WorkingDirectory=${APP_DIR}
Environment=NODE_ENV=production
EnvironmentFile=${APP_DIR}/.env
ExecStart=/usr/bin/npm run start -- -p ${PORT}
Restart=always
RestartSec=10
User=${APP_USER}
Group=${APP_USER}

[Install]
WantedBy=multi-user.target
SERVICE

systemctl daemon-reload
systemctl enable "$SERVICE_NAME"

echo "Created ${SERVICE_NAME}.service."
echo "Start it after deployment with: sudo systemctl start ${SERVICE_NAME}"
