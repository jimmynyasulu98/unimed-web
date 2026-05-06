import { existsSync } from "node:fs";
import net from "node:net";
import { config as loadEnv } from "dotenv";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

if (!process.env.DATABASE_URL && existsSync(".env")) {
  loadEnv();
}

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const url = new URL(databaseUrl);
const port = Number(url.port || 5432);
const usesAccelerate = databaseUrl.startsWith("prisma+postgres://");

console.log("Database target:");
console.log(
  JSON.stringify(
    {
      protocol: url.protocol,
      host: url.hostname,
      port,
      database: url.pathname.replace(/^\//, ""),
      sslmode: url.searchParams.get("sslmode"),
      hasPassword: Boolean(url.password),
      usesAccelerate,
      isLocalhost: ["localhost", "127.0.0.1", "::1"].includes(url.hostname)
    },
    null,
    2
  )
);

if (usesAccelerate) {
  console.log("Skipping raw TCP check: prisma+postgres URLs connect through Prisma Accelerate, not direct Postgres TCP.");
} else {
  await checkTcp(url.hostname, port);
}

const prisma = createPrismaClient(databaseUrl);

try {
  const result = await prisma.$queryRaw`select current_database() as database, current_schema() as schema, now() as now`;
  console.log("Prisma query OK:");
  console.log(JSON.stringify(result, null, 2));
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
      connectionTimeoutMillis: 30_000
    })
  });
}

function checkTcp(host, portNumber) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port: portNumber });
    const timer = setTimeout(() => {
      socket.destroy();
      reject(new Error(`TCP timeout connecting to ${host}:${portNumber}`));
    }, 10_000);

    socket.once("connect", () => {
      clearTimeout(timer);
      socket.end();
      console.log(`TCP connection OK: ${host}:${portNumber}`);
      resolve();
    });

    socket.once("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
  });
}
