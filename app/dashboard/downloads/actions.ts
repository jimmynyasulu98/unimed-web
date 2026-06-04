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

export type DownloadFormState = {
  values: {
    id?: string;
    title: string;
    category: string;
    description: string;
    fileType: string;
    href: string;
    sortOrder: string;
    published: boolean;
  };
  error?: string;
};

const categoryValues = new Set([
  "MEMBER_GUIDES",
  "REGISTRATION",
  "CLAIMS",
  "PROVIDER_LISTS",
  "REPORTS",
  "POLICIES",
  "NEWSLETTERS"
]);

export async function createDownloadAction(
  _previousState: DownloadFormState,
  formData: FormData
): Promise<DownloadFormState> {
  const actor = await requireDashboardUser();

  const values = getDownloadValues(formData);
  const error = validateDownload(values, { validateHref: false });

  if (error) {
    return {
      values,
      error
    };
  }

  const attachment = await resolveAttachmentField({
    assetType: "document",
    fileField: "downloadFile",
    formData,
    label: "download file",
    modeField: "downloadSource",
    required: true,
    urlField: "href"
  });

  if (attachment.error) {
    return {
      values,
      error: attachment.error
    };
  }

  values.href = attachment.value;
  values.fileType = getDownloadFileType(values.fileType, attachment.value);

  const slug = await buildUniqueSlug(values.title);

  const download = await prisma.download.create({
    data: {
      title: values.title,
      slug,
      description: values.description,
      category: values.category as
        | "MEMBER_GUIDES"
        | "REGISTRATION"
        | "CLAIMS"
        | "PROVIDER_LISTS"
        | "REPORTS"
        | "POLICIES"
        | "NEWSLETTERS",
      fileType: values.fileType,
      href: values.href,
      sortOrder: Number(values.sortOrder || 0),
      published: values.published
    }
  });

  await logAuditEvent({
    actor,
    action: "CREATE",
    entityType: "Download",
    entityId: download.id,
    entityLabel: download.title,
    summary: `Created download "${download.title}".`
  });

  revalidateDownloadPaths(slug);
  redirect("/dashboard/downloads");
}

export async function updateDownloadAction(
  _previousState: DownloadFormState,
  formData: FormData
): Promise<DownloadFormState> {
  const actor = await requireDashboardUser();

  const values = getDownloadValues(formData);
  const id = String(formData.get("id") || "").trim();

  if (!id) {
    return {
      values,
      error: "Download record is missing. Return to the list and try again."
    };
  }

  const error = validateDownload(values, { validateHref: false });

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
    currentValue: String(formData.get("existingHref") || values.href),
    fileField: "downloadFile",
    formData,
    label: "download file",
    modeField: "downloadSource",
    required: true,
    urlField: "href"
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

  values.href = attachment.value;
  values.fileType = getDownloadFileType(values.fileType, attachment.value);

  const existing = await prisma.download.findUnique({
    where: { id },
    select: {
      slug: true
    }
  });

  if (!existing) {
    return {
      values: {
        ...values,
        id
      },
      error: "Download could not be found. It may have been removed."
    };
  }

  const download = await prisma.download.update({
    where: { id },
    data: {
      title: values.title,
      description: values.description,
      category: values.category as
        | "MEMBER_GUIDES"
        | "REGISTRATION"
        | "CLAIMS"
        | "PROVIDER_LISTS"
        | "REPORTS"
        | "POLICIES"
        | "NEWSLETTERS",
      fileType: values.fileType,
      href: values.href,
      sortOrder: Number(values.sortOrder || 0),
      published: values.published
    }
  });

  await logAuditEvent({
    actor,
    action: "UPDATE",
    entityType: "Download",
    entityId: download.id,
    entityLabel: download.title,
    summary: `Updated download "${download.title}".`
  });

  revalidateDownloadPaths(existing.slug);
  redirect("/dashboard/downloads");
}

export async function deleteDownloadAction(formData: FormData) {
  const actor = await requireDashboardUser();

  const id = String(formData.get("id") || "").trim();

  if (!id) {
    redirect("/dashboard/downloads");
  }

  const existing = await prisma.download.findUnique({
    where: { id },
    select: {
      slug: true,
      title: true
    }
  });

  if (existing) {
    await prisma.download.delete({
      where: { id }
    });

    await logAuditEvent({
      actor,
      action: "DELETE",
      entityType: "Download",
      entityId: id,
      entityLabel: existing.title,
      summary: `Deleted download "${existing.title}".`
    });

    revalidateDownloadPaths(existing.slug);
  }

  redirect("/dashboard/downloads");
}

function getDownloadValues(formData: FormData): DownloadFormState["values"] {
  return {
    title: cleanText(String(formData.get("title") || "")),
    category: String(formData.get("category") || "MEMBER_GUIDES"),
    description: cleanText(String(formData.get("description") || "")),
    fileType: cleanText(String(formData.get("fileType") || "PDF")).toUpperCase(),
    href: cleanUrlLikeValue(String(formData.get("href") || "")),
    sortOrder: String(formData.get("sortOrder") || "0").trim(),
    published: formData.get("published") === "on"
  };
}

function validateDownload(
  values: DownloadFormState["values"],
  options: { validateHref?: boolean } = {}
) {
  const validateHref = options.validateHref ?? true;

  if (values.title.length < 3) {
    return "Enter a document title with at least 3 characters.";
  }

  if (!categoryValues.has(values.category)) {
    return "Choose a valid download category.";
  }

  if (values.description.length < 10) {
    return "Enter a description with at least 10 characters.";
  }

  if (values.fileType && values.fileType.length > 12) {
    return "Enter a short file type such as PDF, DOCX or XLSX.";
  }

  if (validateHref && !values.href) {
    return "Enter the document URL or storage path.";
  }

  if (validateHref && !isSafeUrlOrPath(values.href)) {
    return "Document URL must be a relative path or an http/https URL.";
  }

  if (
    values.sortOrder &&
    (!/^\d+$/.test(values.sortOrder) || Number(values.sortOrder) > 9999)
  ) {
    return "Sort order must be a number between 0 and 9999.";
  }

  return "";
}

async function buildUniqueSlug(title: string) {
  const baseSlug = slugify(title);
  let slug = baseSlug || "download";
  let suffix = 2;

  while (
    await prisma.download.findUnique({
      where: { slug },
      select: { id: true }
    })
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

function revalidateDownloadPaths(slug: string) {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/downloads");
  revalidatePath("/service-providers");
  revalidatePath(`/download/${slug}`);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/downloads");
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

function getDownloadFileType(fileType: string, href: string) {
  if (fileType) {
    return fileType;
  }

  const extension = href.split("?")[0]?.split(".").pop();

  return extension ? extension.slice(0, 12).toUpperCase() : "FILE";
}
