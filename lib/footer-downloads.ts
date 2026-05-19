import {
  fallbackFooterDownloads,
  footerDownloadLimit,
  type FooterDownloadLink
} from "@/lib/footer-download-defaults";
import { prisma } from "@/lib/prisma";

export async function getFooterDownloads(): Promise<FooterDownloadLink[]> {
  try {
    const downloads = await prisma.download.findMany({
      where: {
        published: true
      },
      orderBy: [
        {
          sortOrder: "asc"
        },
        {
          title: "asc"
        }
      ],
      take: footerDownloadLimit,
      select: {
        slug: true,
        title: true
      }
    });

    if (downloads.length > 0) {
      return downloads.map((download) => ({
        href: `/download/${download.slug}`,
        label: download.title
      }));
    }
  } catch {
    return fallbackFooterDownloads;
  }

  return fallbackFooterDownloads;
}
