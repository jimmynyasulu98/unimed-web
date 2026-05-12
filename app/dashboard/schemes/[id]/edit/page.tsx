import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { CoverForm } from "@/components/cover-form";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Cover | UNIMED CMS",
  description: "Edit an existing UNIMED cover.",
  robots: {
    index: false,
    follow: false
  }
};

type EditCoverPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditCoverPage({ params }: EditCoverPageProps) {
  await requireDashboardUser();
  const { id } = await params;
  const latestFinancialYear = await prisma.financialYear.findFirst({
    where: {
      published: true
    },
    orderBy: [
      {
        startsAt: "desc"
      },
      {
        sortOrder: "desc"
      }
    ],
    select: {
      id: true
    }
  });
  const cover = await prisma.cover.findUnique({
    where: { id },
    include: {
      benefitRows: {
        ...(latestFinancialYear
          ? {
              where: {
                financialYearId: latestFinancialYear.id
              }
            }
          : {}),
        orderBy: {
          sortOrder: "asc"
        }
      },
      faqs: {
        orderBy: {
          sortOrder: "asc"
        }
      }
    }
  });

  if (!cover) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#f6f9fd] px-5 py-8 text-brand-navy">
      <main className="mx-auto max-w-5xl">
        <Card className="shadow-soft">
          <CardContent className="p-6 md:p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue text-white">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <p className="mt-5 text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
              Schemes / Covers
            </p>
            <h1 className="mt-3 text-3xl font-black">Edit cover</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Update cover information. The slug stays stable so public links do
              not break.
            </p>

            <div className="mt-7">
              <CoverForm
                mode="edit"
                initialValues={{
                  id: cover.id,
                  title: cover.title,
                  audience: cover.audience,
                  description: cover.description,
                  eligibilitySummary: cover.eligibilitySummary || "",
                  waitingPeriod: cover.waitingPeriod || "",
                  annualLimit: cover.annualLimit || "",
                  hospitalCover: cover.hospitalCover || "",
                  eligibilityDetails: cover.eligibilityDetails.join("\n"),
                  waitingPeriodDetails: cover.waitingPeriodDetails.join("\n"),
                  noteTitle: cover.noteTitle || "",
                  noteItems: cover.noteItems.join("\n"),
                  schedulePdfUrl: cover.schedulePdfUrl || "",
                  sortOrder: String(cover.sortOrder),
                  published: cover.published,
                  benefitRows: cover.benefitRows.map((benefit) => ({
                    id: benefit.id,
                    category: benefit.category,
                    details: benefit.details.join("\n"),
                    icon: benefit.icon || ""
                  })),
                  faqs: cover.faqs.map((faq) => ({
                    id: faq.id,
                    question: faq.question,
                    answer: faq.answer
                  }))
                }}
              />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
