import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Eye,
  FileText,
  Pencil,
  Plus,
  Trash2
} from "lucide-react";
import { deleteDownloadAction } from "@/app/dashboard/downloads/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Downloads | UNIMED CMS",
  description: "Manage UNIMED website downloads.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardDownloadsPage() {
  await requireDashboardUser();
  const downloads = await prisma.download.findMany({
    orderBy: [
      {
        sortOrder: "asc"
      },
      {
        title: "asc"
      }
    ],
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      category: true,
      fileType: true,
      href: true,
      sortOrder: true,
      published: true,
      updatedAt: true
    }
  });

  return (
    <div className="min-h-screen bg-[#f6f9fd] px-5 py-8 text-brand-navy">
      <main className="mx-auto grid max-w-6xl gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
          <Button asChild variant="gold">
            <Link href="/dashboard/downloads/new">
              <Plus className="h-4 w-4" />
              Add Download
            </Link>
          </Button>
        </div>

        <Card className="shadow-soft">
          <CardContent className="p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
                  UNIMED CMS
                </p>
                <h1 className="mt-2 text-3xl font-black">Downloads</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Add, edit or remove downloadable forms, guides, policies,
                  newsletters and provider lists shown on the public downloads page.
                </p>
              </div>
              <div className="rounded-md bg-secondary px-4 py-3 text-right">
                <p className="text-xs font-black uppercase text-muted-foreground">
                  Total
                </p>
                <p className="text-2xl font-black">{downloads.length}</p>
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              {downloads.map((download) => (
                <article
                  className="grid gap-4 rounded-md border bg-white p-4 xl:grid-cols-[1fr_auto]"
                  key={download.id}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-secondary px-2.5 py-1 text-[11px] font-black text-brand-blue">
                        {mapDownloadCategory(download.category)}
                      </span>
                      <span
                        className={`rounded px-2.5 py-1 text-[11px] font-black ${
                          download.published
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {download.published ? "Published" : "Draft"}
                      </span>
                      <span className="rounded border px-2.5 py-1 text-[11px] font-black text-brand-navy">
                        {download.fileType}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">
                        Sort {download.sortOrder}
                      </span>
                    </div>
                    <h2 className="mt-3 text-lg font-black leading-6">
                      {download.title}
                    </h2>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-brand-ink">
                      {download.description}
                    </p>
                    <p className="mt-2 break-all text-xs font-semibold text-muted-foreground">
                      {download.href}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                    <Button asChild size="sm" variant="gold">
                      <Link href={`/dashboard/downloads/${download.id}/edit`}>
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Link>
                    </Button>
                    {download.published ? (
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/download/${download.slug}`}>
                          <Eye className="h-4 w-4" />
                          Test
                        </Link>
                      </Button>
                    ) : null}
                    <Button asChild size="sm" variant="outline">
                      <Link href={download.href}>
                        <Download className="h-4 w-4" />
                        File
                      </Link>
                    </Button>
                    <form action={deleteDownloadAction}>
                      <input name="id" type="hidden" value={download.id} />
                      <Button
                        className="border-red-200 text-red-700 hover:bg-red-50"
                        size="sm"
                        type="submit"
                        variant="outline"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </Button>
                    </form>
                  </div>
                </article>
              ))}
            </div>

            {downloads.length === 0 ? (
              <div className="mt-6 rounded-md border bg-white p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <FileText className="h-7 w-7" />
                </div>
                <p className="mt-4 text-lg font-black">No downloads yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Add the first downloadable document for the website.
                </p>
                <Button asChild className="mt-5" variant="gold">
                  <Link href="/dashboard/downloads/new">
                    Add Download
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function mapDownloadCategory(value: string) {
  const categories: Record<string, string> = {
    MEMBER_GUIDES: "Member Guides",
    REGISTRATION: "Registration",
    CLAIMS: "Claims",
    PROVIDER_LISTS: "Provider Lists",
    REPORTS: "Reports",
    POLICIES: "Policies",
    NEWSLETTERS: "Newsletters"
  };

  return categories[value] || "Member Guides";
}
