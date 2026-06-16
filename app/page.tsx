import { UnimedHome } from "@/components/unimed-home";
import {
  defaultHomeAnnouncements,
  defaultHomeContent,
  defaultHomeSchemes,
  defaultHomeUniversities,
  normalizeHomeContent,
  type HomeAnnouncement,
  type HomeContentSettings,
  type HomeScheme,
  type HomeUniversity
} from "@/lib/home-content";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, siteConfig } from "@/lib/site-config";

export const revalidate = 300;

type HomePageData = {
  announcements: HomeAnnouncement[];
  content: HomeContentSettings;
  schemes: HomeScheme[];
  universities: HomeUniversity[];
};

export default async function Home() {
  const data = await getHomePageData();
  const homeJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${siteConfig.siteUrl}/#website`,
      "name": siteConfig.name,
      "alternateName": siteConfig.fullName,
      "url": siteConfig.siteUrl,
      "publisher": {
        "@id": `${siteConfig.siteUrl}/#organization`
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "UNIMED schemes and covers",
      "itemListElement": data.schemes.map((cover, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": cover.title,
        "description": cover.text,
        "url": absoluteUrl(`/schemes/${cover.slug}`)
      }))
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Latest UNIMED announcements",
      "itemListElement": data.announcements.map((announcement, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": announcement.title,
        "description": announcement.excerpt,
        "url": absoluteUrl(`/announcements/${announcement.slug}`)
      }))
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "UNIMED member universities",
      "itemListElement": data.universities.map((university, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": university.name,
        "url": absoluteUrl(`/universities/${university.slug}`)
      }))
    }
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      <UnimedHome
        announcements={data.announcements}
        content={data.content}
        schemes={data.schemes}
        universities={data.universities}
      />
    </>
  );
}

async function getHomePageData(): Promise<HomePageData> {
  try {
    const [covers, announcements, universities, homeContent] =
      await Promise.all([
        prisma.cover.findMany({
          where: {
            published: true
          },
          orderBy: {
            sortOrder: "asc"
          },
          take: 4,
          select: {
            title: true,
            slug: true,
            description: true
          }
        }),
        prisma.announcement.findMany({
          where: {
            published: true
          },
          orderBy: [
            {
              featured: "desc"
            },
            {
              publishedAt: "desc"
            }
          ],
          take: 3,
          select: {
            title: true,
            slug: true,
            excerpt: true,
            publishedAt: true
          }
        }),
        prisma.university.findMany({
          where: {
            active: true
          },
          orderBy: {
            createdAt: "asc"
          },
          select: {
            abbreviation: true,
            name: true,
            slug: true,
            logoUrl: true
          }
        }),
        prisma.homeContent.findUnique({
          where: {
            key: "home"
          }
        })
      ]);

    return {
      announcements: announcements.length
        ? announcements.map((announcement) => ({
            title: announcement.title,
            slug: announcement.slug,
            excerpt: announcement.excerpt,
            date: announcement.publishedAt.toISOString()
          }))
        : defaultHomeAnnouncements,
      content: normalizeHomeContent(homeContent),
      schemes: covers.length
        ? covers.map((cover) => ({
            title: cover.title,
            slug: cover.slug,
            text: cover.description
          }))
        : defaultHomeSchemes,
      universities: orderUniversities(
        universities.length
          ? universities.map((university) => ({
              abbr: university.abbreviation,
              name: university.name,
              slug: university.slug,
              logo: university.logoUrl
            }))
          : defaultHomeUniversities
      )
    };
  } catch {
    return {
      announcements: defaultHomeAnnouncements,
      content: defaultHomeContent,
      schemes: defaultHomeSchemes,
      universities: defaultHomeUniversities
    };
  }
}

function orderUniversities(universities: HomeUniversity[]) {
  const universityOrder = ["UNIMA", "LUANAR", "MUBAS", "KUHeS"];

  return [...universities].sort(
    (first, second) => {
      const firstIndex = universityOrder.indexOf(first.abbr);
      const secondIndex = universityOrder.indexOf(second.abbr);

      return (
        (firstIndex === -1 ? universityOrder.length : firstIndex) -
        (secondIndex === -1 ? universityOrder.length : secondIndex)
      );
    }
  );
}
