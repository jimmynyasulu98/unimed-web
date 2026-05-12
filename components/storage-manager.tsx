"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  ArrowLeft,
  Archive,
  Copy,
  Download,
  FileArchive,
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
import type { UploadCategory, UploadFolderSummary } from "@/lib/local-storage";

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
