import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Download,
  Eye,
  FileText,
  Pencil,
  Plus
} from "lucide-react";
import { deleteServiceProviderAction } from "@/app/dashboard/service-providers/actions";
import { DeleteConfirmButton } from "@/components/delete-confirm-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { providerListDownloadConfigs } from "@/lib/service-provider-downloads";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Service Providers | UNIMED CMS",
  description: "Manage UNIMED service providers.",
  robots: {
    index: false,
    follow: false
  }
};

export default async function DashboardServiceProvidersPage() {
  await requireDashboardUser();
  const [providers, providerListDownloads] = await Promise.all([
    prisma.serviceProvider.findMany({
      orderBy: [
        {
          region: "asc"
        },
        {
          district: "asc"
        },
        {
          name: "asc"
        }
      ],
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
    }),
    prisma.download.findMany({
      where: {
        category: "PROVIDER_LISTS",
        slug: {
          in: providerListDownloadConfigs.map((config) => config.slug)
        }
      },
      select: {
        id: true,
        title: true,
        slug: true,
        fileType: true,
        href: true,
        published: true,
        updatedAt: true
      }
    })
  ]);
  const providerListDownloadsBySlug = new Map(
    providerListDownloads.map((download) => [download.slug, download])
  );

  return (
    <div className="min-h-screen bg-[#f6f9fd] px-5 py-8 text-brand-navy">
      <main className="mx-auto grid max-w-6xl gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
          <Button asChild variant="gold">
            <Link href="/dashboard/service-providers/new">
              <Plus className="h-4 w-4" />
              Add Provider
            </Link>
          </Button>
        </div>

        <Card className="shadow-soft">
          <CardContent className="p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.16em] text-brand-gold">
                  UNIMED CMS
                </p>
                <h1 className="mt-2 text-3xl font-black">Service Providers</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Add, edit or remove approved providers shown on the public
                  service providers directory. Update the regional provider list
                  documents here whenever the approved network changes.
                </p>
              </div>
              <div className="rounded-md bg-secondary px-4 py-3 text-right">
                <p className="text-xs font-black uppercase text-muted-foreground">
                  Total
                </p>
                <p className="text-2xl font-black">{providers.length}</p>
              </div>
            </div>

            <div className="border-b py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black">
                    Regional provider documents
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    These files power the public Download Document button for
                    each selected region.
                  </p>
                </div>
                <Button asChild variant="outline">
                  <Link href="/dashboard/downloads">
                    <FileText className="h-4 w-4" />
                    Manage Downloads
                  </Link>
                </Button>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {providerListDownloadConfigs.map((config) => {
                  const download = providerListDownloadsBySlug.get(config.slug);
                  const documentHref =
                    download?.href && !download.href.startsWith("/downloads#")
                      ? download.href
                      : config.fallbackHref;

                  return (
                    <article
                      className="rounded-md border bg-white p-4"
                      key={config.slug}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-secondary px-2.5 py-1 text-[11px] font-black text-brand-blue">
                          {config.region}
                        </span>
                        <span
                          className={`rounded px-2.5 py-1 text-[11px] font-black ${
                            download?.published
                              ? "bg-green-100 text-green-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {download?.published ? "Published" : "Draft/Missing"}
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm font-black leading-5">
                        {download?.title || config.title}
                      </h3>
                      <p className="mt-2 break-all text-xs font-semibold leading-5 text-muted-foreground">
                        {documentHref}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {download ? (
                          <>
                            <Button asChild size="sm" variant="gold">
                              <Link href={`/dashboard/downloads/${download.id}/edit`}>
                                <Pencil className="h-4 w-4" />
                                Edit Document
                              </Link>
                            </Button>
                            <Button asChild size="sm" variant="outline">
                              <Link href={documentHref}>
                                <Download className="h-4 w-4" />
                                File
                              </Link>
                            </Button>
                          </>
                        ) : (
                          <Button asChild size="sm" variant="gold">
                            <Link href="/dashboard/downloads/new">
                              <Plus className="h-4 w-4" />
                              Add Document
                            </Link>
                          </Button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              {providers.map((provider) => (
                <article
                  className="grid gap-4 rounded-md border bg-white p-4 xl:grid-cols-[1fr_auto]"
                  key={provider.id}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-secondary px-2.5 py-1 text-[11px] font-black text-brand-blue">
                        {mapProviderRegion(provider.region)}
                      </span>
                      <span className="rounded border px-2.5 py-1 text-[11px] font-black text-brand-navy">
                        {mapProviderCover(provider.cover)}
                      </span>
                      <span
                        className={`rounded px-2.5 py-1 text-[11px] font-black ${
                          provider.published
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {provider.published ? "Published" : "Draft"}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {provider.district} · {provider.ownership}
                      </span>
                    </div>
                    <h2 className="mt-3 text-lg font-black leading-6">
                      {provider.name}
                    </h2>
                    <p className="mt-2 max-w-3xl text-sm leading-6 text-brand-ink">
                      {provider.services}
                    </p>
                    {provider.specializedServices ? (
                      <p className="mt-1 max-w-3xl text-xs leading-5 text-muted-foreground">
                        Specialised: {provider.specializedServices}
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {provider.serviceTypes.map((serviceType) => (
                        <span
                          className="rounded-full bg-brand-blue/10 px-2.5 py-1 text-[11px] font-black text-brand-blue"
                          key={serviceType}
                        >
                          {mapProviderService(serviceType)}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-black">
                      <AccessPill
                        allowed={provider.acceptsCompZikomoCompEx}
                        label="COMP / ZIKOMO / COMP EX"
                      />
                      <AccessPill
                        allowed={provider.acceptsStandardAbaleStandardEx}
                        label="STANDARD / ABALE / STANDARD EX"
                      />
                      <AccessPill
                        allowed={provider.acceptsStudent}
                        label="STUDENT"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                    <Button asChild size="sm" variant="gold">
                      <Link href={`/dashboard/service-providers/${provider.id}/edit`}>
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Link>
                    </Button>
                    {provider.published ? (
                      <Button asChild size="sm" variant="outline">
                        <Link href="/service-providers">
                          <Eye className="h-4 w-4" />
                          View
                        </Link>
                      </Button>
                    ) : null}
                    <DeleteConfirmButton
                      action={deleteServiceProviderAction}
                      id={provider.id}
                      itemName={provider.name}
                      title="Delete service provider?"
                    />
                  </div>
                </article>
              ))}
            </div>

            {providers.length === 0 ? (
              <div className="mt-6 rounded-md border bg-white p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <Building2 className="h-7 w-7" />
                </div>
                <p className="mt-4 text-lg font-black">No providers yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Add the first approved service provider.
                </p>
                <Button asChild className="mt-5" variant="gold">
                  <Link href="/dashboard/service-providers/new">
                    Add Provider
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function AccessPill({ allowed, label }: { allowed: boolean; label: string }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 ${
        allowed ? "bg-green-100 text-green-700" : "bg-red-50 text-red-700"
      }`}
    >
      {label}: {allowed ? "Yes" : "No"}
    </span>
  );
}

function mapProviderRegion(value: string) {
  const regions: Record<string, string> = {
    SOUTHERN: "Southern Region",
    CENTRAL: "Central Region",
    NORTHERN: "Northern Region"
  };

  return regions[value] || "Southern Region";
}

function mapProviderCover(value: string) {
  const covers: Record<string, string> = {
    FULL: "100%",
    EIGHTY_FIVE: "85%",
    LIMIT: "Limit"
  };

  return covers[value] || "Limit";
}

function mapProviderService(value: string) {
  const services: Record<string, string> = {
    HOSPITAL: "Hospital",
    OPTICAL: "Optical",
    DENTAL: "Dental",
    PHARMACY: "Pharmacy",
    DIAGNOSTICS: "Diagnostics"
  };

  return services[value] || "Hospital";
}
