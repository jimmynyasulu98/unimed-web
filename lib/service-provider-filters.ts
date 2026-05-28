import type {
  ProviderCover,
  ProviderRegion,
  ProviderService
} from "@/lib/service-providers-data";

const regionParams: Record<ProviderRegion, string> = {
  "Southern Region": "southern",
  "Central Region": "central",
  "Northern Region": "northern"
};

const serviceParams: Record<ProviderService, string> = {
  Hospital: "hospital",
  Optical: "optical",
  Dental: "dental",
  Pharmacy: "pharmacy",
  Diagnostics: "diagnostics"
};

const coverParams: Record<ProviderCover, string> = {
  "100%": "100",
  "85%": "85",
  Limit: "limit"
};

export function providerRegionToParam(region: ProviderRegion) {
  return regionParams[region];
}

export function providerServiceToParam(service: ProviderService) {
  return serviceParams[service];
}

export function providerCoverToParam(cover: ProviderCover) {
  return coverParams[cover];
}

export function parseProviderRegion(value: string | null): ProviderRegion {
  const normalized = value?.toLowerCase();
  const region = Object.entries(regionParams).find(
    ([, param]) => param === normalized
  )?.[0];

  return (region as ProviderRegion | undefined) || "Southern Region";
}

export function parseProviderService(
  value: string | null
): ProviderService | "All" {
  const normalized = value?.toLowerCase();
  const service = Object.entries(serviceParams).find(
    ([, param]) => param === normalized
  )?.[0];

  return (service as ProviderService | undefined) || "All";
}

export function parseProviderCover(value: string | null): ProviderCover | "All" {
  const normalized = value?.toLowerCase();
  const cover = Object.entries(coverParams).find(
    ([, param]) => param === normalized
  )?.[0];

  return (cover as ProviderCover | undefined) || "All";
}
