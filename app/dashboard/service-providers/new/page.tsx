import type { Metadata } from "next";
import { Stethoscope } from "lucide-react";
import { ServiceProviderForm } from "@/components/service-provider-form";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Add Service Provider | UNIMED CMS",
  description: "Add a new UNIMED service provider.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function NewServiceProviderPage() {
  await requireDashboardUser();

  return (
    <div className="min-h-screen bg-[#f6f9fd] px-5 py-8 text-brand-navy">
      <main className="mx-auto max-w-4xl">
        <Card className="shadow-soft">
          <CardContent className="p-6 md:p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue text-white">
              <Stethoscope className="h-7 w-7" />
            </div>
            <p className="mt-5 text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
              Service Providers
            </p>
            <h1 className="mt-3 text-3xl font-black">Add service provider</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Add provider details, cover percentage, service types, ownership
              and accepted cover groups.
            </p>

            <div className="mt-7">
              <ServiceProviderForm />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
