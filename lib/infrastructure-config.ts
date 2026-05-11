export type StorageProvider = "local" | "cloudinary" | "vercel-blob" | "custom";
export type StorageAssetType = "image" | "document";

type StorageBucketConfig = {
  provider: StorageProvider;
  baseUrl: string;
  allowedHosts: string[];
};

type MailConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  contactTo: string;
  configured: boolean;
};

const mailPlaceholders = new Set([
  "",
  "replace_with_mailtrap_user",
  "replace_with_mailtrap_pass",
  "replace_with_smtp_user",
  "replace_with_smtp_password"
]);

export const infrastructureConfig = {
  storage: {
    images: getStorageBucketConfig("image"),
    documents: getStorageBucketConfig("document")
  },
  mail: getMailConfig(),
  database: {
    url: process.env.DATABASE_URL || "",
    directUrl: process.env.DIRECT_URL || "",
    usesPrismaAccelerate: (process.env.DATABASE_URL || "").startsWith(
      "prisma+postgres://"
    )
  }
};

export function resolveStorageUrl(
  value: string | null | undefined,
  assetType: StorageAssetType
) {
  if (!value) {
    return "";
  }

  if (
    value.startsWith("/") ||
    value.startsWith("http://") ||
    value.startsWith("https://")
  ) {
    return value;
  }

  const bucket =
    assetType === "image"
      ? infrastructureConfig.storage.images
      : infrastructureConfig.storage.documents;

  if (!bucket.baseUrl) {
    return `/${value.replace(/^\/+/, "")}`;
  }

  return `${bucket.baseUrl.replace(/\/$/, "")}/${value.replace(/^\/+/, "")}`;
}

export function getMailConfig(): MailConfig {
  const user = process.env.MAIL_USER || "";
  const pass = process.env.MAIL_PASS || "";

  return {
    host: process.env.MAIL_HOST || "",
    port: Number(process.env.MAIL_PORT || 587),
    secure: process.env.MAIL_SECURE === "true",
    user,
    pass,
    from: process.env.MAIL_FROM || "UNIMED Website <no-reply@unimed.mw>",
    contactTo: process.env.CONTACT_TO || "unimed@unima.mw",
    configured: Boolean(
      process.env.MAIL_HOST &&
        process.env.MAIL_PORT &&
        !mailPlaceholders.has(user) &&
        !mailPlaceholders.has(pass)
    )
  };
}

function getStorageBucketConfig(assetType: StorageAssetType): StorageBucketConfig {
  const envPrefix = assetType === "image" ? "STORAGE_IMAGE" : "STORAGE_DOCUMENT";
  const provider =
    normalizeStorageProvider(process.env[`${envPrefix}_PROVIDER`]) ||
    inferStorageProvider(assetType);
  const baseUrl =
    process.env[`${envPrefix}_BASE_URL`] || getDefaultStorageBaseUrl(provider);
  const allowedHosts = unique([
    ...parseCsv(process.env[`${envPrefix}_HOSTS`]),
    ...getDefaultAllowedHosts(assetType, provider, baseUrl)
  ]);

  return {
    provider,
    baseUrl,
    allowedHosts
  };
}

function inferStorageProvider(assetType: StorageAssetType): StorageProvider {
  if (assetType === "image" && process.env.CLOUDINARY_CLOUD_NAME) {
    return "cloudinary";
  }

  if (
    assetType === "document" &&
    (process.env.BLOB_READ_WRITE_TOKEN || process.env.STORAGE_DOCUMENT_BASE_URL)
  ) {
    return "vercel-blob";
  }

  return "local";
}

function normalizeStorageProvider(value: string | undefined): StorageProvider | "" {
  if (
    value === "local" ||
    value === "cloudinary" ||
    value === "vercel-blob" ||
    value === "custom"
  ) {
    return value;
  }

  return "";
}

function getDefaultStorageBaseUrl(provider: StorageProvider) {
  if (provider === "cloudinary" && process.env.CLOUDINARY_CLOUD_NAME) {
    return `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}`;
  }

  return "";
}

function getDefaultAllowedHosts(
  assetType: StorageAssetType,
  provider: StorageProvider,
  baseUrl: string
) {
  const hosts = [
    hostnameFromUrl(baseUrl),
    assetType === "image" ? "images.unsplash.com" : ""
  ];

  if (provider === "cloudinary") {
    hosts.push("res.cloudinary.com");
  }

  if (provider === "vercel-blob") {
    hosts.push("public.blob.vercel-storage.com");
  }

  return hosts.filter(Boolean);
}

function parseCsv(value: string | undefined) {
  return (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function hostnameFromUrl(value: string) {
  if (!value) {
    return "";
  }

  try {
    return new URL(value).hostname;
  } catch {
    return "";
  }
}

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)));
}
