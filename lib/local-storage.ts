import { createHash, randomBytes } from "crypto";
import { constants } from "fs";
import fs from "fs/promises";
import path from "path";
import { deflateRawSync, inflateRawSync } from "zlib";

export type UploadCategory = "images" | "documents" | "videos" | "other";

export type StoredUpload = {
  category: UploadCategory;
  fileName: string;
  relativePath: string;
  publicUrl: string;
  size: number;
  type: string;
};

export type UploadFolderSummary = {
  category: UploadCategory;
  fileCount: number;
  files: UploadStoredFile[];
  totalBytes: number;
};

export type UploadStoredFile = {
  category: UploadCategory;
  fileName: string;
  mimeType: string;
  modifiedAt: string;
  publicUrl: string;
  relativePath: string;
  size: number;
};

const uploadCategories: UploadCategory[] = [
  "images",
  "documents",
  "videos",
  "other"
];

const megabyte = 1024 * 1024;
const fallbackMaxUploadMb = Number(process.env.LOCAL_STORAGE_MAX_FILE_MB || 50);
const maxUploadSizes: Record<UploadCategory, number> = {
  images: Number(process.env.LOCAL_STORAGE_IMAGE_MAX_MB || 5) * megabyte,
  documents:
    Number(process.env.LOCAL_STORAGE_DOCUMENT_MAX_MB || fallbackMaxUploadMb) *
    megabyte,
  videos: Number(process.env.LOCAL_STORAGE_VIDEO_MAX_MB || 500) * megabyte,
  other: Number(process.env.LOCAL_STORAGE_OTHER_MAX_MB || 10) * megabyte
};
const maxZipImportSize =
  Number(process.env.LOCAL_STORAGE_IMPORT_MAX_MB || 250) * megabyte;

const allowedExtensionsByCategory: Record<UploadCategory, Set<string>> = {
  images: new Set([".jpg", ".jpeg", ".png", ".gif", ".webp"]),
  documents: new Set([
    ".pdf",
    ".doc",
    ".docx",
    ".xls",
    ".xlsx",
    ".csv",
    ".txt"
  ]),
  videos: new Set([".mp4", ".webm", ".mov"]),
  other: new Set()
};
const dangerousExtensions = new Set([
  ".asp",
  ".aspx",
  ".bat",
  ".bash",
  ".cgi",
  ".cmd",
  ".com",
  ".cjs",
  ".dll",
  ".dylib",
  ".exe",
  ".fish",
  ".htm",
  ".html",
  ".jar",
  ".js",
  ".jsx",
  ".mjs",
  ".msi",
  ".php",
  ".phar",
  ".phtml",
  ".pl",
  ".ps1",
  ".py",
  ".rb",
  ".scr",
  ".sh",
  ".shtml",
  ".so",
  ".svg",
  ".ts",
  ".tsx",
  ".vbs",
  ".wsf",
  ".xhtml",
  ".zsh"
]);
const documentMimeTypes = new Set([
  "application/msword",
  "application/pdf",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/csv",
  "text/plain"
]);

export function getUploadRoot() {
  const configuredRoot = process.env.LOCAL_STORAGE_ROOT || "uploads";

  if (path.isAbsolute(configuredRoot)) {
    return configuredRoot;
  }

  const normalizedRoot = configuredRoot.replace(/\\/g, "/").replace(/^\.\//, "");

  if (normalizedRoot !== "uploads") {
    throw new Error("LOCAL_STORAGE_ROOT must be an absolute path or ./uploads.");
  }

  return path.join(/*turbopackIgnore: true*/ process.cwd(), "uploads");
}

export function getUploadBaseUrl() {
  const baseUrl = process.env.LOCAL_STORAGE_PUBLIC_BASE_URL || "/uploads";

  if (isLocalhostUploadBaseUrl(baseUrl)) {
    return new URL(baseUrl).pathname || "/uploads";
  }

  return baseUrl;
}

export function getUploadCategories() {
  return uploadCategories;
}

export function getUploadStorageWarning() {
  if (process.env.VERCEL === "1") {
    return "Local dashboard storage is not available on Vercel because serverless function filesystems are not persistent. Use Vercel Blob, Cloudinary, or deploy this local storage mode on a server with a writable persistent uploads folder.";
  }

  return "";
}

export async function ensureUploadFolders() {
  const storageWarning = getUploadStorageWarning();

  if (storageWarning) {
    throw new Error(storageWarning);
  }

  const root = getUploadRoot();

  await fs.mkdir(root, { recursive: true });

  for (const category of uploadCategories) {
    await fs.mkdir(path.join(root, category), { recursive: true });
  }
}

export async function saveUploadedFile(file: File): Promise<StoredUpload> {
  await ensureUploadFolders();

  if (!file.name || file.size === 0) {
    throw new Error("Choose a file to upload.");
  }

  const category = detectUploadCategory(file.name, file.type);
  validateUploadFile(file.name, file.type, file.size, category);

  const originalExtension = path.extname(file.name).toLowerCase();
  const safeBaseName = slugify(path.basename(file.name, originalExtension)) || "upload";
  const fileName = `${safeBaseName}-${Date.now()}-${randomBytes(4).toString("hex")}${originalExtension}`;
  const destination = safeJoin(getUploadRoot(), category, fileName);
  const arrayBuffer = await file.arrayBuffer();
  const bytes = Buffer.from(arrayBuffer);

  await fs.writeFile(destination, bytes, { flag: "wx" });

  const relativePath = `${category}/${fileName}`;

  return {
    category,
    fileName,
    relativePath,
    publicUrl: toPublicUploadUrl(relativePath),
    size: file.size,
    type: file.type || getMimeType(fileName)
  };
}

export async function getUploadFolderSummaries(): Promise<UploadFolderSummary[]> {
  await ensureUploadFolders();

  return Promise.all(
    uploadCategories.map(async (category) => {
      const files = await listFiles(path.join(getUploadRoot(), category));
      const storedFiles = files
        .map((file) => {
          const relativePath = path
            .relative(getUploadRoot(), file.path)
            .replace(/\\/g, "/");

          return {
            category,
            fileName: path.basename(file.path),
            mimeType: getMimeType(file.path),
            modifiedAt: file.modifiedAt.toISOString(),
            publicUrl: toPublicUploadUrl(relativePath),
            relativePath,
            size: file.size
          };
        })
        .sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));

      return {
        category,
        fileCount: files.length,
        files: storedFiles,
        totalBytes: files.reduce((total, file) => total + file.size, 0)
      };
    })
  );
}

export async function createUploadFolderZip(category: UploadCategory) {
  assertUploadCategory(category);
  await ensureUploadFolders();

  const folderPath = path.join(getUploadRoot(), category);
  const files = await listFiles(folderPath);
  const entries = await Promise.all(
    files.map(async (file) => ({
      name: path.relative(folderPath, file.path).replace(/\\/g, "/"),
      data: await fs.readFile(file.path)
    }))
  );

  return createZip(entries);
}

export async function importUploadZip(category: UploadCategory, zipFile: File) {
  assertUploadCategory(category);
  await ensureUploadFolders();

  if (!zipFile.name.toLowerCase().endsWith(".zip")) {
    throw new Error("Upload a .zip file.");
  }

  if (zipFile.size > maxZipImportSize) {
    throw new Error(
      `Zip file is too large. Maximum import size is ${formatBytes(maxZipImportSize)}.`
    );
  }

  const zipBuffer = Buffer.from(await zipFile.arrayBuffer());
  const entries = readZipEntries(zipBuffer);
  let imported = 0;

  for (const entry of entries) {
    const safeName = normalizeZipEntryName(entry.name);

    if (!safeName) {
      continue;
    }

    const extension = path.extname(safeName).toLowerCase();

    if (!isAllowedExtensionForCategory(category, extension)) {
      continue;
    }

    if (entry.data.length > maxUploadSizes[category]) {
      continue;
    }

    const safeRelativePath = buildSafeImportRelativePath(safeName);
    const destination = safeJoin(getUploadRoot(), category, safeRelativePath);

    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, entry.data, { flag: "wx" });
    imported += 1;
  }

  return imported;
}

export async function readUploadFile(relativePath: string) {
  const normalized = normalizeUploadPath(relativePath);
  const [category, ...fileSegments] = normalized.split("/");

  if (!isUploadCategory(category) || fileSegments.length === 0) {
    throw new Error("Invalid upload path.");
  }

  const extension = path.extname(normalized).toLowerCase();

  if (!isAllowedExtensionForCategory(category, extension)) {
    throw new Error("Unsupported upload file type.");
  }

  const filePath = safeJoin(getUploadRoot(), normalized);

  await fs.access(filePath, constants.R_OK);

  return {
    filePath,
    data: await fs.readFile(filePath),
    mimeType: getMimeType(filePath)
  };
}

export function toPublicUploadUrl(relativePath: string) {
  return `${getUploadBaseUrl().replace(/\/$/, "")}/${relativePath.replace(/^\/+/, "")}`;
}

export function detectUploadCategory(fileName: string, mimeType: string): UploadCategory {
  const extension = path.extname(fileName).toLowerCase();

  if (
    mimeType.startsWith("image/") ||
    allowedExtensionsByCategory.images.has(extension)
  ) {
    return "images";
  }

  if (
    mimeType.startsWith("video/") ||
    allowedExtensionsByCategory.videos.has(extension)
  ) {
    return "videos";
  }

  if (
    mimeType === "application/pdf" ||
    mimeType.startsWith("text/") ||
    allowedExtensionsByCategory.documents.has(extension)
  ) {
    return "documents";
  }

  return "other";
}

export function isUploadCategory(value: string): value is UploadCategory {
  return uploadCategories.includes(value as UploadCategory);
}

function assertUploadCategory(value: string): asserts value is UploadCategory {
  if (!isUploadCategory(value)) {
    throw new Error("Choose a valid upload folder.");
  }
}

async function listFiles(directory: string) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files: Array<{ modifiedAt: Date; path: string; size: number }> = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await listFiles(entryPath)));
    } else if (entry.isFile()) {
      const stat = await fs.stat(entryPath);
      files.push({ modifiedAt: stat.mtime, path: entryPath, size: stat.size });
    }
  }

  return files;
}

function createZip(entries: Array<{ name: string; data: Buffer }>) {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const fileName = Buffer.from(entry.name, "utf8");
    const compressed = deflateRawSync(entry.data);
    const crc = crc32(entry.data);
    const localHeader = Buffer.alloc(30);

    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(8, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(entry.data.length, 22);
    localHeader.writeUInt16LE(fileName.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, fileName, compressed);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(entry.data.length, 24);
    centralHeader.writeUInt16LE(fileName.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, fileName);
    offset += localHeader.length + fileName.length + compressed.length;
  }

  const centralDirectory = Buffer.concat(centralParts);
  const localDirectory = Buffer.concat(localParts);
  const end = Buffer.alloc(22);

  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralDirectory.length, 12);
  end.writeUInt32LE(localDirectory.length, 16);
  end.writeUInt16LE(0, 20);

  return Buffer.concat([localDirectory, centralDirectory, end]);
}

function readZipEntries(buffer: Buffer) {
  const entries: Array<{ name: string; data: Buffer }> = [];
  const endOffset = findEndOfCentralDirectory(buffer);
  let totalUncompressedBytes = 0;

  if (endOffset < 0) {
    throw new Error("Invalid zip file.");
  }

  const centralDirectorySize = buffer.readUInt32LE(endOffset + 12);
  const centralDirectoryOffset = buffer.readUInt32LE(endOffset + 16);
  let offset = centralDirectoryOffset;
  const centralDirectoryEnd = centralDirectoryOffset + centralDirectorySize;

  while (offset < centralDirectoryEnd) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) {
      throw new Error("Invalid zip central directory.");
    }

    const method = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const uncompressedSize = buffer.readUInt32LE(offset + 24);
    const fileNameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const localHeaderOffset = buffer.readUInt32LE(offset + 42);
    const name = buffer
      .subarray(offset + 46, offset + 46 + fileNameLength)
      .toString("utf8");

    if (!name.endsWith("/")) {
      totalUncompressedBytes += uncompressedSize;

      if (
        uncompressedSize > maxZipImportSize ||
        totalUncompressedBytes > maxZipImportSize
      ) {
        throw new Error("Zip file expands beyond the configured import limit.");
      }

      entries.push({
        name,
        data: readLocalZipData(buffer, localHeaderOffset, method, compressedSize)
      });
    }

    offset += 46 + fileNameLength + extraLength + commentLength;
  }

  return entries;
}

function readLocalZipData(
  buffer: Buffer,
  localHeaderOffset: number,
  method: number,
  compressedSize: number
) {
  if (buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
    throw new Error("Invalid zip local header.");
  }

  const fileNameLength = buffer.readUInt16LE(localHeaderOffset + 26);
  const extraLength = buffer.readUInt16LE(localHeaderOffset + 28);
  const dataStart = localHeaderOffset + 30 + fileNameLength + extraLength;

  if (dataStart + compressedSize > buffer.length) {
    throw new Error("Invalid zip file data.");
  }

  const compressedData = buffer.subarray(dataStart, dataStart + compressedSize);

  if (method === 0) {
    return Buffer.from(compressedData);
  }

  if (method === 8) {
    return inflateRawSync(compressedData);
  }

  throw new Error("Unsupported zip compression method.");
}

function findEndOfCentralDirectory(buffer: Buffer) {
  for (let index = buffer.length - 22; index >= 0; index -= 1) {
    if (buffer.readUInt32LE(index) === 0x06054b50) {
      return index;
    }
  }

  return -1;
}

function normalizeUploadPath(value: string) {
  const normalized = value
    .replace(/\\/g, "/")
    .replace(/^\/+/, "");

  if (normalized === "uploads") {
    return "";
  }

  if (normalized.startsWith("uploads/")) {
    return normalized.slice("uploads/".length);
  }

  return normalized;
}

function normalizeZipEntryName(value: string) {
  if (value.includes("\0")) {
    return "";
  }

  const normalized = path.posix.normalize(value.replace(/\\/g, "/"));
  const segments = normalized.split("/");

  if (
    normalized === "." ||
    normalized === ".." ||
    normalized.startsWith("/") ||
    /^[a-zA-Z]:/.test(normalized) ||
    segments.some((segment) => !segment || segment === "." || segment === "..")
  ) {
    return "";
  }

  return normalized;
}

function buildSafeImportRelativePath(entryName: string) {
  const segments = entryName.split("/").filter(Boolean);
  const originalFileName = segments.pop() || "upload";
  const extension = path.extname(originalFileName).toLowerCase();
  const baseName = slugify(path.basename(originalFileName, extension)) || "upload";
  const folderSegments = segments
    .map((segment) => slugify(segment))
    .filter(Boolean)
    .slice(0, 8);
  const generatedFileName = `${baseName}-${Date.now()}-${randomBytes(4).toString("hex")}${extension}`;

  return path.join(...folderSegments, generatedFileName);
}

function validateUploadFile(
  fileName: string,
  mimeType: string,
  fileSize: number,
  category: UploadCategory
) {
  const extension = path.extname(fileName).toLowerCase();

  if (!extension || category === "other") {
    throw new Error("Unsupported file type.");
  }

  if (!isAllowedExtensionForCategory(category, extension)) {
    throw new Error("This file type is not allowed.");
  }

  if (!isAllowedMimeForCategory(category, mimeType)) {
    throw new Error("The file content type does not match the selected upload type.");
  }

  if (fileSize > maxUploadSizes[category]) {
    throw new Error(
      `File is too large. Maximum ${category} upload size is ${formatBytes(maxUploadSizes[category])}.`
    );
  }
}

function isAllowedExtensionForCategory(
  category: UploadCategory,
  extension: string
) {
  return (
    !dangerousExtensions.has(extension) &&
    allowedExtensionsByCategory[category].has(extension)
  );
}

function isAllowedMimeForCategory(category: UploadCategory, mimeType: string) {
  if (!mimeType) {
    return true;
  }

  if (category === "images") {
    return mimeType.startsWith("image/") && mimeType !== "image/svg+xml";
  }

  if (category === "videos") {
    return mimeType.startsWith("video/");
  }

  if (category === "documents") {
    return documentMimeTypes.has(mimeType);
  }

  return false;
}

function formatBytes(bytes: number) {
  const mb = bytes / megabyte;

  if (mb >= 1) {
    return `${Math.round(mb)}MB`;
  }

  return `${Math.round(bytes / 1024)}KB`;
}

function safeJoin(root: string, ...segments: string[]) {
  const destination = path.resolve(root, ...segments);
  const resolvedRoot = path.resolve(root);

  if (destination !== resolvedRoot && !destination.startsWith(`${resolvedRoot}${path.sep}`)) {
    throw new Error("Invalid upload path.");
  }

  return destination;
}

function getMimeType(fileName: string) {
  const extension = path.extname(fileName).toLowerCase();
  const mimeTypes: Record<string, string> = {
    ".csv": "text/csv",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".gif": "image/gif",
    ".jpeg": "image/jpeg",
    ".jpg": "image/jpeg",
    ".mov": "video/quicktime",
    ".mp4": "video/mp4",
    ".pdf": "application/pdf",
    ".png": "image/png",
    ".txt": "text/plain",
    ".webm": "video/webm",
    ".webp": "image/webp",
    ".xls": "application/vnd.ms-excel",
    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  };

  return mimeTypes[extension] || "application/octet-stream";
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 70);
}

function isLocalhostUploadBaseUrl(value: string) {
  try {
    const url = new URL(value);

    return (
      (url.hostname === "localhost" ||
        url.hostname === "127.0.0.1" ||
        url.hostname === "::1" ||
        url.hostname === "[::1]") &&
      url.pathname.startsWith("/uploads")
    );
  } catch {
    return false;
  }
}

function crc32(buffer: Buffer) {
  let crc = 0xffffffff;

  for (let index = 0; index < buffer.length; index += 1) {
    const byte = buffer[index];
    crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 0xff];
  }

  return (crc ^ 0xffffffff) >>> 0;
}

const crcTable = Array.from({ length: 256 }, (_value, index) => {
  let crc = index;

  for (let bit = 0; bit < 8; bit += 1) {
    crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  }

  return crc >>> 0;
});

export function hashUploadPath(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
