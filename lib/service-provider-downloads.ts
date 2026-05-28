import {
  serviceProviderPdfLinks,
  type ProviderRegion
} from "@/lib/service-providers-data";

export const providerListDownloadConfigs: Array<{
  region: ProviderRegion;
  slug: string;
  title: string;
  fallbackHref: string;
}> = [
  {
    region: "Southern Region",
    slug: "southern-region-service-providers",
    title: "Southern Region Service Providers",
    fallbackHref: serviceProviderPdfLinks["Southern Region"]
  },
  {
    region: "Central Region",
    slug: "central-region-service-providers",
    title: "Central Region Service Providers",
    fallbackHref: serviceProviderPdfLinks["Central Region"]
  },
  {
    region: "Northern Region",
    slug: "northern-region-service-providers",
    title: "Northern Region Service Providers",
    fallbackHref: serviceProviderPdfLinks["Northern Region"]
  }
];

export type ProviderListDownloadLinks = Record<ProviderRegion, string>;

export function getFallbackProviderListDownloadLinks(): ProviderListDownloadLinks {
  return providerListDownloadConfigs.reduce(
    (links, config) => ({
      ...links,
      [config.region]: config.fallbackHref
    }),
    {} as ProviderListDownloadLinks
  );
}
