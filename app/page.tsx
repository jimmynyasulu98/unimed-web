import { UnimedHome } from "@/components/unimed-home";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, siteConfig } from "@/lib/site-config";

export const revalidate = 300;

export default async function Home() {
  const [covers, announcements] = await Promise.all([
    prisma.cover.findMany({
      where: {
        published: true
      },
      orderBy: {
        sortOrder: "asc"
      },
      take: 5,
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
    })
  ]);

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
        "url": absoluteUrl(`/schemes#${cover.slug}`)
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
        "url": absoluteUrl("/announcements")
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
      />
    </>
  );
}
