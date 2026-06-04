import { prisma } from "@/lib/prisma";

export async function closeExpiredVacancies() {
  const today = new Date();
  const todayStartUtc = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  );

  await prisma.vacancy.updateMany({
    where: {
      status: "OPEN",
      closingDate: {
        lt: todayStartUtc
      }
    },
    data: {
      status: "CLOSED"
    }
  });
}
