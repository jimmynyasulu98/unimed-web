"use client";

import { Check, Download, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  serviceProviderPdfLinks,
  serviceProviders,
  type ProviderCover,
  type ProviderRegion,
  type ProviderService,
  type ServiceProvider
} from "@/lib/service-providers-data";
import { absoluteUrl } from "@/lib/site-config";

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
  "Diagnostics"
];
const covers: ProviderCover[] = ["100%", "85%", "Limit"];

export function ServiceProvidersDirectory({
  providers = serviceProviders
}: {
  providers?: ServiceProvider[];
}) {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState<ProviderRegion>("Southern Region");
  const [serviceType, setServiceType] = useState<ProviderService | "All">("All");
  const [cover, setCover] = useState<ProviderCover | "All">("All");

  const filteredProviders = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return providers.filter((provider) => {
      const matchesRegion = provider.region === region;
      const matchesService =
        serviceType === "All" || provider.serviceTypes.includes(serviceType);
      const matchesCover = cover === "All" || provider.cover === cover;
      const searchable = [
        provider.name,
        provider.district,
        provider.cover,
        provider.services,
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
    });
  }, [cover, providers, query, region, serviceType]);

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
            <a href={absoluteUrl(serviceProviderPdfLinks[region])}>
              <Download className="h-4 w-4" />
              Download PDF
            </a>
          </Button>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {regions.map((item) => (
            <FilterButton
              active={region === item}
              key={item}
              onClick={() => setRegion(item)}
            >
              {item}
            </FilterButton>
          ))}
          {serviceTypes.map((item) => (
            <FilterButton
              active={serviceType === item}
              key={item}
              onClick={() => setServiceType(serviceType === item ? "All" : item)}
            >
              {item === "Diagnostics" ? item : `${item}s`}
            </FilterButton>
          ))}
          {covers.map((item) => (
            <FilterButton
              active={cover === item}
              key={item}
              onClick={() => setCover(cover === item ? "All" : item)}
            >
              {item === "Limit" ? "Limit Cover" : `${item} Cover`}
            </FilterButton>
          ))}
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-md border bg-white shadow-none">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1120px] text-left text-sm">
            <thead className="bg-secondary text-xs uppercase text-brand-navy">
              <tr>
                <th className="px-5 py-4 font-black" rowSpan={2}>Provider</th>
                <th className="px-5 py-4 font-black" rowSpan={2}>District</th>
                <th className="px-5 py-4 font-black" rowSpan={2}>Cover</th>
                <th className="px-5 py-4 font-black" rowSpan={2}>Services</th>
                <th className="px-5 py-4 font-black" rowSpan={2}>Ownership</th>
                <th className="border-l px-5 py-3 text-center font-black" colSpan={3}>
                  Covers Accepted
                </th>
              </tr>
              <tr>
                <th className="border-l px-4 py-3 text-center font-black">
                  COMP, ZIKOMO, COMP EX
                </th>
                <th className="px-4 py-3 text-center font-black">
                  STANDARD, ABALE, STANDARD EX
                </th>
                <th className="px-4 py-3 text-center font-black">STUDENT</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredProviders.map((provider) => (
                <tr key={`${provider.region}-${provider.name}-${provider.district}`}>
                  <td className="px-5 py-4 font-black text-brand-ink">
                    {provider.name}
                  </td>
                  <td className="px-5 py-4 text-brand-ink">{provider.district}</td>
                  <td className="px-5 py-4 font-bold text-brand-blue">
                    {provider.cover}
                  </td>
                  <td className="px-5 py-4 text-brand-ink">{provider.services}</td>
                  <td className="px-5 py-4 text-brand-ink">{provider.ownership}</td>
                  <td className="border-l px-4 py-4">
                    <AccessMark
                      allowed={provider.coverAccess.compZikomoCompEx}
                      label={`${provider.name} accepts COMP, ZIKOMO and COMP EX`}
                    />
                  </td>
                  <td className="px-4 py-4">
                    <AccessMark
                      allowed={provider.coverAccess.standardAbaleStandardEx}
                      label={`${provider.name} accepts STANDARD, ABALE and STANDARD EX`}
                    />
                  </td>
                  <td className="px-4 py-4">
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
        className={`flex h-5 w-5 items-center justify-center rounded border ${
          allowed
            ? "border-brand-blue bg-brand-blue text-white"
            : "border-muted-foreground/40 bg-white"
        }`}
      >
        {allowed ? <Check className="h-3.5 w-3.5" /> : null}
      </span>
    </span>
  );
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
