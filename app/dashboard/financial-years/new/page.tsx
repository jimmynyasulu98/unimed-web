import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import { FinancialYearForm } from "@/components/financial-year-form";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Add Financial Year | UNIMED CMS",
  description: "Add a new UNIMED financial year.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function NewFinancialYearPage() {
  await requireDashboardUser();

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
            <h1 className="mt-3 text-3xl font-black">Add financial year</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              The latest published financial year appears on cover details as
              the benefits year label.
            </p>

            <div className="mt-7">
              <FinancialYearForm />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
