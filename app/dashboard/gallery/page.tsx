import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Eye,
  ImageIcon,
  Pencil,
  Plus
} from "lucide-react";
import { deleteGalleryItemAction } from "@/app/dashboard/gallery/actions";
import { DeleteConfirmButton } from "@/components/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Gallery | UNIMED CMS",
  description: "Manage UNIMED website gallery photos.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardGalleryPage() {
  await requireDashboardUser();
  const galleryItems = await prisma.event.findMany({
    orderBy: [
      {
        startsAt: "desc"
      },
      {
        title: "asc"
      }
    ],
    select: {
      id: true,
      title: true,
      category: true,
      description: true,
      imageUrl: true,
      altText: true,
      location: true,
      startsAt: true,
      featured: true,
      published: true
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
            <Link href="/dashboard/gallery/new">
              <Plus className="h-4 w-4" />
              Add Gallery Photo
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
                <h1 className="mt-2 text-3xl font-black">Gallery</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Add, edit or remove public gallery photos for member services,
                  outreach, scheme activities and UNIMED events.
                </p>
              </div>
              <div className="rounded-md bg-secondary px-4 py-3 text-right">
                <p className="text-xs font-black uppercase text-muted-foreground">
                  Total
                </p>
                <p className="text-2xl font-black">{galleryItems.length}</p>
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              {galleryItems.map((item) => (
                <article
                  className="grid gap-4 rounded-md border bg-white p-4 lg:grid-cols-[180px_1fr_auto]"
                  key={item.id}
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-md border bg-secondary">
                    {item.imageUrl ? (
                      <Image
                        alt={item.altText || item.title}
                        className="object-cover"
                        fill
                        sizes="180px"
                        src={item.imageUrl}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-brand-blue">
                        <ImageIcon className="h-8 w-8" />
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-secondary px-2.5 py-1 text-[11px] font-black text-brand-blue">
                        {mapEventCategory(item.category)}
                      </span>
                      {item.featured ? (
                        <span className="rounded bg-brand-gold/15 px-2.5 py-1 text-[11px] font-black text-brand-gold">
                          Featured
                        </span>
                      ) : null}
                      <span
                        className={`rounded px-2.5 py-1 text-[11px] font-black ${
                          item.published
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.published ? "Published" : "Draft"}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDate(item.startsAt)}
                      </span>
                    </div>
                    <h2 className="mt-3 text-lg font-black leading-6">
                      {item.title}
                    </h2>
                    {item.description ? (
                      <p className="mt-2 max-w-3xl text-sm leading-6 text-brand-ink">
                        {item.description}
                      </p>
                    ) : null}
                    {item.location ? (
                      <p className="mt-2 text-xs font-semibold text-muted-foreground">
                        {item.location}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    <Button asChild size="sm" variant="gold">
                      <Link href={`/dashboard/gallery/${item.id}/edit`}>
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Link>
                    </Button>
                    {item.published ? (
                      <Button asChild size="sm" variant="outline">
                        <Link href="/gallery">
                          <Eye className="h-4 w-4" />
                          View Public
                        </Link>
                      </Button>
                    ) : null}
                    <DeleteConfirmButton
                      action={deleteGalleryItemAction}
                      id={item.id}
                      itemName={item.title}
                      title="Delete gallery photo?"
                    />
                  </div>
                </article>
              ))}
            </div>

            {galleryItems.length === 0 ? (
              <div className="mt-6 rounded-md border bg-white p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <ImageIcon className="h-7 w-7" />
                </div>
                <p className="mt-4 text-lg font-black">No gallery photos yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Add the first photo for the public gallery.
                </p>
                <Button asChild className="mt-5" variant="gold">
                  <Link href="/dashboard/gallery/new">
                    Add Gallery Photo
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

function mapEventCategory(value: string) {
  const categories: Record<string, string> = {
    MEMBER_SERVICES: "Member Services",
    STUDENT_COVER: "Student Cover",
    RETIREES: "Retirees",
    EVENTS: "Events",
    OFFICE: "Office",
    SCHEME_ACTIVITIES: "Scheme Activities",
    UNIVERSITY_OUTREACH: "University Outreach"
  };

  return categories[value] || "Events";
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC"
  }).format(date);
}
