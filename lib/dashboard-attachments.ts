import {
  saveUploadedFile,
  type StoredUpload,
  type UploadCategory
} from "@/lib/local-storage";
import {
  resolveStorageUrl,
  type StorageAssetType
} from "@/lib/infrastructure-config";

type AttachmentMode = "link" | "upload";

type ResolveAttachmentOptions = {
  assetType: StorageAssetType;
  currentValue?: string;
  fileField: string;
  formData: FormData;
  label: string;
  modeField: string;
  required?: boolean;
  urlField: string;
  expectedCategories?: UploadCategory[];
};

export type ResolvedAttachment = {
  error?: string;
  upload?: StoredUpload;
  value: string;
};

export async function resolveAttachmentField({
  assetType,
  currentValue = "",
  expectedCategories,
  fileField,
  formData,
  label,
  modeField,
  required = false,
  urlField
}: ResolveAttachmentOptions): Promise<ResolvedAttachment> {
  const mode = normalizeAttachmentMode(String(formData.get(modeField) || ""));
  const urlValue = cleanUrlLikeValue(String(formData.get(urlField) || ""));
  const file = formData.get(fileField);
  const hasUploadedFile = file instanceof File && file.size > 0;

  if (mode === "upload" || hasUploadedFile) {
    if (!hasUploadedFile) {
      return required
        ? { value: currentValue, error: `Upload a ${label}.` }
        : { value: currentValue };
    }

    try {
      const upload = await saveUploadedFile(file);

      if (
        expectedCategories?.length &&
        !expectedCategories.includes(upload.category)
      ) {
        return {
          value: currentValue,
          error: `${label} must be a ${formatExpectedCategories(expectedCategories)} file.`
        };
      }

      return {
        upload,
        value: upload.publicUrl
      };
    } catch (error) {
      return {
        value: currentValue,
        error:
          error instanceof Error
            ? error.message
            : `${label} could not be uploaded.`
      };
    }
  }

  if (!urlValue) {
    return required
      ? { value: currentValue, error: `Enter a ${label} URL or upload a file.` }
      : { value: "" };
  }

  if (!isSafeUrlOrPath(urlValue)) {
    return {
      value: urlValue,
      error: `${label} URL must be a relative path or an http/https URL.`
    };
  }

  return {
    value: resolveStorageUrl(urlValue, assetType)
  };
}

export function cleanUrlLikeValue(value: string) {
  return value.trim().replace(/\s/g, "%20");
}

export function isSafeUrlOrPath(value: string) {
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

function normalizeAttachmentMode(value: string): AttachmentMode {
  return value === "upload" ? "upload" : "link";
}

function formatExpectedCategories(categories: UploadCategory[]) {
  return categories
    .map((category) => category.replace(/s$/, ""))
    .join(" or ");
}
