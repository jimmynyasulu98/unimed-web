import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ImageIcon } from "lucide-react";
import { GalleryForm } from "@/components/gallery-form";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Gallery Photo | UNIMED CMS",
  description: "Edit an existing UNIMED website gallery photo.",
  robots: {
    index: false,
    follow: false
  }
};

type EditGalleryItemPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditGalleryItemPage({
  params
}: EditGalleryItemPageProps) {
  await requireDashboardUser();
  const { id } = await params;
  const item = await prisma.event.findUnique({
    where: { id },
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

  if (!item) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#f6f9fd] px-5 py-8 text-brand-navy">
      <main className="mx-auto max-w-4xl">
        <Card className="shadow-soft">
          <CardContent className="p-6 md:p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue text-white">
              <ImageIcon className="h-7 w-7" />
            </div>
            <p className="mt-5 text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
              Gallery
            </p>
            <h1 className="mt-3 text-3xl font-black">Edit gallery photo</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Update the gallery photo, caption, category and publication state.
            </p>

            <div className="mt-7">
              <GalleryForm
                mode="edit"
                initialValues={{
                  id: item.id,
                  title: item.title,
                  category: item.category,
                  description: item.description || "",
                  imageUrl: item.imageUrl || "",
                  altText: item.altText || "",
                  location: item.location || "",
                  startsAt: item.startsAt.toISOString().slice(0, 10),
                  featured: item.featured,
                  published: item.published
                }}
              />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
