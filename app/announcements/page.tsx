import type { Metadata } from "next";
import {
  ArrowRight,
  BellRing,
  Download,
  FileText,
  Headphones,
  Home,
  Newspaper
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AnnouncementsDirectory } from "@/components/announcements-directory";
import {
  announcementItems as fallbackAnnouncementItems,
  type AnnouncementCategory,
  type AnnouncementItem
} from "@/lib/media-data";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, siteConfig } from "@/lib/site-config";

const pageTitle = "Announcements | UNIMED";
const pageDescription =
  "Stay updated with official UNIMED notices, service updates, provider announcements and member communications.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: "/announcements"
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: "/announcements",
    siteName: siteConfig.name,
    images: [siteConfig.logoPath],
    type: "website"
  }
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

const highlights = [
  {
    icon: FileText,
    title: "Official Notices",
    text: "Important scheme updates and official communications."
  },
  {
    icon: Newspaper,
    title: "Service Provider Updates",
    text: "Information on new providers, changes and service updates."
  },
  {
    icon: BellRing,
    title: "Member Communications",
    text: "News, reminders and helpful information for members."
  }
];

const faqs = [
  {
    question: "How often are announcements updated?",
    answer:
      "Announcements are updated whenever UNIMED publishes official notices, provider updates or member communications."
  },
  {
    question: "Where can I find documents mentioned in an announcement?",
    answer:
      "Documents are usually made available in the downloads section or through the UNIMED office."
  },
  {
    question: "How will I know if an announcement affects me?",
    answer:
      "Read the category and notice details carefully. If you are unsure, contact UNIMED for guidance."
  },
  {
    question: "What should I do if I have questions about an announcement?",
    answer:
      "Contact UNIMED using the official phone number or email address listed on this website."
  }
];

export default async function AnnouncementsPage() {
  const announcementItems = await getAnnouncements();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": pageTitle,
      "description": pageDescription,
      "url": absoluteUrl("/announcements"),
      "mainEntity": announcementItems.map((item) => ({
        "@type": "NewsArticle",
        "headline": item.title,
        "datePublished": item.date,
        "description": item.excerpt,
        "url": absoluteUrl(`/announcements#${item.slug || slugify(item.title)}`),
        ...(item.image ? { "image": toAbsoluteUrl(item.image) } : {})
      }))
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "UNIMED announcements",
      "numberOfItems": announcementItems.length,
      "itemListElement": announcementItems.map((item, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": item.title,
        "description": item.excerpt,
        "url": absoluteUrl(`/announcements#${item.slug || slugify(item.title)}`)
      }))
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs.map((faq) => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.answer
        }
      }))
    }
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="relative isolate overflow-hidden bg-brand-navy py-14 text-white md:py-20">
        <Image
          alt="Stethoscope on a healthcare chart"
          className="object-cover opacity-30"
          fill
          priority
          sizes="100vw"
          src="/med.jpg"
        />
        <div className="absolute inset-0 -z-10 bg-brand-navy/85" />
        <div className="container relative z-10">
          <h1 className="max-w-3xl text-4xl font-black md:text-5xl">
            Announcements
          </h1>
          <p className="mt-5 max-w-2xl text-lg font-medium leading-8 text-white/90">
            Stay updated with official notices, service updates, provider
            announcements and member communications from UNIMED.
          </p>
          <div className="mt-6 flex items-center gap-2 text-sm font-bold">
            <Home className="h-4 w-4" />
            <Link href="/" className="text-white hover:text-brand-gold">
              Home
            </Link>
            <ArrowRight className="h-4 w-4 text-white/70" />
            <span className="text-brand-gold">Announcements</span>
          </div>
        </div>
      </section>

      <section className="container py-10">
        <p className="mx-auto max-w-4xl text-center text-base leading-7 text-brand-ink">
          UNIMED is committed to transparent communication. Find the latest
          official notices, service provider updates and important information
          that may affect you and your dependants.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {highlights.map(({ icon: Icon, title, text }) => (
            <Card className="shadow-none" key={title}>
              <CardContent className="flex items-center gap-5 p-6">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white">
                  <Icon className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-brand-navy">
                    {title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-brand-ink">
                    {text}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <AnnouncementsDirectory items={announcementItems} />

      <section className="container pb-10">
        <div className="grid gap-6 rounded-md bg-secondary p-7 md:grid-cols-2">
          <div className="flex gap-5">
            <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white sm:flex">
              <Headphones className="h-8 w-8" />
            </div>
            <div>
              <p className="text-xl font-black text-brand-navy">
                Need help with an announcement?
              </p>
              <p className="mt-2 text-sm leading-6 text-brand-ink">
                Our support team is here to help you understand any notice or
                update that may affect you.
              </p>
              <Button asChild className="mt-4" variant="gold">
                <Link href="/contact">
                  Contact Us
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="flex gap-5 border-t border-border pt-6 md:border-l md:border-t-0 md:pl-6 md:pt-0">
            <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white sm:flex">
              <Download className="h-8 w-8" />
            </div>
            <div>
              <p className="text-xl font-black text-brand-navy">
                Looking for related downloads?
              </p>
              <p className="mt-2 text-sm leading-6 text-brand-ink">
                Visit our Downloads section for forms, provider lists and other
                helpful resources.
              </p>
              <Button asChild className="mt-4" variant="gold">
                <Link href="/downloads">
                  Go to Downloads
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="container pb-12">
        <h2 className="section-title">Frequently Asked Questions</h2>
        <Card className="mt-6 shadow-none">
          <CardContent className="p-0">
            <Accordion type="single" collapsible>
              {faqs.map((faq, index) => (
                <AccordionItem
                  className="px-5"
                  key={faq.question}
                  value={`faq-${index}`}
                >
                  <AccordionTrigger className="normal-case">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent>
                    <p className="text-sm leading-6 text-brand-ink">
                      {faq.answer}
                    </p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </section>
    </>
  );
}

async function getAnnouncements(): Promise<AnnouncementItem[]> {
  try {
    const announcements = await prisma.announcement.findMany({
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
      select: {
        title: true,
        slug: true,
        category: true,
        excerpt: true,
        imageUrl: true,
        documentUrl: true,
        featured: true,
        publishedAt: true
      }
    });

    return announcements.map((announcement) => ({
      title: announcement.title,
      slug: announcement.slug,
      category: mapAnnouncementCategory(announcement.category),
      date: announcement.publishedAt.toISOString(),
      excerpt: announcement.excerpt,
      featured: announcement.featured,
      image: announcement.imageUrl || undefined,
      documentUrl: announcement.documentUrl || undefined
    }));
  } catch {
    return fallbackAnnouncementItems;
  }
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
