import type { Metadata } from "next";
import { BriefcaseBusiness } from "lucide-react";
import { VacancyForm } from "@/components/vacancy-form";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Add Vacancy | UNIMED CMS",
  description: "Add a new UNIMED website vacancy.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function NewVacancyPage() {
  await requireDashboardUser();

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
            <h1 className="mt-3 text-3xl font-black">Add vacancy</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Add recruitment notices, supporting documents and application
              links for the public vacancies page.
            </p>

            <div className="mt-7">
              <VacancyForm />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
