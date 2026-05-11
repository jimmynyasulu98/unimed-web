import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Megaphone } from "lucide-react";
import { CreateAnnouncementForm } from "@/components/create-announcement-form";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Announcement | UNIMED CMS",
  description: "Edit an existing UNIMED website announcement.",
  robots: {
    index: false,
    follow: false
  }
};

type EditAnnouncementPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditAnnouncementPage({
  params
}: EditAnnouncementPageProps) {
  await requireDashboardUser();
  const { id } = await params;
  const announcement = await prisma.announcement.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      category: true,
      excerpt: true,
      content: true,
      imageUrl: true,
      documentUrl: true,
      featured: true,
      published: true,
      publishedAt: true
    }
  });

  if (!announcement) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#f6f9fd] px-5 py-8 text-brand-navy">
      <main className="mx-auto max-w-4xl">
        <Card className="shadow-soft">
          <CardContent className="p-6 md:p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue text-white">
              <Megaphone className="h-7 w-7" />
            </div>
            <p className="mt-5 text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
              Announcements
            </p>
            <h1 className="mt-3 text-3xl font-black">Edit announcement</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Update the announcement details. The public URL slug remains stable
              so existing links do not break.
            </p>

            <div className="mt-7">
              <CreateAnnouncementForm
                mode="edit"
                initialValues={{
                  id: announcement.id,
                  title: announcement.title,
                  category: announcement.category,
                  excerpt: announcement.excerpt,
                  content: announcement.content || "",
                  imageUrl: announcement.imageUrl || "",
                  documentUrl: announcement.documentUrl || "",
                  publishedAt: announcement.publishedAt.toISOString().slice(0, 10),
                  featured: announcement.featured,
                  published: announcement.published
                }}
              />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
