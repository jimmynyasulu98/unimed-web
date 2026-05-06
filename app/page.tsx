import { UnimedHome } from "@/components/unimed-home";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, siteConfig } from "@/lib/site-config";

export const revalidate = 300;

export default async function Home() {
  const [covers, announcements, universities] = await Promise.all([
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
    })
  ]);
  const universityOrder = ["UNIMA", "LUANAR", "MUBAS", "KUHeS"];
  const orderedUniversities = [...universities].sort(
    (first, second) =>
      universityOrder.indexOf(first.abbreviation) -
      universityOrder.indexOf(second.abbreviation)
  );

  const homeJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": siteConfig.fullName,
      "alternateName": siteConfig.name,
      "url": siteConfig.siteUrl
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "UNIMED schemes and covers",
      "itemListElement": covers.map((cover, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": cover.title,
        "description": cover.description,
        "url": absoluteUrl(`/schemes/${cover.slug}`)
      }))
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Latest UNIMED announcements",
      "itemListElement": announcements.map((announcement, index) => ({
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
      "itemListElement": orderedUniversities.map((university, index) => ({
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
        announcements={announcements.map((announcement) => ({
          title: announcement.title,
          slug: announcement.slug,
          excerpt: announcement.excerpt,
          date: announcement.publishedAt.toISOString()
        }))}
        schemes={covers.map((cover) => ({
          title: cover.title,
          slug: cover.slug,
          text: cover.description
        }))}
        universities={orderedUniversities.map((university) => ({
          abbr: university.abbreviation,
          name: university.name,
          slug: university.slug,
          logo: university.logoUrl
        }))}
      />
    </>
  );
}
