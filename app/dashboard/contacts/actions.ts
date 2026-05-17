"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const statusValues = new Set(["NEW", "REVIEWED", "ARCHIVED", "SPAM"]);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function addContactNotificationRecipientAction(
  formData: FormData
) {
  await requireDashboardUser();

  const email = normalizeEmail(String(formData.get("email") || ""));

  if (email && email.length <= 160 && emailPattern.test(email)) {
    await prisma.contactNotificationRecipient.upsert({
      where: { email },
      update: {},
      create: { email }
    });

    revalidatePath("/dashboard/contacts");
  }

  redirect("/dashboard/contacts");
}

export async function deleteContactNotificationRecipientAction(
  formData: FormData
) {
  await requireDashboardUser();

  const id = String(formData.get("id") || "").trim();

  if (id) {
    await prisma.contactNotificationRecipient.delete({
      where: { id }
    });

    revalidatePath("/dashboard/contacts");
  }

  redirect("/dashboard/contacts");
}

export async function updateContactSubmissionStatusAction(formData: FormData) {
  await requireDashboardUser();

  const id = String(formData.get("id") || "").trim();
  const status = String(formData.get("status") || "").trim();

  if (id && statusValues.has(status)) {
    await prisma.contactSubmission.update({
      where: { id },
      data: {
        status: status as "NEW" | "REVIEWED" | "ARCHIVED" | "SPAM"
      }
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
  await requireDashboardUser();

  const id = String(formData.get("id") || "").trim();

  if (id) {
    await prisma.contactSubmission.delete({
      where: { id }
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/contacts");
  }

  redirect("/dashboard/contacts");
}
