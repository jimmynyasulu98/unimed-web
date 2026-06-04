import { PrismaClient } from "@prisma/client";
import { createPrismaClient } from "@/lib/create-prisma-client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma = isCurrentPrismaClient(globalForPrisma.prisma)
  ? globalForPrisma.prisma
  : createPrismaClient({
    databaseUrl: process.env.DATABASE_URL,
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"]
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

function isCurrentPrismaClient(
  client: PrismaClient | undefined
): client is PrismaClient {
  if (!client) {
    return false;
  }

  return (
    "passwordResetToken" in client &&
    "contactNotificationRecipient" in client &&
    "auditLog" in client
  );
}
