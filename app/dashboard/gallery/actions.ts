"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireDashboardUser } from "@/lib/auth";
import { resolveStorageUrl } from "@/lib/infrastructure-config";
import { prisma } from "@/lib/prisma";

export type GalleryFormState = {
  values: {
    id?: string;
    title: string;
    category: string;
    description: string;
    imageUrl: string;
    altText: string;
    location: string;
    startsAt: string;
    featured: boolean;
    published: boolean;
  };
  error?: string;
};

const categoryValues = new Set([
  "MEMBER_SERVICES",
  "STUDENT_COVER",
  "RETIREES",
  "EVENTS",
  "OFFICE",
  "SCHEME_ACTIVITIES",
  "UNIVERSITY_OUTREACH"
]);

export async function createGalleryItemAction(
  _previousState: GalleryFormState,
  formData: FormData
): Promise<GalleryFormState> {
  await requireDashboardUser();

  const values = getGalleryValues(formData);
  const error = validateGalleryItem(values);

  if (error) {
    return {
      values,
      error
    };
  }

  const slug = await buildUniqueSlug(values.title);

  await prisma.event.create({
    data: {
      title: values.title,
      slug,
      category: values.category as
        | "MEMBER_SERVICES"
        | "STUDENT_COVER"
        | "RETIREES"
        | "EVENTS"
        | "OFFICE"
        | "SCHEME_ACTIVITIES"
        | "UNIVERSITY_OUTREACH",
      description: values.description || null,
      imageUrl: resolveStorageUrl(values.imageUrl, "image"),
      altText: values.altText || values.title,
      location: values.location || null,
      startsAt: new Date(`${values.startsAt}T00:00:00.000Z`),
      featured: values.featured,
      published: values.published
    }
  });

  revalidateGalleryPaths();
  redirect("/dashboard/gallery");
}

export async function updateGalleryItemAction(
  _previousState: GalleryFormState,
  formData: FormData
): Promise<GalleryFormState> {
  await requireDashboardUser();

  const values = getGalleryValues(formData);
  const id = String(formData.get("id") || "").trim();

  if (!id) {
    return {
      values,
      error: "Gallery record is missing. Return to the list and try again."
    };
  }

  const error = validateGalleryItem(values);

  if (error) {
    return {
      values: {
        ...values,
        id
      },
      error
    };
  }

  const existing = await prisma.event.findUnique({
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
      error: "Gallery item could not be found. It may have been removed."
    };
  }

  await prisma.event.update({
    where: { id },
    data: {
      title: values.title,
      category: values.category as
        | "MEMBER_SERVICES"
        | "STUDENT_COVER"
        | "RETIREES"
        | "EVENTS"
        | "OFFICE"
        | "SCHEME_ACTIVITIES"
        | "UNIVERSITY_OUTREACH",
      description: values.description || null,
      imageUrl: resolveStorageUrl(values.imageUrl, "image"),
      altText: values.altText || values.title,
      location: values.location || null,
      startsAt: new Date(`${values.startsAt}T00:00:00.000Z`),
      featured: values.featured,
      published: values.published
    }
  });

  revalidateGalleryPaths();
  redirect("/dashboard/gallery");
}

export async function deleteGalleryItemAction(formData: FormData) {
  await requireDashboardUser();

  const id = String(formData.get("id") || "").trim();

  if (!id) {
    redirect("/dashboard/gallery");
  }

  await prisma.event
    .delete({
      where: { id }
    })
    .catch(() => null);

  revalidateGalleryPaths();
  redirect("/dashboard/gallery");
}

function getGalleryValues(formData: FormData): GalleryFormState["values"] {
  return {
    title: cleanText(String(formData.get("title") || "")),
    category: String(formData.get("category") || "EVENTS"),
    description: cleanText(String(formData.get("description") || "")),
    imageUrl: cleanUrlLikeValue(String(formData.get("imageUrl") || "")),
    altText: cleanText(String(formData.get("altText") || "")),
    location: cleanText(String(formData.get("location") || "")),
    startsAt: String(formData.get("startsAt") || ""),
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on"
  };
}

function validateGalleryItem(values: GalleryFormState["values"]) {
  if (values.title.length < 3) {
    return "Enter a gallery title with at least 3 characters.";
  }

  if (!categoryValues.has(values.category)) {
    return "Choose a valid gallery category.";
  }

  if (!values.imageUrl) {
    return "Enter the image URL or storage path.";
  }

  if (!isSafeUrlOrPath(values.imageUrl)) {
    return "Image URL must be a relative path or an http/https URL.";
  }

  if (!values.startsAt || Number.isNaN(new Date(values.startsAt).getTime())) {
    return "Choose a valid gallery date.";
  }

  return "";
}

async function buildUniqueSlug(title: string) {
  const baseSlug = slugify(title);
  let slug = baseSlug || "gallery-item";
  let suffix = 2;

  while (
    await prisma.event.findUnique({
      where: { slug },
      select: { id: true }
    })
  ) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

function revalidateGalleryPaths() {
  revalidatePath("/");
  revalidatePath("/gallery");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/gallery");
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

function cleanUrlLikeValue(value: string) {
  return value.trim().replace(/\s/g, "%20");
}

function isSafeUrlOrPath(value: string) {
  if (value.startsWith("/")) {
    return !value.startsWith("//");
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return !value.includes(":");
  }
}
