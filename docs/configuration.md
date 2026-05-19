# UNIMED Website Configuration

This project should stay provider-independent. The application stores file and
image references as URLs in PostgreSQL, while environment variables decide which
provider creates or serves those URLs.

## Site URL

Used for emails, canonical links and absolute URLs.

```env
NEXT_PUBLIC_SITE_URL=https://unimed.unima.ac.mw
```

For local development this can be omitted. The app falls back to
`http://localhost:3000`.

## Database

Prisma reads the database from `DATABASE_URL`.

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/unimed-website?schema=public
DIRECT_URL=postgresql://USER:PASSWORD@HOST:5432/unimed-website
```

Use `DIRECT_URL` when a provider gives you both a pooled/runtime URL and a direct
migration URL. Run migrations with:

```bash
npx prisma migrate deploy
```

## Mail Server

The app uses SMTP through Nodemailer, so it can work with Mailtrap, cPanel mail,
Gmail SMTP, SendGrid SMTP, Microsoft SMTP, or a local provider's mail server.

```env
MAIL_HOST=sandbox.smtp.mailtrap.io
MAIL_PORT=2525
MAIL_SECURE=false
MAIL_USER=replace_with_smtp_user
MAIL_PASS=replace_with_smtp_password
MAIL_FROM="UNIMED Website <no-reply@unimed.mw>"
CONTACT_TO=unimed@unima.ac.mw
```

Common values:

- Port `2525` or `587`: usually `MAIL_SECURE=false`
- Port `465`: usually `MAIL_SECURE=true`

Mail configuration is read in `lib/infrastructure-config.ts`; email sending is
implemented in `lib/mail.ts`.

## File And Image Storage

The database should store the final public URL or a relative path. This keeps the
CMS independent of Cloudinary, Vercel Blob, or a local hosting provider.

Supported provider labels:

- `local`
- `cloudinary`
- `vercel-blob`
- `custom`

Use one provider for everything:

```env
STORAGE_IMAGE_PROVIDER=custom
STORAGE_IMAGE_BASE_URL=https://cdn.example.com/unimed
STORAGE_IMAGE_HOSTS=cdn.example.com

STORAGE_DOCUMENT_PROVIDER=custom
STORAGE_DOCUMENT_BASE_URL=https://cdn.example.com/unimed
STORAGE_DOCUMENT_HOSTS=cdn.example.com
```

Use separate providers:

```env
STORAGE_IMAGE_PROVIDER=cloudinary
STORAGE_IMAGE_BASE_URL=https://res.cloudinary.com/YOUR_CLOUD_NAME
STORAGE_IMAGE_HOSTS=res.cloudinary.com

STORAGE_DOCUMENT_PROVIDER=vercel-blob
STORAGE_DOCUMENT_BASE_URL=https://YOUR_STORE.public.blob.vercel-storage.com
STORAGE_DOCUMENT_HOSTS=YOUR_STORE.public.blob.vercel-storage.com
```

Use local/public files:

```env
STORAGE_IMAGE_PROVIDER=local
STORAGE_IMAGE_BASE_URL=
STORAGE_IMAGE_HOSTS=

STORAGE_DOCUMENT_PROVIDER=local
STORAGE_DOCUMENT_BASE_URL=
STORAGE_DOCUMENT_HOSTS=

LOCAL_STORAGE_ROOT=./uploads
LOCAL_STORAGE_PUBLIC_BASE_URL=/uploads
LOCAL_STORAGE_IMAGE_MAX_MB=5
LOCAL_STORAGE_DOCUMENT_MAX_MB=50
LOCAL_STORAGE_VIDEO_MAX_MB=500
LOCAL_STORAGE_IMPORT_MAX_MB=250
```

With local files, store paths like:

```txt
/uploads/images/gallery-photo-1770000000000-a1b2c3d4.jpg
/uploads/documents/member-guide-1770000000000-a1b2c3d4.pdf
```

Dashboard uploads are written under `LOCAL_STORAGE_ROOT` and served only through
`/uploads/...`. The server generates final filenames, blocks executable web
file types such as `.js`, `.php`, `.sh`, `.exe`, `.html` and `.svg`, and rejects
zip entries that try path traversal. Zip imports preserve safe subfolders but
still generate safe filenames for imported files.

Local upload storage is for self-hosted deployments with a writable persistent
filesystem. It should not be used on Vercel serverless deployments because files
written by a function are not persistent across deployments or function
instances. On Vercel, use Vercel Blob or Cloudinary for dashboard uploads.

With external storage, store full URLs or store relative keys and resolve them
through `resolveStorageUrl(value, "image")` or
`resolveStorageUrl(value, "document")`.

## Home Page Content

Dashboard users can edit home page content at:

```txt
/dashboard/home-content
```

This screen manages:

- Member university icons, stored on `universities.logo_url`
- Director title, remark, name, role and image, stored in `home_contents`
- Department titles, icon choices, emails, descriptions and photos, stored as JSON in `home_contents.departments`
- Home page FAQs, stored as JSON in `home_contents.faqs`

Image uploads use the same local upload system described above. When a dashboard
user uploads a university logo, director image or department photo, the app saves
the file under `/uploads/images/...` and stores that public URL in PostgreSQL.

The public home page is DB-first but resilient: if the database is reachable and
content exists, it uses the saved database content. If the database is unavailable
or a home content row has not been created yet, the page renders the built-in
defaults from `lib/home-content.ts`.

## Footer Downloads

Footer download links are loaded from published rows in the `downloads` table.
The footer links point to `/download/[slug]`; that route reads the database
record, records the click, and redirects to the stored `downloads.href` value.

Dashboard uploads for downloads save files under `/uploads/documents/...` and
store that public URL in `downloads.href`. If the database is unavailable or no
published downloads exist, the footer falls back to the default download list in
`lib/downloads-data.ts`.

## Next Image Hosts

Next.js must know which remote image hosts are allowed. Configure this with:

```env
STORAGE_IMAGE_HOSTS=res.cloudinary.com,cdn.example.com
STORAGE_DOCUMENT_HOSTS=YOUR_STORE.public.blob.vercel-storage.com
```

`next.config.mjs` reads these variables, so changing image/CDN providers should
not require editing application components.

## Deployment Checklist

1. Set `NEXT_PUBLIC_SITE_URL`.
2. Set `DATABASE_URL` and, if available, `DIRECT_URL`.
3. Set SMTP variables.
4. Choose storage provider variables.
5. Add image/CDN hostnames to `STORAGE_IMAGE_HOSTS`.
6. Run `npx prisma migrate deploy`.
7. Run `npm run build`.

For self-hosted production updates, run the production deployment script after
every `git pull` or code copy:

```bash
sudo env RUN_GIT_PULL=1 APP_DIR=/var/www/unimed-web bash scripts/deploy-production.sh
```

If the code has already been pulled manually, omit `RUN_GIT_PULL=1` but still
run the script so dependencies, Prisma Client, migrations, the Next.js build,
permissions and the systemd restart all stay in sync.
