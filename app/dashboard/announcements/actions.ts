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

export type CreateAnnouncementState = {
  values: {
    id?: string;
    title: string;
    category: string;
    excerpt: string;
    content: string;
    imageUrl: string;
    documentUrl: string;
    publishedAt: string;
    featured: boolean;
    published: boolean;
  };
  error?: string;
};

const categoryValues = new Set([
  "NOTICES",
  "SERVICE_PROVIDERS",
  "MEMBER_UPDATES",
  "DOWNLOADS"
]);

export async function createAnnouncementAction(
  _previousState: CreateAnnouncementState,
  formData: FormData
): Promise<CreateAnnouncementState> {
  const actor = await requireDashboardUser();
  const values = getAnnouncementValues(formData);

  const error = validateAnnouncement(values);

  if (error) {
    return {
      values,
      error
    };
  }

  const imageAttachment = await resolveAttachmentField({
    assetType: "image",
    currentValue: String(formData.get("existingImageUrl") || values.imageUrl),
    expectedCategories: ["images"],
    fileField: "imageFile",
    formData,
    label: "announcement image",
    modeField: "imageSource",
    urlField: "imageUrl"
  });

  if (imageAttachment.error) {
    return {
      values,
      error: imageAttachment.error
    };
  }

  const documentAttachment = await resolveAttachmentField({
    assetType: "document",
    currentValue: String(formData.get("existingDocumentUrl") || values.documentUrl),
    fileField: "documentFile",
    formData,
    label: "announcement attachment",
    modeField: "documentSource",
    urlField: "documentUrl"
  });

  if (documentAttachment.error) {
    return {
      values,
      error: documentAttachment.error
    };
  }

  values.imageUrl = imageAttachment.value;
  values.documentUrl = documentAttachment.value;

  const publishedAt = values.publishedAt
    ? new Date(`${values.publishedAt}T00:00:00.000Z`)
    : new Date();
  const slug = await buildUniqueSlug(values.title);

  const announcement = await prisma.announcement.create({
    data: {
      title: values.title,
      slug,
      category: values.category as
        | "NOTICES"
        | "SERVICE_PROVIDERS"
        | "MEMBER_UPDATES"
        | "DOWNLOADS",
      excerpt: values.excerpt,
      content: values.content || null,
      imageUrl: values.imageUrl || null,
      documentUrl: values.documentUrl || null,
      featured: values.featured,
      published: values.published,
      publishedAt
    }
  });

  await logAuditEvent({
    actor,
    action: "CREATE",
    entityType: "Announcement",
    entityId: announcement.id,
    entityLabel: announcement.title,
    summary: `Created announcement "${announcement.title}".`
  });

  revalidateAnnouncementPaths(slug);

  redirect("/dashboard/announcements");
}

export async function updateAnnouncementAction(
  _previousState: CreateAnnouncementState,
  formData: FormData
): Promise<CreateAnnouncementState> {
  const actor = await requireDashboardUser();

  const values = getAnnouncementValues(formData);
  const id = String(formData.get("id") || "").trim();

  if (!id) {
    return {
      values,
      error: "Announcement record is missing. Return to the list and try again."
    };
  }

  const error = validateAnnouncement(values);

  if (error) {
    return {
      values: {
        ...values,
        id
      },
      error
    };
  }

  const imageAttachment = await resolveAttachmentField({
    assetType: "image",
    currentValue: String(formData.get("existingImageUrl") || values.imageUrl),
    expectedCategories: ["images"],
    fileField: "imageFile",
    formData,
    label: "announcement image",
    modeField: "imageSource",
    urlField: "imageUrl"
  });

  if (imageAttachment.error) {
    return {
      values: {
        ...values,
        id
      },
      error: imageAttachment.error
    };
  }

  const documentAttachment = await resolveAttachmentField({
    assetType: "document",
    currentValue: String(formData.get("existingDocumentUrl") || values.documentUrl),
    fileField: "documentFile",
    formData,
    label: "announcement attachment",
    modeField: "documentSource",
    urlField: "documentUrl"
  });

  if (documentAttachment.error) {
    return {
      values: {
        ...values,
        id
      },
      error: documentAttachment.error
    };
  }

  values.imageUrl = imageAttachment.value;
  values.documentUrl = documentAttachment.value;

  const existing = await prisma.announcement.findUnique({
    where: { id },
    select: {
      slug: true,
      title: true
    }
  });

  if (!existing) {
    return {
      values: {
        ...values,
        id
      },
      error: "Announcement could not be found. It may have been removed."
    };
  }

  const publishedAt = values.publishedAt
    ? new Date(`${values.publishedAt}T00:00:00.000Z`)
    : new Date();

  const announcement = await prisma.announcement.update({
    where: { id },
    data: {
      title: values.title,
      category: values.category as
        | "NOTICES"
        | "SERVICE_PROVIDERS"
        | "MEMBER_UPDATES"
        | "DOWNLOADS",
      excerpt: values.excerpt,
      content: values.content || null,
      imageUrl: values.imageUrl || null,
      documentUrl: values.documentUrl || null,
      featured: values.featured,
      published: values.published,
      publishedAt
    }
  });

  await logAuditEvent({
    actor,
    action: "UPDATE",
    entityType: "Announcement",
    entityId: announcement.id,
    entityLabel: announcement.title,
    summary: `Updated announcement "${announcement.title}".`
  });

  revalidateAnnouncementPaths(existing.slug);

  redirect("/dashboard/announcements");
}

export async function deleteAnnouncementAction(formData: FormData) {
  const actor = await requireDashboardUser();

  const id = String(formData.get("id") || "").trim();

  if (!id) {
    redirect("/dashboard/announcements");
  }

  const existing = await prisma.announcement.findUnique({
    where: { id },
    select: {
      slug: true,
      title: true
    }
  });

  if (existing) {
    await prisma.announcement.delete({
      where: { id }
    });

    await logAuditEvent({
      actor,
      action: "DELETE",
      entityType: "Announcement",
      entityId: id,
      entityLabel: existing.title,
      summary: `Deleted announcement "${existing.title}".`
    });

    revalidateAnnouncementPaths(existing.slug);
  }

  redirect("/dashboard/announcements");
}

function getAnnouncementValues(formData: FormData): CreateAnnouncementState["values"] {
  return {
    title: cleanText(String(formData.get("title") || "")),
    category: String(formData.get("category") || "NOTICES"),
    excerpt: cleanText(String(formData.get("excerpt") || "")),
    content: cleanMultilineText(String(formData.get("content") || "")),
    imageUrl: cleanUrlLikeValue(String(formData.get("imageUrl") || "")),
    documentUrl: cleanUrlLikeValue(String(formData.get("documentUrl") || "")),
    publishedAt: String(formData.get("publishedAt") || ""),
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on"
  };
}

function revalidateAnnouncementPaths(slug: string) {
  revalidatePath("/");
  revalidatePath("/announcements");
  revalidatePath(`/announcements/${slug}`);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/announcements");
}

function validateAnnouncement(values: CreateAnnouncementState["values"]) {
  if (values.title.length < 5) {
    return "Enter an announcement title with at least 5 characters.";
  }

  if (!categoryValues.has(values.category)) {
    return "Choose a valid announcement category.";
  }

  if (values.excerpt.length < 20) {
    return "Enter an excerpt with at least 20 characters.";
  }

  if (values.content && values.content.length < 30) {
    return "If content is provided, it should be at least 30 characters.";
  }

  if (values.publishedAt && Number.isNaN(new Date(values.publishedAt).getTime())) {
    return "Choose a valid publish date.";
  }

  if (values.imageUrl && !isSafeUrlOrPath(values.imageUrl)) {
    return "Image URL must be a relative path or an http/https URL.";
  }

  if (values.documentUrl && !isSafeUrlOrPath(values.documentUrl)) {
    return "Attachment URL must be a relative path or an http/https URL.";
  }

  return "";
}

async function buildUniqueSlug(title: string) {
  const baseSlug = slugify(title);
  let slug = baseSlug || "announcement";
  let suffix = 2;

  while (
    await prisma.announcement.findUnique({
      where: { slug },
      select: { id: true }
    })
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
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
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}
