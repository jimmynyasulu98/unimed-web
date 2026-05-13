# UNIMED Website

Next.js CMS and public website for the University of Malawi Medical Scheme
(UNIMED).

## Requirements

- Node.js `20.9+`
- npm `9+`
- PostgreSQL database
- SMTP mail account
- A persistent upload folder if using local dashboard uploads

Check local versions:

```bash
node -v
npm -v
```

## Local Development

```bash
npm install
cp .env.example .env
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

The app runs at:

```txt
http://localhost:3000
```

## Environment Variables

Create `.env` from `.env.example` and set production values:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/unimed-website?schema=public"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/unimed-website"

NEXT_PUBLIC_SITE_URL="https://your-domain.example"
NEXT_SERVER_ACTION_BODY_SIZE_LIMIT="550mb"
# Optional. Leave unset in real production. Use "false" only for HTTP-only VM tests.
SECURE_COOKIES=""

MAIL_HOST="smtp.example.com"
MAIL_PORT="587"
MAIL_SECURE="false"
MAIL_USER="smtp_user"
MAIL_PASS="smtp_password"
MAIL_FROM="UNIMED Website <no-reply@your-domain.example>"
CONTACT_TO="unimed@unima.mw"

STORAGE_IMAGE_PROVIDER="local"
STORAGE_IMAGE_BASE_URL=""
STORAGE_IMAGE_HOSTS=""

STORAGE_DOCUMENT_PROVIDER="local"
STORAGE_DOCUMENT_BASE_URL=""
STORAGE_DOCUMENT_HOSTS=""

LOCAL_STORAGE_ROOT="./uploads"
LOCAL_STORAGE_PUBLIC_BASE_URL="/uploads"
LOCAL_STORAGE_IMAGE_MAX_MB="5"
LOCAL_STORAGE_DOCUMENT_MAX_MB="50"
LOCAL_STORAGE_VIDEO_MAX_MB="500"
LOCAL_STORAGE_IMPORT_MAX_MB="250"
```

More configuration notes are in `docs/configuration.md`.

## Production Deployment On A Self-Hosted Ubuntu Server

These steps assume a normal VPS/shared local server where files written to disk
remain available after requests and restarts.

### 1. Install Base Packages

Run once on the server:

```bash
sudo apt update
sudo apt install -y curl git nginx postgresql-client
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
```

### 2. Clone The App

```bash
sudo mkdir -p /var/www
sudo chown "$USER":"$USER" /var/www
git clone YOUR_REPOSITORY_URL /var/www/unimed-web
cd /var/www/unimed-web
```

### 3. Configure `.env`

```bash
cp .env.example .env
nano .env
```

Set the real database, mail, site URL and storage values.

If you are testing production mode over plain HTTP on a local VM, set:

```env
SECURE_COOKIES="false"
```

Leave `SECURE_COOKIES` unset or empty on the real HTTPS production server.

### 4. Run First Deployment

This script installs dependencies, creates upload folders, checks the database,
runs migrations and builds the app:

```bash
bash scripts/deploy-production.sh
```

Seed only during the first setup, or when you intentionally want seed data:

```bash
RUN_SEED=1 bash scripts/deploy-production.sh
```

### 5. Register The App As A Service

```bash
sudo bash scripts/setup-production-service.sh
sudo systemctl start unimed-web
sudo systemctl status unimed-web
```

### 6. Configure Nginx

```bash
sudo DOMAIN=your-domain.example EXTRA_DOMAIN=www.your-domain.example bash scripts/setup-nginx.sh
```

### 7. Add HTTPS

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.example -d www.your-domain.example
```

## Updating Production

From `/var/www/unimed-web`:

```bash
sudo env RUN_GIT_PULL=1 APP_DIR=/var/www/unimed-web bash scripts/deploy-production.sh
```

Do not delete the `uploads` folder during deployments. It contains dashboard
uploads and is intentionally ignored by Git.

## What The Production Scripts Do

- `scripts/deploy-production.sh`: installs dependencies, creates upload folders,
  generates Prisma client, checks DB connection, applies migrations, optionally
  seeds, builds and restarts `unimed-web` if the service exists.
- `scripts/setup-production-service.sh`: creates the `unimed` Linux user,
  prepares upload permissions and writes the `systemd` service.
- `scripts/setup-nginx.sh`: writes the Nginx reverse-proxy config and reloads
  Nginx.

Common overrides:

```bash
APP_DIR=/var/www/unimed-web SERVICE_NAME=unimed-web bash scripts/deploy-production.sh
sudo env RUN_GIT_PULL=1 RUN_SEED=1 APP_DIR=/var/www/unimed-web bash scripts/deploy-production.sh
sudo DOMAIN=unimed.example.com PORT=3000 bash scripts/setup-nginx.sh
```

## Backups

### Backup Uploads

```bash
cd /var/www/unimed-web
sudo -u unimed tar -czf "unimed-uploads-$(date +%F).tar.gz" uploads
```

### Restore Uploads

```bash
cd /var/www/unimed-web
sudo -u unimed tar -xzf unimed-uploads-YYYY-MM-DD.tar.gz
sudo chown -R unimed:unimed uploads
sudo chmod -R 775 uploads
```

### Backup PostgreSQL

Use the same connection string from `DATABASE_URL`:

```bash
cd /var/www/unimed-web
sudo -u unimed pg_dump "postgresql://USER:PASSWORD@HOST:5432/unimed-website?schema=public" > "unimed-db-$(date +%F).sql"
```

### Restore PostgreSQL

Use this carefully on the intended database only:

```bash
sudo -u unimed psql "postgresql://USER:PASSWORD@HOST:5432/unimed-website?schema=public" < unimed-db-YYYY-MM-DD.sql
```

## Useful Commands

```bash
npm run lint
npm run build
npm run db:check
npm run db:studio
sudo systemctl restart unimed-web
sudo journalctl -u unimed-web -f
```
