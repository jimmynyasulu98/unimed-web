import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BriefcaseBusiness } from "lucide-react";
import { VacancyForm } from "@/components/vacancy-form";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Vacancy | UNIMED CMS",
  description: "Edit a UNIMED website vacancy.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function EditVacancyPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  await requireDashboardUser();
  const { id } = await params;
  const vacancy = await prisma.vacancy.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      summary: true,
      description: true,
      department: true,
      location: true,
      employmentType: true,
      applicationUrl: true,
      documentUrl: true,
      closingDate: true,
      publishedAt: true,
      status: true
    }
  });

  if (!vacancy) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#f6f9fd] px-5 py-8 text-brand-navy">
      <main className="mx-auto max-w-4xl">
        <Card className="shadow-soft">
          <CardContent className="p-6 md:p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue text-white">
              <BriefcaseBusiness className="h-7 w-7" />
            </div>
            <p className="mt-5 text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
              Vacancies
            </p>
            <h1 className="mt-3 text-3xl font-black">Edit vacancy</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Update the recruitment notice, publication status and supporting
              document.
            </p>

            <div className="mt-7">
              <VacancyForm
                initialValues={{
                  id: vacancy.id,
                  title: vacancy.title,
                  summary: vacancy.summary,
                  description: vacancy.description || "",
                  department: vacancy.department || "",
                  location: vacancy.location || "",
                  employmentType: vacancy.employmentType || "",
                  applicationUrl: vacancy.applicationUrl || "",
                  documentUrl: vacancy.documentUrl || "",
                  closingDate: formatInputDate(vacancy.closingDate),
                  publishedAt: formatInputDate(vacancy.publishedAt),
                  status: vacancy.status
                }}
                mode="edit"
              />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function formatInputDate(value: Date | null) {
  return value?.toISOString().slice(0, 10) || "";
}
