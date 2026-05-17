"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireDashboardUser } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

export type FinancialYearFormState = {
  values: {
    id?: string;
    label: string;
    startsAt: string;
    endsAt: string;
    sortOrder: string;
    published: boolean;
  };
  error?: string;
};

export async function createFinancialYearAction(
  _previousState: FinancialYearFormState,
  formData: FormData
): Promise<FinancialYearFormState> {
  const actor = await requireDashboardUser();

  const values = getFinancialYearValues(formData);
  const error = validateFinancialYear(values);

  if (error) {
    return {
      values,
      error
    };
  }

  const slug = await buildUniqueSlug(values.label);

  const financialYear = await prisma.financialYear.create({
    data: {
      label: values.label,
      slug,
      startsAt: toUtcDate(values.startsAt, "start"),
      endsAt: toUtcDate(values.endsAt, "end"),
      sortOrder: Number(values.sortOrder || 0),
      published: values.published
    }
  });

  await logAuditEvent({
    actor,
    action: "CREATE",
    entityType: "Financial year",
    entityId: financialYear.id,
    entityLabel: financialYear.label,
    summary: `Created financial year "${financialYear.label}".`
  });

  await revalidateFinancialYearPaths();
  redirect("/dashboard/financial-years");
}

export async function updateFinancialYearAction(
  _previousState: FinancialYearFormState,
  formData: FormData
): Promise<FinancialYearFormState> {
  const actor = await requireDashboardUser();

  const values = getFinancialYearValues(formData);
  const id = String(formData.get("id") || "").trim();

  if (!id) {
    return {
      values,
      error: "Financial year record is missing. Return to the list and try again."
    };
  }

  const error = validateFinancialYear(values);

  if (error) {
    return {
      values: {
        ...values,
        id
      },
      error
    };
  }

  const existing = await prisma.financialYear.findUnique({
    where: { id },
    select: {
      id: true
    }
  });

  if (!existing) {
    return {
      values: {
        ...values,
        id
      },
      error: "Financial year could not be found. It may have been removed."
    };
  }

  const financialYear = await prisma.financialYear.update({
    where: { id },
    data: {
      label: values.label,
      startsAt: toUtcDate(values.startsAt, "start"),
      endsAt: toUtcDate(values.endsAt, "end"),
      sortOrder: Number(values.sortOrder || 0),
      published: values.published
    }
  });

  await logAuditEvent({
    actor,
    action: "UPDATE",
    entityType: "Financial year",
    entityId: financialYear.id,
    entityLabel: financialYear.label,
    summary: `Updated financial year "${financialYear.label}".`
  });

  await revalidateFinancialYearPaths();
  redirect("/dashboard/financial-years");
}

function getFinancialYearValues(
  formData: FormData
): FinancialYearFormState["values"] {
  return {
    label: cleanText(String(formData.get("label") || "")),
    startsAt: String(formData.get("startsAt") || "").trim(),
    endsAt: String(formData.get("endsAt") || "").trim(),
    sortOrder: String(formData.get("sortOrder") || "0").trim(),
    published: formData.get("published") === "on"
  };
}

function validateFinancialYear(values: FinancialYearFormState["values"]) {
  if (values.label.length < 4) {
    return "Enter a financial year label, for example 2026 - 2027.";
  }

  if (!values.startsAt || Number.isNaN(new Date(values.startsAt).getTime())) {
    return "Choose a valid start date.";
  }

  if (!values.endsAt || Number.isNaN(new Date(values.endsAt).getTime())) {
    return "Choose a valid end date.";
  }

  if (toUtcDate(values.endsAt, "end") <= toUtcDate(values.startsAt, "start")) {
    return "The end date must be after the start date.";
  }

  if (
    values.sortOrder &&
    (!/^\d+$/.test(values.sortOrder) || Number(values.sortOrder) > 9999)
  ) {
    return "Sort order must be a number between 0 and 9999.";
  }

  return "";
}

async function buildUniqueSlug(label: string) {
  const baseSlug = slugify(label);
  let slug = baseSlug || "financial-year";
  let suffix = 2;

  while (
    await prisma.financialYear.findUnique({
      where: { slug },
      select: { id: true }
    })
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

async function revalidateFinancialYearPaths() {
  revalidatePath("/");
  revalidatePath("/schemes");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/schemes");
  revalidatePath("/dashboard/financial-years");

  const covers = await prisma.cover.findMany({
    select: {
      slug: true
    }
  });

  for (const cover of covers) {
    revalidatePath(`/schemes/${cover.slug}`);
  }
}

function toUtcDate(value: string, mode: "start" | "end") {
  return new Date(
    mode === "start"
      ? `${value}T00:00:00.000Z`
      : `${value}T23:59:59.999Z`
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90);
}

function cleanText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}
