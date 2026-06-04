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
## for development
npm run dev
## for production
npm run build
#use pm2 (process manager for node applications for production)
```

The app runs at:

```txt
http://localhost:3000
```

## Environment Variables

Create `.env` from `.env.example` and set production values:

More configuration notes are in `docs/configuration.md`.

## Production Deployment On A Self-Hosted Ubuntu Server

These steps assume a normal VPS/shared local server where files written to disk remain available after requests and restarts.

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

Configure `.env` before running the deployment commands. Set the real database,
mail, site URL and storage values.

```bash
cp .env.example .env
nano .env
```

### 4. Create The PostgreSQL Database

Create the PostgreSQL database named in `DATABASE_URL` before running the
deployment script. For example, if `.env` contains:

```env
DATABASE_URL="postgresql://postgres:password@HOST:5432/unimed-web?schema=public"
```

then the database must already exist:  the database name should much the name in the DATABASE_URL string above
```sql
CREATE DATABASE "unimed-web"; 
```

Prisma migrations create tables inside an existing database. They do not create
the database itself. The database name must match the name in the connection
URL.

If PostgreSQL is on another machine, also allow the app server in
`pg_hba.conf`, for example:

```conf
host    unimed-web    postgres    APP_SERVER_IP/32    scram-sha-256
```

For a local VM test subnet only, you can allow the subnet:

```conf
host    all    postgres    192.168.72.0/24    scram-sha-256
```


If you are testing production mode over plain HTTP on a local VM, set:

```env
SECURE_COOKIES="false"
```

Leave `SECURE_COOKIES` unset or empty on the real HTTPS production server.

### 5. Run First Deployment

This script installs dependencies, creates upload folders, checks the database,
runs migrations and builds the app:

```bash
bash scripts/deploy-production.sh
```

Seed only during the first setup, or when you intentionally want seed data:
```bash
RUN_SEED=1 bash scripts/deploy-production.sh
```

### 6. Register The App As A Service

```bash
sudo bash scripts/setup-production-service.sh
sudo systemctl start unimed-web
sudo systemctl status unimed-web
```

### 7. Configure Nginx

```bash
sudo DOMAIN=your-domain.example EXTRA_DOMAIN=www.your-domain.example bash scripts/setup-nginx.sh

## e.g sudo DOMAIN=unimed.unima.ac.mw EXTRA_DOMAIN=www.unimed.unima.ac.mw bash scripts/setup-nginx.sh
```

### 8. Add HTTPS

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.example -d www.your-domain.example

## e.g sudo certbot --nginx -d unimed.unima.ac.mw -d www.unimed.unima.ac.mw
```


-------------------------------------------------------------------------



## Updating Production

After every code update or `git pull`, run the deployment script. Do not only
pull the repository and restart the service. The script installs dependencies,
regenerates Prisma Client, checks the database, applies migrations, rebuilds
Next.js, fixes file ownership and restarts `unimed-web`.

From `/var/www/unimed-web`, use:


```bash
sudo env APP_DIR=/var/www/unimed-web bash scripts/deploy-production.sh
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

## Useful Commands

```bash
npm run lint
npm run build
npm run db:check
npm run db:studio
sudo systemctl restart unimed-web
sudo journalctl -u unimed-web -f
```
