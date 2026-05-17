import type { Prisma } from "@prisma/client";
import type { AuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type AuditInput = {
  actor: AuthUser;
  action: "CREATE" | "UPDATE" | "DELETE" | "STATUS" | "LOGIN" | "PASSWORD";
  entityType: string;
  entityId?: string | null;
  entityLabel?: string | null;
  summary: string;
  metadata?: Prisma.InputJsonValue;
};

export async function logAuditEvent(input: AuditInput) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: input.actor.id,
        actorName: input.actor.name,
        actorEmail: input.actor.email,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId || null,
        entityLabel: input.entityLabel || null,
        summary: input.summary,
        metadata: input.metadata ?? undefined
      }
    });
  } catch (error) {
    console.error("Failed to write audit log", error);
  }
}
