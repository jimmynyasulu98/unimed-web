import { downloadItems } from "@/lib/downloads-data";

export type FooterDownloadLink = {
  href: string;
  label: string;
};

export const footerDownloadLimit = 6;

export const fallbackFooterDownloads: FooterDownloadLink[] = downloadItems
  .slice(0, footerDownloadLimit)
  .map((download) => ({
    href: `/download/${download.slug || slugify(download.title)}`,
    label: download.title
  }));

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
