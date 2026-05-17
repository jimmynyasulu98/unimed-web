"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireDashboardUser } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import {
  cleanUrlLikeValue,
  isSafeUrlOrPath,
  resolveAttachmentField
} from "@/lib/dashboard-attachments";
import { prisma } from "@/lib/prisma";

export type VacancyFormState = {
  values: {
    id?: string;
    title: string;
    summary: string;
    description: string;
    department: string;
    location: string;
    employmentType: string;
    applicationUrl: string;
    documentUrl: string;
    closingDate: string;
    publishedAt: string;
    status: string;
  };
  error?: string;
};

const statusValues = new Set(["DRAFT", "OPEN", "CLOSED", "CANCELLED"]);

export async function createVacancyAction(
  _previousState: VacancyFormState,
  formData: FormData
): Promise<VacancyFormState> {
  const actor = await requireDashboardUser();

  const values = getVacancyValues(formData);
  const error = validateVacancy(values);

  if (error) {
    return { values, error };
  }

  const attachment = await resolveAttachmentField({
    assetType: "document",
    fileField: "noticeFile",
    formData,
    label: "vacancy notice",
    modeField: "noticeSource",
    required: false,
    urlField: "documentUrl"
  });

  if (attachment.error) {
    return {
      values,
      error: attachment.error
    };
  }

  values.documentUrl = attachment.value;
  const slug = await buildUniqueSlug(values.title);
  const status = normalizeStatus(values.status);

  const vacancy = await prisma.vacancy.create({
    data: {
      title: values.title,
      slug,
      summary: values.summary,
      description: optionalText(values.description),
      department: optionalText(values.department),
      location: optionalText(values.location),
      employmentType: optionalText(values.employmentType),
      applicationUrl: optionalText(values.applicationUrl),
      documentUrl: optionalText(values.documentUrl),
      closingDate: parseOptionalDate(values.closingDate),
      publishedAt: getPublishedAt(status, values.publishedAt),
      status
    }
  });

  await logAuditEvent({
    actor,
    action: "CREATE",
    entityType: "Vacancy",
    entityId: vacancy.id,
    entityLabel: vacancy.title,
    summary: `Created vacancy "${vacancy.title}".`
  });

  revalidateVacancyPaths(slug);
  redirect("/dashboard/vacancies");
}

export async function updateVacancyAction(
  _previousState: VacancyFormState,
  formData: FormData
): Promise<VacancyFormState> {
  const actor = await requireDashboardUser();

  const values = getVacancyValues(formData);
  const id = String(formData.get("id") || "").trim();

  if (!id) {
    return {
      values,
      error: "Vacancy record is missing. Return to the list and try again."
    };
  }

  const error = validateVacancy(values);

  if (error) {
    return {
      values: {
        ...values,
        id
      },
      error
    };
  }

  const attachment = await resolveAttachmentField({
    assetType: "document",
    currentValue: String(formData.get("existingDocumentUrl") || values.documentUrl),
    fileField: "noticeFile",
    formData,
    label: "vacancy notice",
    modeField: "noticeSource",
    required: false,
    urlField: "documentUrl"
  });

  if (attachment.error) {
    return {
      values: {
        ...values,
        id
      },
      error: attachment.error
    };
  }

  values.documentUrl = attachment.value;

  const existing = await prisma.vacancy.findUnique({
    where: { id },
    select: {
      publishedAt: true,
      slug: true
    }
  });

  if (!existing) {
    return {
      values: {
        ...values,
        id
      },
      error: "Vacancy could not be found. It may have been removed."
    };
  }

  const status = normalizeStatus(values.status);

  const vacancy = await prisma.vacancy.update({
    where: { id },
    data: {
      title: values.title,
      summary: values.summary,
      description: optionalText(values.description),
      department: optionalText(values.department),
      location: optionalText(values.location),
      employmentType: optionalText(values.employmentType),
      applicationUrl: optionalText(values.applicationUrl),
      documentUrl: optionalText(values.documentUrl),
      closingDate: parseOptionalDate(values.closingDate),
      publishedAt: getPublishedAt(status, values.publishedAt, existing.publishedAt),
      status
    }
  });

  await logAuditEvent({
    actor,
    action: "UPDATE",
    entityType: "Vacancy",
    entityId: vacancy.id,
    entityLabel: vacancy.title,
    summary: `Updated vacancy "${vacancy.title}".`
  });

  revalidateVacancyPaths(existing.slug);
  redirect("/dashboard/vacancies");
}

export async function deleteVacancyAction(formData: FormData) {
  const actor = await requireDashboardUser();

  const id = String(formData.get("id") || "").trim();

  if (!id) {
    redirect("/dashboard/vacancies");
  }

  const existing = await prisma.vacancy.findUnique({
    where: { id },
    select: {
      slug: true,
      title: true
    }
  });

  if (existing) {
    await prisma.vacancy.delete({
      where: { id }
    });

    await logAuditEvent({
      actor,
      action: "DELETE",
      entityType: "Vacancy",
      entityId: id,
      entityLabel: existing.title,
      summary: `Deleted vacancy "${existing.title}".`
    });

    revalidateVacancyPaths(existing.slug);
  }

  redirect("/dashboard/vacancies");
}

function getVacancyValues(formData: FormData): VacancyFormState["values"] {
  return {
    title: cleanText(String(formData.get("title") || "")),
    summary: cleanText(String(formData.get("summary") || "")),
    description: cleanMultilineText(String(formData.get("description") || "")),
    department: cleanText(String(formData.get("department") || "")),
    location: cleanText(String(formData.get("location") || "")),
    employmentType: cleanText(String(formData.get("employmentType") || "")),
    applicationUrl: cleanUrlLikeValue(String(formData.get("applicationUrl") || "")),
    documentUrl: cleanUrlLikeValue(String(formData.get("documentUrl") || "")),
    closingDate: String(formData.get("closingDate") || "").trim(),
    publishedAt: String(formData.get("publishedAt") || "").trim(),
    status: String(formData.get("status") || "DRAFT")
  };
}

function validateVacancy(values: VacancyFormState["values"]) {
  if (values.title.length < 3) {
    return "Enter a vacancy title with at least 3 characters.";
  }

  if (values.summary.length < 10) {
    return "Enter a summary with at least 10 characters.";
  }

  if (values.description && values.description.length < 10) {
    return "Enter a fuller description or leave it blank.";
  }

  if (!statusValues.has(values.status)) {
    return "Choose a valid vacancy status.";
  }

  if (values.applicationUrl && !isSafeUrlOrPath(values.applicationUrl)) {
    return "Application URL must be a relative path or an http/https URL.";
  }

  if (values.documentUrl && !isSafeUrlOrPath(values.documentUrl)) {
    return "Notice URL must be a relative path or an http/https URL.";
  }

  if (values.closingDate && !isValidInputDate(values.closingDate)) {
    return "Choose a valid closing date.";
  }

  if (values.publishedAt && !isValidInputDate(values.publishedAt)) {
    return "Choose a valid published date.";
  }

  return "";
}

async function buildUniqueSlug(title: string) {
  const baseSlug = slugify(title);
  let slug = baseSlug || "vacancy";
  let suffix = 2;

  while (
    await prisma.vacancy.findUnique({
      where: { slug },
      select: { id: true }
    })
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

function revalidateVacancyPaths(slug: string) {
  revalidatePath("/");
  revalidatePath("/vacancies");
  revalidatePath(`/vacancies#${slug}`);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/vacancies");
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

function cleanMultilineText(value: string) {
  return value
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => cleanText(line))
    .join("\n")
    .trim();
}

function optionalText(value: string) {
  return value.trim() || null;
}

function normalizeStatus(value: string) {
  if (value === "OPEN" || value === "CLOSED" || value === "CANCELLED") {
    return value;
  }

  return "DRAFT";
}

function parseOptionalDate(value: string) {
  if (!value) {
    return null;
  }

  return new Date(`${value}T00:00:00.000Z`);
}

function getPublishedAt(
  status: ReturnType<typeof normalizeStatus>,
  value: string,
  fallback?: Date | null
) {
  if (value) {
    return parseOptionalDate(value);
  }

  if (status === "OPEN") {
    return fallback || new Date();
  }

  return fallback || null;
}

function isValidInputDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return !Number.isNaN(date.getTime());
}
