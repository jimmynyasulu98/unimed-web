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
  totalBytes: number;
};

const uploadCategories: UploadCategory[] = [
  "images",
  "documents",
  "videos",
  "other"
];

const maxUploadSize = Number(process.env.LOCAL_STORAGE_MAX_FILE_MB || 50) * 1024 * 1024;
const allowedImportExtensions = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".webp",
  ".svg",
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".csv",
  ".txt",
  ".mp4",
  ".webm",
  ".mov"
]);

export function getUploadRoot() {
  const configuredRoot = process.env.LOCAL_STORAGE_ROOT || "uploads";

  if (path.isAbsolute(configuredRoot)) {
    return configuredRoot;
  }

  return path.join(/*turbopackIgnore: true*/ process.cwd(), configuredRoot);
}

export function getUploadBaseUrl() {
  return process.env.LOCAL_STORAGE_PUBLIC_BASE_URL || "/uploads";
}

export function getUploadCategories() {
  return uploadCategories;
}

export async function ensureUploadFolders() {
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

  if (file.size > maxUploadSize) {
    throw new Error(`File is too large. Maximum upload size is ${Math.round(maxUploadSize / 1024 / 1024)}MB.`);
  }

  const category = detectUploadCategory(file.name, file.type);
  const originalExtension = path.extname(file.name).toLowerCase();
  const safeBaseName = slugify(path.basename(file.name, originalExtension)) || "upload";
  const fileName = `${safeBaseName}-${Date.now()}-${randomBytes(4).toString("hex")}${originalExtension}`;
  const destination = path.join(getUploadRoot(), category, fileName);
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

      return {
        category,
        fileCount: files.length,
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

  if (zipFile.size > maxUploadSize * 2) {
    throw new Error("Zip file is too large.");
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

    if (!allowedImportExtensions.has(extension)) {
      continue;
    }

    const destination = safeJoin(getUploadRoot(), category, safeName);

    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, entry.data);
    imported += 1;
  }

  return imported;
}

export async function readUploadFile(relativePath: string) {
  const normalized = normalizeUploadPath(relativePath);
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

  if (mimeType.startsWith("image/") || [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"].includes(extension)) {
    return "images";
  }

  if (mimeType.startsWith("video/") || [".mp4", ".webm", ".mov"].includes(extension)) {
    return "videos";
  }

  if (
    mimeType === "application/pdf" ||
    mimeType.startsWith("text/") ||
    [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".csv", ".txt"].includes(extension)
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
  const files: Array<{ path: string; size: number }> = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await listFiles(entryPath)));
    } else if (entry.isFile()) {
      const stat = await fs.stat(entryPath);
      files.push({ path: entryPath, size: stat.size });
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
    const fileNameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const localHeaderOffset = buffer.readUInt32LE(offset + 42);
    const name = buffer
      .subarray(offset + 46, offset + 46 + fileNameLength)
      .toString("utf8");

    if (!name.endsWith("/")) {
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
  return value
    .replace(/^\/?uploads\/?/, "")
    .replace(/\\/g, "/")
    .replace(/^\/+/, "");
}

function normalizeZipEntryName(value: string) {
  const normalized = path.posix.normalize(value.replace(/\\/g, "/"));

  if (
    normalized.startsWith("../") ||
    normalized === ".." ||
    normalized.startsWith("/") ||
    normalized.includes("/../")
  ) {
    return "";
  }

  return normalized;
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
    ".svg": "image/svg+xml",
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
