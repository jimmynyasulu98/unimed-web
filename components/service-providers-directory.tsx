"use client";

import { Check, Download, Search } from "lucide-react";
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  parseProviderCover,
  parseProviderRegion,
  parseProviderService,
  providerCoverToParam,
  providerRegionToParam,
  providerServiceToParam
} from "@/lib/service-provider-filters";
import {
  serviceProviders,
  type ProviderCover,
  type ProviderRegion,
  type ProviderService,
  type ServiceProvider
} from "@/lib/service-providers-data";
import {
  getFallbackProviderListDownloadLinks,
  type ProviderListDownloadLinks
} from "@/lib/service-provider-downloads";

const regions: ProviderRegion[] = [
  "Southern Region",
  "Central Region",
  "Northern Region"
];

const serviceTypes: ProviderService[] = [
  "Hospital",
  "Optical",
  "Dental",
  "Pharmacy",
];
const covers: ProviderCover[] = ["100%", "85%", "Limit"];

export function ServiceProvidersDirectory({
  downloadLinks = getFallbackProviderListDownloadLinks(),
  providers = serviceProviders
}: {
  downloadLinks?: ProviderListDownloadLinks;
  providers?: ServiceProvider[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchParamString = searchParams?.toString() || "";
  const [query, setQuery] = useState("");
  const region = parseProviderRegion(searchParams?.get("region") || null);
  const serviceType = parseProviderService(searchParams?.get("service") || null);
  const cover = parseProviderCover(searchParams?.get("cover") || null);

  function updateFilterUrl({
    nextCover = cover,
    nextRegion = region,
    nextServiceType = serviceType
  }: {
    nextCover?: ProviderCover | "All";
    nextRegion?: ProviderRegion;
    nextServiceType?: ProviderService | "All";
  }) {
    const params = new URLSearchParams(searchParamString);
    params.set("region", providerRegionToParam(nextRegion));

    if (nextServiceType === "All") {
      params.delete("service");
    } else {
      params.set("service", providerServiceToParam(nextServiceType));
    }

    if (nextCover === "All") {
      params.delete("cover");
    } else {
      params.set("cover", providerCoverToParam(nextCover));
    }

    const queryString = params.toString();
    router.replace(
      `${pathname}${queryString ? `?${queryString}` : ""}#provider-directory`,
      { scroll: false }
    );
  }

  const searchTerm = query.trim().toLowerCase();
  const filteredProviders = providers
    .filter((provider) => {
      const matchesRegion = provider.region === region;
      const matchesService =
        serviceType === "All" || provider.serviceTypes.includes(serviceType);
      const matchesCover = cover === "All" || provider.cover === cover;
      const searchable = [
        provider.name,
        provider.district,
        provider.cover,
        provider.services,
        provider.specializedServices || "",
        provider.ownership,
        provider.region,
        ...provider.serviceTypes
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesRegion &&
        matchesService &&
        matchesCover &&
        (!searchTerm || searchable.includes(searchTerm))
      );
    })
    .sort((firstProvider, secondProvider) =>
      firstProvider.name.localeCompare(secondProvider.name, undefined, {
        sensitivity: "base"
      })
    );

  const regionProviderCount = providers.filter(
    (provider) => provider.region === region
  ).length;

  return (
    <section className="container pb-10" id="provider-directory">
      <div className="rounded-md border bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-4 lg:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search service providers</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <input
              className="h-12 w-full rounded-md border border-input bg-background pl-12 pr-4 text-sm outline-none ring-offset-background transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search provider, district or service"
              type="search"
              value={query}
            />
          </label>
          <Button asChild className="h-12" variant="gold">
            <a href={downloadLinks[region]}>
              <Download className="h-4 w-4" />
              Download Document
            </a>
          </Button>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {regions.map((item) => (
            <FilterButton
              active={region === item}
              key={item}
              onClick={() => updateFilterUrl({ nextRegion: item })}
            >
              {item}
            </FilterButton>
          ))}
          {serviceTypes.map((item) => (
            <FilterButton
              active={serviceType === item}
              key={item}
              onClick={() => {
                const nextServiceType = serviceType === item ? "All" : item;
                updateFilterUrl({ nextServiceType });
              }}
            >
              {formatServiceFilter(item)}
            </FilterButton>
          ))}
          {covers.map((item) => (
            <FilterButton
              active={cover === item}
              key={item}
              onClick={() => {
                const nextCover = cover === item ? "All" : item;
                updateFilterUrl({ nextCover });
              }}
            >
              {item === "Limit" ? "Limit Cover" : `${item} Cover`}
            </FilterButton>
          ))}
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-md border bg-white shadow-none">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] table-fixed text-left text-[12px] leading-5">
            <colgroup>
              <col className="w-[15%]" />
              <col className="w-[11%]" />
              <col className="w-[7%]" />
              <col className="w-[15%]" />
              <col className="w-[22%]" />
              <col className="w-[9%]" />
              <col className="w-[7%]" />
              <col className="w-[8%]" />
              <col className="w-[6%]" />
            </colgroup>
            <thead className="bg-secondary text-[11px] uppercase leading-4 text-brand-navy">
              <tr>
                <th className="px-3 py-3 font-black" rowSpan={2}>Provider</th>
                <th className="px-3 py-3 font-black" rowSpan={2}>District</th>
                <th className="px-3 py-3 font-black" rowSpan={2}>Cover</th>
                <th className="px-3 py-3 font-black" rowSpan={2}>Services</th>
                <th className="px-3 py-3 font-black" rowSpan={2}>Specialised Services</th>
                <th className="px-3 py-3 font-black" rowSpan={2}>Ownership</th>
                <th className="border-l px-2 py-2 text-center font-black" colSpan={3}>
                  Covers Accepted
                </th>
              </tr>
              <tr>
                <th className="border-l px-2 py-2 text-center font-black">
                  COMP, ZIKOMO, COMP EX
                </th>
                <th className="px-2 py-2 text-center font-black">
                  STANDARD, ABALE, STANDARD EX
                </th>
                <th className="px-2 py-2 text-center font-black">STUDENT</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredProviders.map((provider) => (
                <tr key={`${provider.region}-${provider.name}-${provider.district}`}>
                  <td className="break-words px-3 py-3 font-black text-brand-ink">
                    {provider.name}
                  </td>
                  <td className="break-words px-3 py-3 text-brand-ink">{provider.district}</td>
                  <td className="px-3 py-3 font-bold text-brand-blue">
                    {provider.cover}
                  </td>
                  <td className="break-words px-3 py-3 text-brand-ink">{provider.services}</td>
                  <td className="break-words px-3 py-3 text-brand-ink">
                    {provider.specializedServices || "-"}
                  </td>
                  <td className="break-words px-3 py-3 text-brand-ink">{provider.ownership}</td>
                  <td className="border-l px-2 py-3">
                    <AccessMark
                      allowed={provider.coverAccess.compZikomoCompEx}
                      label={`${provider.name} accepts COMP, ZIKOMO and COMP EX`}
                    />
                  </td>
                  <td className="px-2 py-3">
                    <AccessMark
                      allowed={provider.coverAccess.standardAbaleStandardEx}
                      label={`${provider.name} accepts STANDARD, ABALE and STANDARD EX`}
                    />
                  </td>
                  <td className="px-2 py-3">
                    <AccessMark
                      allowed={provider.coverAccess.student}
                      label={`${provider.name} accepts STUDENT`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t px-5 py-3 text-center text-xs text-muted-foreground">
          Showing {filteredProviders.length} of{" "}
          {regionProviderCount} providers in {region}
        </div>
      </div>
    </section>
  );
}

function AccessMark({
  allowed,
  label
}: {
  allowed: boolean;
  label: string;
}) {
  return (
    <span
      aria-label={allowed ? label : label.replace("accepts", "does not accept")}
      className="flex justify-center"
      role="img"
      title={allowed ? "Accepted" : "Not accepted"}
    >
      <span
        className={`flex h-4 w-4 items-center justify-center rounded border ${
          allowed
            ? "border-brand-blue bg-brand-blue text-white"
            : "border-muted-foreground/40 bg-white"
        }`}
      >
        {allowed ? <Check className="h-3 w-3" /> : null}
      </span>
    </span>
  );
}

function formatServiceFilter(service: ProviderService) {
  if (service === "Diagnostics") {
    return "Diagnostics";
  }

  if (service === "Pharmacy") {
    return "Pharmacies";
  }

  if (service === "Dental") {
    return "Dental";
  }

  return `${service}s`;
}

function FilterButton({
  active,
  children,
  onClick
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      className={`rounded-md border px-4 py-2 text-sm font-bold transition ${
        active
          ? "border-brand-blue bg-brand-blue text-white"
          : "border-brand-blue text-brand-blue hover:bg-secondary"
      }`}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}
