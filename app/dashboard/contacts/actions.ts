"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireDashboardUser } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

const statusValues = new Set(["NEW", "REVIEWED", "ARCHIVED", "SPAM"]);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function addContactNotificationRecipientAction(
  formData: FormData
) {
  const actor = await requireDashboardUser();

  const email = normalizeEmail(String(formData.get("email") || ""));

  if (email && email.length <= 160 && emailPattern.test(email)) {
    const recipient = await prisma.contactNotificationRecipient.upsert({
      where: { email },
      update: {},
      create: { email }
    });

    await logAuditEvent({
      actor,
      action: "CREATE",
      entityType: "Contact copy recipient",
      entityId: recipient.id,
      entityLabel: recipient.email,
      summary: `Added ${recipient.email} as a contact form copy recipient.`
    });

    revalidatePath("/dashboard/contacts");
  }

  redirect("/dashboard/contacts");
}

export async function deleteContactNotificationRecipientAction(
  formData: FormData
) {
  const actor = await requireDashboardUser();

  const id = String(formData.get("id") || "").trim();

  if (id) {
    const existing = await prisma.contactNotificationRecipient.findUnique({
      where: { id },
      select: { email: true }
    });

    await prisma.contactNotificationRecipient.delete({
      where: { id }
    });

    if (existing) {
      await logAuditEvent({
        actor,
        action: "DELETE",
        entityType: "Contact copy recipient",
        entityId: id,
        entityLabel: existing.email,
        summary: `Removed ${existing.email} from contact form copy recipients.`
      });
    }

    revalidatePath("/dashboard/contacts");
  }

  redirect("/dashboard/contacts");
}

export async function updateContactSubmissionStatusAction(formData: FormData) {
  const actor = await requireDashboardUser();

  const id = String(formData.get("id") || "").trim();
  const status = String(formData.get("status") || "").trim();

  if (id && statusValues.has(status)) {
    const message = await prisma.contactSubmission.update({
      where: { id },
      data: {
        status: status as "NEW" | "REVIEWED" | "ARCHIVED" | "SPAM"
      },
      select: {
        id: true,
        subject: true,
        email: true
      }
    });

    await logAuditEvent({
      actor,
      action: "STATUS",
      entityType: "Contact message",
      entityId: message.id,
      entityLabel: message.subject,
      summary: `Marked contact message "${message.subject}" from ${message.email} as ${status.toLowerCase()}.`
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/contacts");
  }

  redirect("/dashboard/contacts");
}

function normalizeEmail(value: string) {
  return value
    .normalize("NFKC")
    .replace(/\s+/g, "")
    .trim()
    .toLowerCase();
}

export async function deleteContactSubmissionAction(formData: FormData) {
  const actor = await requireDashboardUser();

  const id = String(formData.get("id") || "").trim();

  if (id) {
    const existing = await prisma.contactSubmission.findUnique({
      where: { id },
      select: {
        subject: true,
        email: true
      }
    });

    await prisma.contactSubmission.delete({
      where: { id }
    });

    if (existing) {
      await logAuditEvent({
        actor,
        action: "DELETE",
        entityType: "Contact message",
        entityId: id,
        entityLabel: existing.subject,
        summary: `Deleted contact message "${existing.subject}" from ${existing.email}.`
      });
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/contacts");
  }

  redirect("/dashboard/contacts");
}
