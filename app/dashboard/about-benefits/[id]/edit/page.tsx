import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FileText } from "lucide-react";
import { AboutBenefitForm } from "@/components/about-benefit-form";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { normalizeAboutBenefitIcon } from "@/lib/about-benefit-icons";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit About Benefit | UNIMED CMS",
  description: "Edit an existing about page benefit card.",
  robots: {
    index: false,
    follow: false
  }
};

type EditAboutBenefitPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditAboutBenefitPage({
  params
}: EditAboutBenefitPageProps) {
  await requireDashboardUser();
  const { id } = await params;
  const benefit = await prisma.aboutBenefit.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      text: true,
      icon: true,
      sortOrder: true,
      published: true
    }
  });

  if (!benefit) {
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
              About Benefits
            </p>
            <h1 className="mt-3 text-3xl font-black">Edit benefit</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Update the benefit card shown on the public about page.
            </p>

            <div className="mt-7">
              <AboutBenefitForm
                mode="edit"
                initialValues={{
                  id: benefit.id,
                  title: benefit.title,
                  text: benefit.text,
                  icon: normalizeAboutBenefitIcon(benefit.icon),
                  sortOrder: String(benefit.sortOrder),
                  published: benefit.published
                }}
              />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
