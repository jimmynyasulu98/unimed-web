"use server";

import { revalidatePath } from "next/cache";
import {
  importUploadZip,
  isUploadCategory,
  saveUploadedFile,
  type UploadCategory
} from "@/lib/local-storage";
import { requireDashboardUser } from "@/lib/auth";

export type UploadActionState = {
  status?: "success";
  message?: string;
  publicUrl?: string;
  error?: string;
};

export type ImportZipActionState = {
  status?: "success";
  message?: string;
  error?: string;
};

export async function uploadFileAction(
  _previousState: UploadActionState,
  formData: FormData
): Promise<UploadActionState> {
  await requireDashboardUser();

  const file = formData.get("file");

  if (!(file instanceof File)) {
    return {
      error: "Choose a file to upload."
    };
  }

  try {
    const upload = await saveUploadedFile(file);

    revalidatePath("/dashboard/storage");

    return {
      status: "success",
      message: `${upload.fileName} was stored in ${upload.category}.`,
      publicUrl: upload.publicUrl
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "The file could not be uploaded."
    };
  }
}

export async function importZipAction(
  _previousState: ImportZipActionState,
  formData: FormData
): Promise<ImportZipActionState> {
  await requireDashboardUser();

  const category = String(formData.get("category") || "");
  const file = formData.get("zipFile");

  if (!isUploadCategory(category)) {
    return {
      error: "Choose a valid upload folder."
    };
  }

  if (!(file instanceof File)) {
    return {
      error: "Choose a zip file to import."
    };
  }

  try {
    const imported = await importUploadZip(category as UploadCategory, file);

    revalidatePath("/dashboard/storage");

    return {
      status: "success",
      message: `Imported ${imported} file${imported === 1 ? "" : "s"} into ${category}.`
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "The zip file could not be imported."
    };
  }
}
