import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FileText } from "lucide-react";
import { DownloadForm } from "@/components/download-form";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Download | UNIMED CMS",
  description: "Edit an existing UNIMED website download.",
  robots: {
    index: false,
    follow: false
  }
};

type EditDownloadPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditDownloadPage({ params }: EditDownloadPageProps) {
  await requireDashboardUser();
  const { id } = await params;
  const download = await prisma.download.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      category: true,
      fileType: true,
      href: true,
      sortOrder: true,
      published: true
    }
  });

  if (!download) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#f6f9fd] px-5 py-8 text-brand-navy">
      <main className="mx-auto max-w-4xl">
        <Card className="shadow-soft">
          <CardContent className="p-6 md:p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue text-white">
              <FileText className="h-7 w-7" />
            </div>
            <p className="mt-5 text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
              Downloads
            </p>
            <h1 className="mt-3 text-3xl font-black">Edit download</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Update the download details. The public download route remains
              stable so existing links do not break.
            </p>

            <div className="mt-7">
              <DownloadForm
                mode="edit"
                initialValues={{
                  id: download.id,
                  title: download.title,
                  category: download.category,
                  description: download.description,
                  fileType: download.fileType,
                  href: download.href,
                  sortOrder: String(download.sortOrder),
                  published: download.published
                }}
              />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
