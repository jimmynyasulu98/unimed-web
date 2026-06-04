"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import {
  ArrowLeft,
  Archive,
  Copy,
  Download,
  ExternalLink,
  FileArchive,
  FileIcon,
  FileText,
  ImageIcon,
  Upload,
  Video
} from "lucide-react";
import {
  importZipAction,
  uploadFileAction,
  type ImportZipActionState,
  type UploadActionState
} from "@/app/dashboard/storage/actions";
import { Button } from "@/components/ui/button";
import type {
  UploadCategory,
  UploadFolderSummary,
  UploadStoredFile
} from "@/lib/local-storage";

const uploadInitialState: UploadActionState = {};
const importInitialState: ImportZipActionState = {};

const categoryIcons: Record<UploadCategory, typeof ImageIcon> = {
  images: ImageIcon,
  documents: FileText,
  videos: Video,
  other: Archive
};

export function StorageManager({
  folders,
  storageError,
  uploadRoot
}: {
  folders: UploadFolderSummary[];
  storageError?: string;
  uploadRoot: string;
}) {
  const [uploadState, uploadFormAction, uploadPending] = useActionState(
    uploadFileAction,
    uploadInitialState
  );
  const [importState, importFormAction, importPending] = useActionState(
    importZipAction,
    importInitialState
  );

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline">
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
        <p className="rounded-md border bg-white px-3 py-2 text-xs font-semibold text-muted-foreground">
          Storage root: <span className="text-brand-navy">{uploadRoot}</span>
        </p>
      </div>

      {storageError ? (
        <section className="rounded-md border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-900 shadow-soft">
          <p className="text-lg font-black text-brand-navy">
            Local storage is not available in this environment.
          </p>
          <p className="mt-2">{storageError}</p>
          <p className="mt-3 font-semibold">
            For Vercel deployments, use Vercel Blob or Cloudinary for uploads.
            Keep this local upload manager for a self-hosted server with a
            writable persistent uploads folder.
          </p>
        </section>
      ) : null}

      {!storageError ? (
        <section className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
        <form
          action={uploadFormAction}
          className="grid gap-4 rounded-md border bg-white p-5 shadow-soft"
        >
          <div>
            <p className="text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
              Upload
            </p>
            <h1 className="mt-2 text-2xl font-black text-brand-navy">
              Upload a file
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Images, documents and videos are detected automatically and stored
              in their matching subfolder with generated file names. Images are
              limited to 5MB.
            </p>
          </div>

          <label className="grid gap-2 text-sm font-bold text-brand-ink">
            Select File
            <input
              className="rounded-md border bg-white px-3 py-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-brand-blue file:px-3 file:py-2 file:text-sm file:font-bold file:text-white"
              name="file"
              required
              type="file"
            />
          </label>

          {uploadState.error ? (
            <StatusMessage tone="error" text={uploadState.error} />
          ) : null}
          {uploadState.status === "success" ? (
            <div className="grid gap-3 rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-800">
              <p className="font-black">{uploadState.message}</p>
              {uploadState.publicUrl ? (
                <div className="grid gap-2">
                  <p className="text-xs font-bold uppercase text-green-700">
                    Public URL
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="break-all rounded bg-white px-2 py-1 text-xs text-brand-navy">
                      {uploadState.publicUrl}
                    </code>
                    <Button
                      onClick={() =>
                        navigator.clipboard?.writeText(
                          uploadState.publicUrl || ""
                        )
                      }
                      size="sm"
                      type="button"
                      variant="outline"
                    >
                      <Copy className="h-4 w-4" />
                      Copy
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <Button disabled={uploadPending} type="submit" variant="gold">
            <Upload className="h-4 w-4" />
            {uploadPending ? "Uploading..." : "Upload File"}
          </Button>
        </form>

        <form
          action={importFormAction}
          className="grid gap-4 rounded-md border bg-white p-5 shadow-soft"
        >
          <div>
            <p className="text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
              Restore
            </p>
            <h2 className="mt-2 text-2xl font-black text-brand-navy">
              Import zip backup
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Import a zip file into one upload subfolder. Unsafe paths and
              unsupported or executable file types are skipped.
            </p>
          </div>

          <label className="grid gap-2 text-sm font-bold text-brand-ink">
            Destination Folder
            <select
              className="h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
              name="category"
              required
            >
              {folders
                .filter((folder) => folder.category !== "other")
                .map((folder) => (
                <option key={folder.category} value={folder.category}>
                  {formatCategory(folder.category)}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2 text-sm font-bold text-brand-ink">
            Zip File
            <input
              accept=".zip,application/zip"
              className="rounded-md border bg-white px-3 py-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-brand-blue file:px-3 file:py-2 file:text-sm file:font-bold file:text-white"
              name="zipFile"
              required
              type="file"
            />
          </label>

          {importState.error ? (
            <StatusMessage tone="error" text={importState.error} />
          ) : null}
          {importState.status === "success" && importState.message ? (
            <StatusMessage tone="success" text={importState.message} />
          ) : null}

          <Button disabled={importPending} type="submit" variant="outline">
            <FileArchive className="h-4 w-4" />
            {importPending ? "Importing..." : "Import Zip"}
          </Button>
        </form>
      </section>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {folders.map((folder) => {
          const Icon = categoryIcons[folder.category];

          return (
            <article
              className="rounded-md border bg-white p-5 shadow-soft"
              key={folder.category}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-blue text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <span className="rounded bg-secondary px-2.5 py-1 text-[11px] font-black text-brand-blue">
                  {folder.fileCount} files
                </span>
              </div>
              <h3 className="mt-4 text-lg font-black text-brand-navy">
                {formatCategory(folder.category)}
              </h3>
              <p className="mt-1 text-sm font-semibold text-muted-foreground">
                {formatBytes(folder.totalBytes)}
              </p>
              <Button asChild className="mt-4 w-full" size="sm" variant="gold">
                <Link href={`/dashboard/storage/export/${folder.category}`}>
                  <Download className="h-4 w-4" />
                  Export Zip
                </Link>
              </Button>
            </article>
          );
        })}
      </section>

      {!storageError ? (
        <section className="grid gap-4">
          <div className="rounded-md border bg-white p-5 shadow-soft">
            <p className="text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
              Media Library
            </p>
            <h2 className="mt-2 text-2xl font-black text-brand-navy">
              Uploaded files
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
              Browse existing uploads, preview supported files and copy public
              paths for use in gallery photos, announcements, downloads or
              vacancies.
            </p>
          </div>

          {folders.map((folder) => {
            const Icon = categoryIcons[folder.category];

            return (
              <section
                className="rounded-md border bg-white p-5 shadow-soft"
                key={`library-${folder.category}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-brand-blue">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-brand-navy">
                        {formatCategory(folder.category)}
                      </h3>
                      <p className="text-xs font-semibold text-muted-foreground">
                        {folder.fileCount} files, {formatBytes(folder.totalBytes)}
                      </p>
                    </div>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/dashboard/storage/export/${folder.category}`}>
                      <Download className="h-4 w-4" />
                      Export Zip
                    </Link>
                  </Button>
                </div>

                {folder.files.length ? (
                  <div className="mt-4 grid gap-3">
                    {folder.files.map((file) => (
                      <StorageFileItem file={file} key={file.relativePath} />
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 rounded-md border bg-secondary/40 p-6 text-center text-sm font-semibold text-muted-foreground">
                    No files in this folder yet.
                  </div>
                )}
              </section>
            );
          })}
        </section>
      ) : null}
    </div>
  );
}

function StorageFileItem({ file }: { file: UploadStoredFile }) {
  return (
    <details className="group rounded-md border bg-white p-4">
      <summary className="grid cursor-pointer list-none gap-3 md:grid-cols-[44px_1fr_auto] md:items-center [&::-webkit-details-marker]:hidden">
        <div className="flex h-11 w-11 items-center justify-center rounded-md bg-secondary text-brand-blue">
          <FileTypeIcon file={file} />
        </div>
        <div className="min-w-0">
          <p className="break-all text-sm font-black text-brand-navy">
            {file.fileName}
          </p>
          <p className="mt-1 break-all text-xs font-semibold text-muted-foreground">
            {file.publicUrl}
          </p>
          <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-bold text-muted-foreground">
            <span>{formatBytes(file.size)}</span>
            <span>{file.mimeType}</span>
            <span>{formatDateTime(file.modifiedAt)}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 md:justify-end">
          <CopyButton value={file.publicUrl} />
          <Button asChild size="sm" variant="outline">
            <a href={file.publicUrl} rel="noopener noreferrer" target="_blank">
              <ExternalLink className="h-4 w-4" />
              Open
            </a>
          </Button>
        </div>
      </summary>

      <div className="mt-4 border-t pt-4">
        <FilePreview file={file} />
      </div>
    </details>
  );
}

function CopyButton({ value }: { value: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (status === "idle") {
      return;
    }

    const timer = window.setTimeout(() => setStatus("idle"), 1800);

    return () => window.clearTimeout(timer);
  }, [status]);

  async function copyValue() {
    try {
      await navigator.clipboard?.writeText(value);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <Button
      aria-live="polite"
      onClick={copyValue}
      size="sm"
      type="button"
      variant={status === "failed" ? "outline" : "gold"}
    >
      <Copy className="h-4 w-4" />
      {status === "copied"
        ? "Copied"
        : status === "failed"
          ? "Copy Failed"
          : "Copy Path"}
    </Button>
  );
}

function FilePreview({ file }: { file: UploadStoredFile }) {
  if (file.category === "images") {
    return (
      <div className="relative h-[420px] overflow-hidden rounded-md border bg-secondary">
        <Image
          alt={file.fileName}
          className="object-contain"
          fill
          sizes="(min-width: 1024px) 900px, 100vw"
          src={file.publicUrl}
        />
      </div>
    );
  }

  if (file.category === "videos") {
    return (
      <video
        className="max-h-[420px] w-full rounded-md border bg-black"
        controls
        src={file.publicUrl}
      />
    );
  }

  if (file.mimeType === "application/pdf") {
    return (
      <iframe
        className="h-[520px] w-full rounded-md border bg-secondary"
        src={file.publicUrl}
        title={file.fileName}
      />
    );
  }

  return (
    <div className="rounded-md border bg-secondary/40 p-5 text-sm leading-6 text-muted-foreground">
      <p className="font-semibold text-brand-navy">
        Preview is not available for this file type.
      </p>
      <p className="mt-1">
        Use Open to view/download it, or copy the public path to use it in a
        CMS form.
      </p>
    </div>
  );
}

function StatusMessage({
  text,
  tone
}: {
  text: string;
  tone: "error" | "success";
}) {
  return (
    <div
      className={`rounded-md border px-4 py-3 text-sm font-semibold ${
        tone === "error"
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-green-200 bg-green-50 text-green-700"
      }`}
      role="status"
    >
      {text}
    </div>
  );
}

function formatCategory(category: UploadCategory) {
  const labels: Record<UploadCategory, string> = {
    documents: "Documents",
    images: "Images",
    other: "Other",
    videos: "Videos"
  };

  return labels[category];
}

function formatBytes(bytes: number) {
  if (bytes === 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB"];
  const unitIndex = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / 1024 ** unitIndex;

  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unitIndex]}`;
}

function formatDateTime(date: Date | string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(date));
}

function FileTypeIcon({ file }: { file: UploadStoredFile }) {
  if (file.category === "images") {
    return <ImageIcon className="h-5 w-5" />;
  }

  if (file.category === "videos") {
    return <Video className="h-5 w-5" />;
  }

  if (file.category === "documents") {
    return <FileText className="h-5 w-5" />;
  }

  return <FileIcon className="h-5 w-5" />;
}
