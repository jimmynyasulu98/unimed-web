"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logAuditEvent } from "@/lib/audit";
import { requireDashboardUser } from "@/lib/auth";
import {
  ABOUT_BENEFIT_ICON_VALUES,
  normalizeAboutBenefitIcon,
  type AboutBenefitIcon
} from "@/lib/about-benefit-icons";
import { prisma } from "@/lib/prisma";

export type AboutBenefitFormState = {
  values: {
    id?: string;
    title: string;
    text: string;
    icon: AboutBenefitIcon;
    sortOrder: string;
    published: boolean;
  };
  error?: string;
};

export async function createAboutBenefitAction(
  _previousState: AboutBenefitFormState,
  formData: FormData
): Promise<AboutBenefitFormState> {
  const actor = await requireDashboardUser();
  const values = getAboutBenefitValues(formData);
  const error = validateAboutBenefit(values);

  if (error) {
    return { values, error };
  }

  const benefit = await prisma.aboutBenefit.create({
    data: {
      title: values.title,
      text: values.text,
      icon: values.icon,
      sortOrder: Number(values.sortOrder || 0),
      published: values.published
    }
  });

  await logAuditEvent({
    actor,
    action: "CREATE",
    entityType: "AboutBenefit",
    entityId: benefit.id,
    entityLabel: benefit.title,
    summary: `Created about benefit "${benefit.title}".`
  });

  revalidateAboutBenefitPaths();
  redirect("/dashboard/about-benefits");
}

export async function updateAboutBenefitAction(
  _previousState: AboutBenefitFormState,
  formData: FormData
): Promise<AboutBenefitFormState> {
  const actor = await requireDashboardUser();
  const values = getAboutBenefitValues(formData);
  const id = String(formData.get("id") || "").trim();

  if (!id) {
    return {
      values,
      error: "Benefit record is missing. Return to the list and try again."
    };
  }

  const error = validateAboutBenefit(values);

  if (error) {
    return {
      values: {
        ...values,
        id
      },
      error
    };
  }

  const existing = await prisma.aboutBenefit.findUnique({
    where: { id },
    select: { title: true }
  });

  if (!existing) {
    return {
      values: {
        ...values,
        id
      },
      error: "Benefit could not be found. It may have been removed."
    };
  }

  const benefit = await prisma.aboutBenefit.update({
    where: { id },
    data: {
      title: values.title,
      text: values.text,
      icon: values.icon,
      sortOrder: Number(values.sortOrder || 0),
      published: values.published
    }
  });

  await logAuditEvent({
    actor,
    action: "UPDATE",
    entityType: "AboutBenefit",
    entityId: benefit.id,
    entityLabel: benefit.title,
    summary: `Updated about benefit "${benefit.title}".`
  });

  revalidateAboutBenefitPaths();
  redirect("/dashboard/about-benefits");
}

export async function deleteAboutBenefitAction(formData: FormData) {
  const actor = await requireDashboardUser();
  const id = String(formData.get("id") || "").trim();

  if (!id) {
    redirect("/dashboard/about-benefits");
  }

  const existing = await prisma.aboutBenefit.findUnique({
    where: { id },
    select: { title: true }
  });

  if (existing) {
    await prisma.aboutBenefit.delete({
      where: { id }
    });

    await logAuditEvent({
      actor,
      action: "DELETE",
      entityType: "AboutBenefit",
      entityId: id,
      entityLabel: existing.title,
      summary: `Deleted about benefit "${existing.title}".`
    });

    revalidateAboutBenefitPaths();
  }

  redirect("/dashboard/about-benefits");
}

function getAboutBenefitValues(
  formData: FormData
): AboutBenefitFormState["values"] {
  return {
    title: cleanText(String(formData.get("title") || "")),
    text: cleanText(String(formData.get("text") || "")),
    icon: normalizeAboutBenefitIcon(String(formData.get("icon") || "")),
    sortOrder: String(formData.get("sortOrder") || "0").trim(),
    published: formData.get("published") === "on"
  };
}

function validateAboutBenefit(values: AboutBenefitFormState["values"]) {
  if (values.title.length < 3) {
    return "Enter a title with at least 3 characters.";
  }

  if (values.text.length < 10) {
    return "Enter a description with at least 10 characters.";
  }

  if (!ABOUT_BENEFIT_ICON_VALUES.includes(values.icon)) {
    return "Choose a valid icon.";
  }

  if (
    values.sortOrder &&
    (!/^\d+$/.test(values.sortOrder) || Number(values.sortOrder) > 9999)
  ) {
    return "Sort order must be a number between 0 and 9999.";
  }

  return "";
}

function revalidateAboutBenefitPaths() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/about-benefits");
}

function cleanText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}
