#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${APP_DIR:-$(pwd)}"
APP_USER="${APP_USER:-unimed}"
SERVICE_NAME="${SERVICE_NAME:-unimed-web}"
RUN_GIT_PULL="${RUN_GIT_PULL:-0}"
RUN_SEED="${RUN_SEED:-0}"

run_app() {
  local command="$1"

  if [ "${EUID}" -eq 0 ] && id "$APP_USER" >/dev/null 2>&1; then
    runuser -u "$APP_USER" -- bash -lc "cd '$APP_DIR' && $command"
  else
    bash -lc "$command"
  fi
}

cd "$APP_DIR"

if [ ! -f ".env" ]; then
  echo "Missing .env file. Copy .env.example to .env and configure it first."
  exit 1
fi

if [ "${EUID}" -eq 0 ] && id "$APP_USER" >/dev/null 2>&1; then
  echo "Ensuring ${APP_USER} owns application files..."
  chown -R "$APP_USER:$APP_USER" "$APP_DIR"
  chmod 755 "$APP_DIR"
  chmod 600 ".env"
fi

echo "Preparing persistent upload folders..."
mkdir -p uploads/images uploads/documents uploads/videos uploads/other

if [ "${EUID}" -eq 0 ] && id "$APP_USER" >/dev/null 2>&1; then
  chown -R "$APP_USER:$APP_USER" uploads
  chmod -R 775 uploads
fi

if [ "$RUN_GIT_PULL" = "1" ]; then
  echo "Pulling latest code..."
  run_app "git pull"
fi

if command -v systemctl >/dev/null 2>&1 && systemctl is-active --quiet "$SERVICE_NAME"; then
  echo "Stopping ${SERVICE_NAME} before replacing build output..."
  if [ "${EUID}" -eq 0 ]; then
    systemctl stop "$SERVICE_NAME"
  else
    sudo systemctl stop "$SERVICE_NAME"
  fi
fi

echo "Installing dependencies..."
run_app "npm ci"

echo "Generating Prisma client..."
run_app "npm run db:generate"

echo "Checking database connection..."
run_app "npm run db:check"

echo "Applying database migrations..."
run_app "npx prisma migrate deploy"

if [ "$RUN_SEED" = "1" ]; then
  echo "Running database seed..."
  run_app "npm run db:seed"
else
  echo "Skipping seed. Set RUN_SEED=1 to seed intentionally."
fi

echo "Building application..."
run_app "rm -rf .next"
run_app "npm run build"

if command -v systemctl >/dev/null 2>&1 && systemctl list-unit-files | grep -q "^${SERVICE_NAME}.service"; then
  echo "Restarting ${SERVICE_NAME}..."
  if [ "${EUID}" -eq 0 ]; then
    systemctl restart "$SERVICE_NAME"
    systemctl status "$SERVICE_NAME" --no-pager
  else
    sudo systemctl restart "$SERVICE_NAME"
    sudo systemctl status "$SERVICE_NAME" --no-pager
  fi
else
  echo "systemd service ${SERVICE_NAME} was not found. Start the app with: npm run start -- -p 3000"
fi

echo "Deployment complete."
