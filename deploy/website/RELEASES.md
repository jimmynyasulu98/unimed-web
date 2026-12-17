# UNIMED website releases

This kit targets the previously reviewed master revision b74d37065a67326508b318924e899baf98957de3. Apply it to a working branch of the website repo. The runner builds an amd64 Linux image for the Dell. Node 22, locked dependencies, the generated Prisma client, migration/seed scripts and compiled Next.js output ship together. The website, database and uploads are independent of unimed-production.

## Publish the first release

1. The release branch contains the Dockerfile, pull-only Compose file and workflow. Its root layout renders CMS pages using the deployment's database. This trades the homepage's previous five-minute static regeneration for runtime database reads. Verify restored pages and latency during staging.
2. On a maintainer workstation, update the release branch with reviewed changes and push it to GitHub.
3. Set repository Actions variables STORAGE_IMAGE_HOSTS and STORAGE_DOCUMENT_HOSTS if your site uses additional approved media hosts. The release defaults to the UNIMA website and MIS hostnames.
4. On the release commit, create a unique annotated version tag, for example `git tag -a v0.1.0-rc.1 -m "Website staging release"`, then `git push origin refs/tags/v0.1.0-rc.1`. Monitor Actions → Build and publish website release. A tag must point to a commit reachable from origin/release. To ship a change, create a new version tag.

5. The workflow uses an isolated CI PostgreSQL 16 database, migrates it, builds the complete image, seeds only that disposable database, runs HTTP smoke checks and pushes the image. The job uses GitHub Packages write permission through GITHUB_TOKEN. The build needs outbound access to npm, Prisma assets and Google Fonts. If the job fails, resolve the first build or smoke-test error before deployment.
6. Copy the published digest shown in the Actions job summary. The registry path is ghcr.io/jimmynyasulu98/unimed-web. For a private package, grant the Dell's deployment account read access and authenticate on the Dell using docker login ghcr.io and a token scoped to read:packages. Keep the token out of scripts and history.

## First Dell deployment using a fresh staging database

The Dell needs Docker Engine and Compose, access to GHCR, the release's compose.website.yaml and deploy/website directory. Clone the matching tag, or download website-deploy.tar.gz from the same GitHub Release and extract it with `tar -xzf website-deploy.tar.gz` in a website deployment directory. The repo source archive also contains these files. Node, npm and a build checkout are unnecessary on the Dell. Run from the directory containing compose.website.yaml.

```bash
export WEBSITE_STACK=unimed-website-stage
export WEBSITE_DATA_ROOT=/srv/unimed/website-stage
export WEBSITE_CONFIG_DIR="$HOME/.config/unimed-website-stage"
export WEBSITE_TEST_PORT=3100
export WEBSITE_PG_MAJOR=16
export WEBSITE_IMAGE=ghcr.io/jimmynyasulu98/unimed-web:v0.1.0-rc.1
site() { docker compose -f compose.website.yaml "$@"; }
```

The tag above becomes available only after publishing. For a repeatable production rollout set WEBSITE_IMAGE to the published ghcr.io/...@sha256:... digest. PostgreSQL 16 is a staging choice. Before the real import, confirm the source website server and pg_dump versions from the archive or the maintainer. Pick and test a compatible target; keep separate PostgreSQL major versions in separate data directories. Save nonsecret deployment settings for reuse on new SSH sessions. The database initializer expects PostgreSQL 15+.

```bash
mountpoint -q /srv/unimed || { echo "Mount /srv/unimed first"; exit 1; }
sudo install -d -m 0755 "$WEBSITE_DATA_ROOT"
sudo install -d -m 0700 "$WEBSITE_DATA_ROOT/postgres" "$WEBSITE_DATA_ROOT/backups"
sudo install -d -o 1000 -g 1000 -m 0750 "$WEBSITE_DATA_ROOT/uploads"
python3 deploy/website/prepare-config.py "$WEBSITE_CONFIG_DIR"
site config -q && site pull website website-db && site up -d --wait website-db
site run --rm --no-deps website-task npm run db:check &&
site run --rm --no-deps website-task ./node_modules/.bin/prisma migrate deploy
```

For the **new, empty staging installation only**, seed intentionally. Use a controlled staging address and a unique password. The block reads credentials in a subshell and passes them only to the one-off seeding container.

```bash
(
  set -eu
  set +x
  read -rp 'Staging admin email: ' SEED_ADMIN_EMAIL
  read -rsp 'New staging admin password: ' SEED_ADMIN_PASSWORD
  printf '\n'
  test -n "$SEED_ADMIN_EMAIL" && test -n "$SEED_ADMIN_PASSWORD" || exit 1
  export SEED_ADMIN_EMAIL SEED_ADMIN_PASSWORD
  site run --rm --no-deps -e SEED_ADMIN_EMAIL -e SEED_ADMIN_PASSWORD website-task npm run db:seed
)
```

```bash
site run --rm --no-deps website-task npm run db:years &&
site up -d --wait website &&
curl -fsS -o /dev/null -w 'Homepage HTTP %{http_code}\n' http://127.0.0.1:3100/
```

Preview through a Tera Term local SSH forward to 127.0.0.1:3100. Test admin login, content edits, financial year selection and an upload after recreating the website container. Configure mail for test recipients only. Keep the existing website DNS at UNIMA for now. Website service traffic reaches the private PostgreSQL service at website-db:5432; only the loopback HTTP preview port is published.

## Later restore of UNIMA website content

Use a second Compose project and a new data and configuration directory so the seeded preview is a working fallback. For example use unimed-website-import, /srv/unimed/website-import, ~/.config/unimed-website-import and port 3101. Use the same tested image digest if compatible. Repeat directory creation and credential provisioning for the new project and start only website-db. At this point its application schema must be empty. **Skip all seed and migration commands before restoring a full schema-and-data dump.**

Obtain a consistent website database dump and matching local uploads, plus any required storage-provider settings. Freeze CMS edits and incoming submissions for the final sync, or reconcile subsequent writes. For a custom-format backup with a compatible pg_restore, run from the import project's configured shell:

```bash
dump="$HOME/website-import/website.dump"
site exec -T website-db pg_restore --list < "$dump" | sed -n '1,16p'
site exec -T website-db pg_restore -U website_app -d unimed_website --no-owner --no-acl --single-transaction < "$dump"
```

Proceed on successful exit only. Provision any required privileged extensions separately. Confirm _prisma_migrations history; if absent or divergent, reconcile and baseline with the maintainer before deploy. Compare important row counts to the source.

```bash
sudo rsync -a --chown=1000:1000 "$HOME/website-import/uploads/" "$WEBSITE_DATA_ROOT/uploads/"
site run --rm --no-deps website-task ./node_modules/.bin/prisma migrate deploy &&
site run --rm --no-deps website-task npm run db:years &&
site up -d --wait website
```

Verify an existing admin login, download, image, restored CMS record, financial year and contact form using a controlled recipient. Verify after a restart. For live HTTPS set SECURE_COOKIES=true, the correct mail recipients, storage configuration and secrets in the new project's app.env; recreate the website container. Validate hostname certificates and routing on the Dell before switching website DNS. Attach only the website frontend and Caddy to a shared ingress network and use a unique upstream alias if the two website projects coexist. Keep the current MIS and its certificate renewal route working. Retain the old host until rollback and write reconciliation are covered. Secure backups of the website DB, uploads and secrets.

## Updates and relocation

For later releases, record the old digest, back up the website DB and uploads, set the new digest, pull, review and apply pending migrations once, then run compose up and verify the site. Omit seeding during routine updates. An older image is a valid rollback only if it supports the current database schema. For incompatible migrations restore the matched backup during maintenance and account for later writes. On a new host install Docker/Compose once, provision its storage and secrets, restore data, pull the same digest, start and switch DNS/proxy after testing. Never copy a running PostgreSQL data directory between hosts or major versions as a substitute for a tested database backup.
