import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Download,
  FileText,
  Home,
  Tag
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  announcementItems as fallbackAnnouncementItems,
  type AnnouncementCategory
} from "@/lib/media-data";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, siteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

type AnnouncementDetails = {
  title: string;
  slug: string;
  category: AnnouncementCategory;
  excerpt: string;
  content: string | null;
  image: string | null;
  documentUrl: string | null;
  featured: boolean;
  publishedAt: string;
};

type RelatedAnnouncement = {
  title: string;
  slug: string;
  publishedAt: string;
};

export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const announcement = await getAnnouncement(slug);

  if (!announcement) {
    return {
      title: "Announcement Not Found | UNIMED"
    };
  }

  const title = `${announcement.title} | UNIMED Announcements`;
  const description = announcement.excerpt;

  return {
    title,
    description,
    alternates: {
      canonical: `/announcements/${announcement.slug}`
    },
    openGraph: {
      title,
      description,
      url: `/announcements/${announcement.slug}`,
      siteName: siteConfig.name,
      images: [announcement.image || siteConfig.logoPath],
      type: "article",
      publishedTime: announcement.publishedAt
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [announcement.image || siteConfig.logoPath]
    }
  };
}

export default async function AnnouncementDetailsPage({ params }: PageProps) {
  const { slug } = await params;
  const [announcement, relatedAnnouncements] = await Promise.all([
    getAnnouncement(slug),
    getRelatedAnnouncements(slug)
  ]);

  if (!announcement) {
    notFound();
  }

  const paragraphs = getAnnouncementParagraphs(announcement);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      "headline": announcement.title,
      "description": announcement.excerpt,
      "datePublished": announcement.publishedAt,
      "dateModified": announcement.publishedAt,
      "image": announcement.image ? toAbsoluteUrl(announcement.image) : undefined,
      "author": {
        "@type": "Organization",
        "name": siteConfig.fullName,
        "url": siteConfig.siteUrl
      },
      "publisher": {
        "@type": "Organization",
        "name": siteConfig.fullName,
        "logo": {
          "@type": "ImageObject",
          "url": absoluteUrl(siteConfig.logoPath)
        }
      },
      "mainEntityOfPage": absoluteUrl(`/announcements/${announcement.slug}`)
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": absoluteUrl("/")
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Announcements",
          "item": absoluteUrl("/announcements")
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": announcement.title,
          "item": absoluteUrl(`/announcements/${announcement.slug}`)
        }
      ]
    }
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="relative isolate overflow-hidden bg-brand-navy py-8 text-white md:py-12">
        <Image
          alt=""
          className="object-cover opacity-25"
          fill
          priority
          sizes="100vw"
          src="/med.jpg"
        />
        <div className="absolute inset-0 -z-10 bg-brand-navy/85" />
        <div className="container relative z-10">
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
            <Home className="h-4 w-4" />
            <Link className="text-white hover:text-brand-gold" href="/">
              Home
            </Link>
            <ArrowRight className="h-4 w-4 text-white/70" />
            <Link
              className="text-white hover:text-brand-gold"
              href="/announcements"
            >
              Announcements
            </Link>
            <ArrowRight className="h-4 w-4 text-white/70" />
            <span className="text-brand-gold">{announcement.category}</span>
          </div>
          <h1 className="mt-6 max-w-4xl text-4xl font-black leading-tight md:text-5xl">
            {announcement.title}
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-white/90">
            {announcement.excerpt}
          </p>
        </div>
      </section>

      <section className="container py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <article>
            {announcement.image ? (
              <div className="relative mb-6 aspect-[16/8] overflow-hidden rounded-md border bg-secondary">
                <Image
                  alt={announcement.title}
                  className="object-cover"
                  fill
                  priority
                  sizes="(min-width: 1024px) 860px, 100vw"
                  src={announcement.image}
                />
              </div>
            ) : null}

            <Card className="shadow-none">
              <CardContent className="p-6 md:p-8">
                <div className="flex flex-wrap items-center gap-3 text-sm font-bold text-muted-foreground">
                  <span className="inline-flex items-center gap-2 rounded bg-secondary px-3 py-1 text-brand-blue">
                    <Tag className="h-4 w-4" />
                    {announcement.category}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays className="h-4 w-4" />
                    {formatDate(announcement.publishedAt)}
                  </span>
                </div>

                <div className="mt-7 grid gap-5 text-base leading-8 text-brand-ink">
                  {paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>

                {announcement.documentUrl ? (
                 
                    <Button asChild className="mt-4" variant="link">
                      <Link href={announcement.documentUrl}>
                        <Download className="h-4 w-4" />
                        Download Attachment
                      </Link>
                    </Button>
                
                ) : null}
              </CardContent>
            </Card>
          </article>

          <aside className="grid h-fit gap-5">
            <Card className="shadow-none">
              <CardContent>
                <h2 className="text-xl font-black text-brand-navy">
                  Announcement Details
                </h2>
                <div className="mt-4 grid gap-4 text-sm leading-6 text-brand-ink">
                  <p className="flex gap-3">
                    <FileText className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" />
                    {announcement.category}
                  </p>
                  <p className="flex gap-3">
                    <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" />
                    {formatDate(announcement.publishedAt)}
                  </p>
                </div>
                <Button asChild className="mt-6 w-full" variant="outline">
                  <Link href="/announcements">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Announcements
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {relatedAnnouncements.length ? (
              <Card className="shadow-none">
                <CardContent>
                  <h2 className="text-xl font-black text-brand-navy">
                    More Announcements
                  </h2>
                  <div className="mt-5 grid gap-4">
                    {relatedAnnouncements.map((item) => (
                      <Link
                        className="block rounded-md border p-4 transition hover:border-brand-gold hover:bg-secondary"
                        href={`/announcements/${item.slug}`}
                        key={item.slug}
                      >
                        <p className="text-sm font-black leading-5 text-brand-navy">
                          {item.title}
                        </p>
                        <p className="mt-2 text-xs font-semibold text-muted-foreground">
                          {formatDate(item.publishedAt)}
                        </p>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : null}
          </aside>
        </div>
      </section>
    </>
  );
}

async function getAnnouncement(
  slug: string
): Promise<AnnouncementDetails | null> {
  try {
    const announcement = await prisma.announcement.findUnique({
      where: {
        slug
      },
      select: {
        title: true,
        slug: true,
        category: true,
        excerpt: true,
        content: true,
        imageUrl: true,
        documentUrl: true,
        featured: true,
        published: true,
        publishedAt: true
      }
    });

    if (!announcement || !announcement.published) {
      return getFallbackAnnouncement(slug);
    }

    return {
      title: announcement.title,
      slug: announcement.slug,
      category: mapAnnouncementCategory(announcement.category),
      excerpt: announcement.excerpt,
      content: announcement.content,
      image: announcement.imageUrl,
      documentUrl: announcement.documentUrl,
      featured: announcement.featured,
      publishedAt: announcement.publishedAt.toISOString()
    };
  } catch {
    return getFallbackAnnouncement(slug);
  }
}

async function getRelatedAnnouncements(
  currentSlug: string
): Promise<RelatedAnnouncement[]> {
  try {
    const announcements = await prisma.announcement.findMany({
      where: {
        published: true,
        slug: {
          not: currentSlug
        }
      },
      orderBy: {
        publishedAt: "desc"
      },
      take: 3,
      select: {
        title: true,
        slug: true,
        publishedAt: true
      }
    });

    return announcements.map((announcement) => ({
      title: announcement.title,
      slug: announcement.slug,
      publishedAt: announcement.publishedAt.toISOString()
    }));
  } catch {
    return fallbackAnnouncementItems
      .map((item) => ({
        title: item.title,
        slug: item.slug || slugify(item.title),
        publishedAt: item.date
      }))
      .filter((item) => item.slug !== currentSlug)
      .slice(0, 3);
  }
}

function getFallbackAnnouncement(slug: string): AnnouncementDetails | null {
  const item = fallbackAnnouncementItems.find(
    (announcement) => (announcement.slug || slugify(announcement.title)) === slug
  );

  if (!item) {
    return null;
  }

  return {
    title: item.title,
    slug: item.slug || slugify(item.title),
    category: item.category,
    excerpt: item.excerpt,
    content: null,
    image: item.image || null,
    documentUrl: item.documentUrl || null,
    featured: Boolean(item.featured),
    publishedAt: item.date
  };
}

function getAnnouncementParagraphs(announcement: AnnouncementDetails) {
  const content = announcement.content || announcement.excerpt;
  const paragraphs = content
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  if (paragraphs.length > 1 || announcement.content) {
    return paragraphs;
  }

  return [
    announcement.excerpt,
  ]
}

function mapAnnouncementCategory(value: string): AnnouncementCategory {
  const categories: Record<string, AnnouncementCategory> = {
    NOTICES: "Notices",
    SERVICE_PROVIDERS: "Service Providers",
    MEMBER_UPDATES: "Member Updates",
    DOWNLOADS: "Downloads"
  };

  return categories[value] || "Notices";
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(date));
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function toAbsoluteUrl(value: string) {
  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  return absoluteUrl(value);
}
