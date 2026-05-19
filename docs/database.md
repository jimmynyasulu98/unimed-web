# Database Setup

## Local Commands

```powershell
npm run db:generate
npm run db:migrate
npm run db:seed
npm run db:studio
```

## Seed The Online Database From PowerShell

If `.env` points to local Postgres, clear any stale process variables and then set the online database URL in the same PowerShell session:

```powershell
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
Remove-Item Env:DIRECT_URL -ErrorAction SilentlyContinue
Remove-Item Env:VERIFY_API_SECRET -ErrorAction SilentlyContinue

$env:DATABASE_URL = 'postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require'
$env:SEED_ADMIN_EMAIL = 'admin@example.com'
$env:SEED_ADMIN_PASSWORD = 'replace-with-a-strong-password'

npm run db:check
npm run db:seed
```

Use single quotes around the connection string so PowerShell does not treat `&` or other URL characters as shell syntax.

`npm run db:check` must show your online database host. If it shows `localhost`, PowerShell is not using your online connection string.

## Vercel Build Command

For migrations only:

```bash
npx prisma generate && npx prisma migrate deploy && npm run build
```

For migrations plus idempotent seed data:

```bash
npx prisma generate && npx prisma migrate deploy && npx prisma db seed && npm run build
```

`prisma migrate deploy` only applies files committed under `prisma/migrations`.

## Home Content Tables

Home page CMS settings use two database areas:

- `universities.logo_url` stores the logo/icon shown in the home page member
  universities section.
- `home_contents` stores the editable director section, department cards and
  home page FAQs. The application uses the row where `key = 'home'`.

If the database connection is unavailable, the public home page falls back to
the defaults in `lib/home-content.ts` so visitors still see usable content.
