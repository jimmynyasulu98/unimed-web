import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { AboutBenefitForm } from "@/components/about-benefit-form";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Add About Benefit | UNIMED CMS",
  description: "Add a new about page benefit card.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function NewAboutBenefitPage() {
  await requireDashboardUser();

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
            <h1 className="mt-3 text-3xl font-black">Add benefit</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Create a card for the &quot;Why Choose UNIMED Over Other Schemes?&quot;
              section on the public about page.
            </p>

            <div className="mt-7">
              <AboutBenefitForm />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
