import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Stethoscope } from "lucide-react";
import { ServiceProviderForm } from "@/components/service-provider-form";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Service Provider | UNIMED CMS",
  description: "Edit an existing UNIMED service provider.",
  robots: {
    index: false,
    follow: false
  }
};

type EditServiceProviderPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditServiceProviderPage({
  params
}: EditServiceProviderPageProps) {
  await requireDashboardUser();
  const { id } = await params;
  const provider = await prisma.serviceProvider.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      region: true,
      district: true,
      cover: true,
      services: true,
      specializedServices: true,
      serviceTypes: true,
      ownership: true,
      acceptsCompZikomoCompEx: true,
      acceptsStandardAbaleStandardEx: true,
      acceptsStudent: true,
      published: true
    }
  });

  if (!provider) {
    notFound();
  }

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
            <h1 className="mt-3 text-3xl font-black">Edit service provider</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Update provider details. The public service provider directory
              will use the latest published data.
            </p>

            <div className="mt-7">
              <ServiceProviderForm
                mode="edit"
                initialValues={{
                  id: provider.id,
                  name: provider.name,
                  region: provider.region,
                  district: provider.district,
                  cover: provider.cover,
                  services: provider.services,
                  specializedServices: provider.specializedServices || "",
                  serviceTypes: provider.serviceTypes,
                  ownership: provider.ownership,
                  acceptsCompZikomoCompEx: provider.acceptsCompZikomoCompEx,
                  acceptsStandardAbaleStandardEx:
                    provider.acceptsStandardAbaleStandardEx,
                  acceptsStudent: provider.acceptsStudent,
                  published: provider.published
                }}
              />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
