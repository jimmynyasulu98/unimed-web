import type { Metadata } from "next";
import { StorageManager } from "@/components/storage-manager";
import {
  ensureUploadFolders,
  getUploadFolderSummaries,
  getUploadRoot
} from "@/lib/local-storage";
import { requireDashboardUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "File Storage | UNIMED CMS",
  description: "Upload, export and import local UNIMED website files.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardStoragePage() {
  await requireDashboardUser();
  await ensureUploadFolders();

  const folders = await getUploadFolderSummaries();

  return (
    <div className="min-h-screen bg-[#f6f9fd] px-5 py-8 text-brand-navy">
      <main className="mx-auto max-w-6xl">
        <StorageManager folders={folders} uploadRoot={getUploadRoot()} />
      </main>
    </div>
  );
}
