import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { FinancialYearForm } from "@/components/financial-year-form";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Financial Year | UNIMED CMS",
  description: "Edit a UNIMED financial year.",
  robots: {
    index: false,
    follow: false
  }
};

type EditFinancialYearPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditFinancialYearPage({
  params
}: EditFinancialYearPageProps) {
  await requireDashboardUser();
  const { id } = await params;
  const financialYear = await prisma.financialYear.findUnique({
    where: { id },
    select: {
      id: true,
      label: true,
      startsAt: true,
      endsAt: true,
      sortOrder: true,
      published: true
    }
  });

  if (!financialYear) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#f6f9fd] px-5 py-8 text-brand-navy">
      <main className="mx-auto max-w-3xl">
        <Card className="shadow-soft">
          <CardContent className="p-6 md:p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue text-white">
              <CalendarDays className="h-7 w-7" />
            </div>
            <p className="mt-5 text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
              Financial Years
            </p>
            <h1 className="mt-3 text-3xl font-black">Edit financial year</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Changes to the latest published financial year will appear on
              public cover benefit pages.
            </p>

            <div className="mt-7">
              <FinancialYearForm
                mode="edit"
                initialValues={{
                  id: financialYear.id,
                  label: financialYear.label,
                  startsAt: toDateInputValue(financialYear.startsAt),
                  endsAt: toDateInputValue(financialYear.endsAt),
                  sortOrder: String(financialYear.sortOrder),
                  published: financialYear.published
                }}
              />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function toDateInputValue(date: Date) {
  return date.toISOString().slice(0, 10);
}
