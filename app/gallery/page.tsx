import type { Metadata } from "next";
import {
  ArrowRight,
  GraduationCap,
  Headphones,
  HeartPulse,
  Home,
  UsersRound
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
import { GalleryDirectory } from "@/components/gallery-directory";
import {
  galleryItems as fallbackGalleryItems,
  type GalleryItem,
  type MediaCategory
} from "@/lib/media-data";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, siteConfig } from "@/lib/site-config";

const pageTitle = "Gallery | UNIMED";
const pageDescription =
  "Explore UNIMED moments from member services, university outreach, scheme activities and healthcare engagement.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: "/gallery"
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: "/gallery",
    siteName: siteConfig.name,
    images: [siteConfig.logoPath],
    type: "website"
  }
};

const highlights = [
  {
    icon: UsersRound,
    title: "Member Services",
    text: "Dedicated support and care for our members."
  },
  {
    icon: GraduationCap,
    title: "University Outreach",
    text: "Engaging with students and staff across campuses."
  },
  {
    icon: HeartPulse,
    title: "Scheme Activities",
    text: "Events and initiatives that promote health and wellbeing."
  }
];

const faqs = [
  
  {
    question: "Can I submit photos for UNIMED gallery?",
    answer:
      "Yes. Members and partner institutions can contact UNIMED with activity photos for review before publication."
  },
  {
    question: "Where can I find more information about UNIMED activities?",
    answer:
      "Check the announcements section or contact our office for the latest activity information."
  }
];

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function GalleryPage() {
  const galleryItems = await getGalleryItems();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ImageGallery",
      "name": pageTitle,
      "description": pageDescription,
      "url": absoluteUrl("/gallery"),
      "image": galleryItems.map((item) => item.image)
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
      <section className="relative isolate overflow-hidden bg-brand-navy py-6 text-white md:py-8">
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
            Gallery
          </h1>
          <div className="mt-6 flex items-center gap-2 text-sm font-bold">
            <Home className="h-4 w-4" />
            <Link href="/" className="text-white hover:text-brand-gold">
              Home
            </Link>
            <ArrowRight className="h-4 w-4 text-white/70" />
            <span className="text-brand-gold">Gallery</span>
          </div>
        </div>
      </section>

      <section className="container py-10">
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

      <GalleryDirectory items={galleryItems} />

      <section className="container pb-10">
        <div className="grid gap-6 rounded-md bg-secondary p-7 md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex gap-5">
            <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white sm:flex">
              <Headphones className="h-8 w-8" />
            </div>
            <div>
              <p className="text-2xl font-black text-brand-navy">
                Need more information?
              </p>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-brand-ink">
                Our team is ready to help with any questions about our services,
                schemes and activities.
              </p>
            </div>
          </div>
          <Button asChild variant="gold">
            <Link href="/#contact">
              Contact Us
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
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

async function getGalleryItems(): Promise<GalleryItem[]> {
  try {
    const events = await prisma.event.findMany({
      where: {
        published: true,
        imageUrl: {
          not: null
        }
      },
      orderBy: [
        {
          startsAt: "desc"
        },
        {
          title: "asc"
        }
      ],
      select: {
        title: true,
        category: true,
        startsAt: true,
        imageUrl: true,
        altText: true
      }
    });

    return events.map((event) => ({
      title: event.title,
      category: mapEventCategory(event.category),
      date: event.startsAt.toISOString(),
      image: event.imageUrl || "",
      alt: event.altText || event.title
    }));
  } catch {
    return fallbackGalleryItems;
  }
}

function mapEventCategory(value: string): MediaCategory {
  const categories: Record<string, MediaCategory> = {
    MEMBER_SERVICES: "Member Services",
    STUDENT_COVER: "Student Cover",
    RETIREES: "Retirees",
    EVENTS: "Events",
    OFFICE: "Office",
    SCHEME_ACTIVITIES: "Scheme Activities",
    UNIVERSITY_OUTREACH: "University Outreach"
  };

  return categories[value] || "Events";
}
