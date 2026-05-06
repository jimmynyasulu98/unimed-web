import { existsSync } from "node:fs";
import { config as loadEnv } from "dotenv";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

if (!process.env.DATABASE_URL && existsSync(".env")) {
  loadEnv();
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set.");
}

const prisma = createPrismaClient(databaseUrl);

try {
  console.log(`Database target: ${describeDatabaseUrl(databaseUrl)}`);

  const rows = await prisma.financialYear.findMany({
    orderBy: [
      {
        startsAt: "desc"
      },
      {
        endsAt: "desc"
      },
      {
        sortOrder: "desc"
      }
    ],
    select: {
      label: true,
      slug: true,
      startsAt: true,
      endsAt: true,
      sortOrder: true,
      published: true
    }
  });

  console.table(
    rows.map((row) => ({
      label: row.label,
      slug: row.slug,
      startsAt: row.startsAt.toISOString(),
      endsAt: row.endsAt.toISOString(),
      sortOrder: row.sortOrder,
      published: row.published
    }))
  );

  const selected =
    rows.find((row) => row.published) ||
    rows[0] ||
    null;

  console.log(
    selected
      ? `Selected by app: ${selected.label} (${selected.slug})`
      : "Selected by app: none; route will show 'Financial year not configured'"
  );
} finally {
  await prisma.$disconnect();
}

function createPrismaClient(value) {
  if (value.startsWith("prisma+postgres://")) {
    return new PrismaClient({
      accelerateUrl: value
    });
  }

  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString: value,
      connectionTimeoutMillis: 30_000,
      idleTimeoutMillis: 10_000,
      max: 1
    })
  });
}

function describeDatabaseUrl(value) {
  try {
    const url = new URL(value);
    return `${url.protocol}//${url.hostname}:${url.port || "5432"}${url.pathname}`;
  } catch {
    return "unparseable DATABASE_URL";
  }
}
