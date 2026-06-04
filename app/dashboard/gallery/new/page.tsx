import type { Metadata } from "next";
import { ImageIcon } from "lucide-react";
import { GalleryForm } from "@/components/gallery-form";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Add Gallery Photo | UNIMED CMS",
  description: "Add a new UNIMED website gallery photo.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function NewGalleryItemPage() {
  await requireDashboardUser();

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
            <h1 className="mt-3 text-3xl font-black">Add gallery photo</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Add a photo to the public gallery. Image paths can be local public
              paths or URLs from the configured storage provider.
            </p>

            <div className="mt-7">
              <GalleryForm />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
