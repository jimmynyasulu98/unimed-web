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
```

With local files, store paths like:

```txt
/images/gallery/photo.jpg
/documents/member-guide.pdf
```

With external storage, store full URLs or store relative keys and resolve them
through `resolveStorageUrl(value, "image")` or
`resolveStorageUrl(value, "document")`.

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
