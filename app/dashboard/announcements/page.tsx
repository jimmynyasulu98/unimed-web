import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Download,
  Eye,
  Megaphone,
  Pencil,
  Plus
} from "lucide-react";
import { deleteAnnouncementAction } from "@/app/dashboard/announcements/actions";
import { DeleteConfirmButton } from "@/components/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Announcements | UNIMED CMS",
  description: "Manage UNIMED website announcements.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardAnnouncementsPage() {
  await requireDashboardUser();
  const announcements = await prisma.announcement.findMany({
    orderBy: [
      {
        publishedAt: "desc"
      },
      {
        createdAt: "desc"
      }
    ],
    select: {
      id: true,
      title: true,
      slug: true,
      category: true,
      excerpt: true,
      documentUrl: true,
      featured: true,
      published: true,
      publishedAt: true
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
            <Link href="/dashboard/announcements/new">
              <Plus className="h-4 w-4" />
              Create Announcement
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
                <h1 className="mt-2 text-3xl font-black">Announcements</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Review the latest website announcements and create new notices
                  for members, providers and public updates.
                </p>
              </div>
              <div className="rounded-md bg-secondary px-4 py-3 text-right">
                <p className="text-xs font-black uppercase text-muted-foreground">
                  Total
                </p>
                <p className="text-2xl font-black">{announcements.length}</p>
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              {announcements.map((announcement) => (
                <article
                  className="grid gap-4 rounded-md border bg-white p-4 lg:grid-cols-[1fr_auto]"
                  key={announcement.id}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-secondary px-2.5 py-1 text-[11px] font-black text-brand-blue">
                        {mapAnnouncementCategory(announcement.category)}
                      </span>
                      {announcement.featured ? (
                        <span className="rounded bg-brand-gold/15 px-2.5 py-1 text-[11px] font-black text-brand-gold">
                          Featured
                        </span>
                      ) : null}
                      <span
                        className={`rounded px-2.5 py-1 text-[11px] font-black ${
                          announcement.published
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {announcement.published ? "Published" : "Draft"}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDate(announcement.publishedAt)}
                      </span>
                    </div>
                    <h2 className="mt-3 text-lg font-black leading-6">
                      {announcement.title}
                    </h2>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-brand-ink">
                      {announcement.excerpt}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    <Button asChild size="sm" variant="gold">
                      <Link href={`/dashboard/announcements/${announcement.id}/edit`}>
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Link>
                    </Button>
                    {announcement.documentUrl ? (
                      <Button asChild size="sm" variant="outline">
                        <Link href={announcement.documentUrl}>
                          <Download className="h-4 w-4" />
                          Attachment
                        </Link>
                      </Button>
                    ) : null}
                    {announcement.published ? (
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/announcements/${announcement.slug}`}>
                          <Eye className="h-4 w-4" />
                          View Public
                        </Link>
                      </Button>
                    ) : null}
                    <DeleteConfirmButton
                      action={deleteAnnouncementAction}
                      id={announcement.id}
                      itemName={announcement.title}
                      title="Delete announcement?"
                    />
                  </div>
                </article>
              ))}
            </div>

            {announcements.length === 0 ? (
              <div className="mt-6 rounded-md border bg-white p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <Megaphone className="h-7 w-7" />
                </div>
                <p className="mt-4 text-lg font-black">No announcements yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Create the first announcement for the website.
                </p>
                <Button asChild className="mt-5" variant="gold">
                  <Link href="/dashboard/announcements/new">
                    Create Announcement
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

function mapAnnouncementCategory(value: string) {
  const categories: Record<string, string> = {
    NOTICES: "Notices",
    SERVICE_PROVIDERS: "Service Providers",
    MEMBER_UPDATES: "Member Updates",
    DOWNLOADS: "Downloads"
  };

  return categories[value] || "Notices";
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC"
  }).format(date);
}
