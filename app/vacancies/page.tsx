import type { Metadata } from "next";
import {
  ArrowRight,
  BellRing,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  Download,
  ExternalLink,
  Headphones,
  Home,
  MapPin,
  Megaphone,
  SearchX,
  UserRoundSearch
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
import { prisma } from "@/lib/prisma";
import { absoluteUrl, siteConfig } from "@/lib/site-config";
import { closeExpiredVacancies } from "@/lib/vacancies";

const pageTitle = "Vacancies | UNIMED";
const pageDescription =
  "Explore current career opportunities, recruitment updates and procurement-related notices from the University of Malawi Medical Scheme.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  keywords: [
    "UNIMED vacancies",
    "University of Malawi Medical Scheme jobs",
    "UNIMED careers",
    "UNIMED recruitment",
    "UNIMED procurement notices"
  ],
  alternates: {
    canonical: "/vacancies"
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: "/vacancies",
    siteName: siteConfig.name,
    images: [siteConfig.logoPath],
    type: "website"
  }
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

type VacancyItem = {
  title: string;
  slug: string;
  summary: string;
  description: string | null;
  department: string | null;
  location: string | null;
  employmentType: string | null;
  applicationUrl: string | null;
  documentUrl: string | null;
  closingDate: string | null;
  publishedAt: string | null;
};

const infoCards = [
  {
    icon: UserRoundSearch,
    title: "Why work with UNIMED",
    points: [
      "Be part of a mission-driven organisation that promotes health and well-being.",
      "A supportive, inclusive and collaborative work environment."
    ]
  },
  {
    icon: Megaphone,
    title: "How vacancies are announced",
    points: [
      "All vacancies are published on this website.",
      "Selected opportunities are shared on official communication channels.",
    ]
  },
  {
    icon: BellRing,
    title: "Stay informed",
    points: [
      "Visit this page regularly for new vacancies.",
      "Follow our official social media channels for updates."
    ]
  }
];

const faqs = [
  {
    question: "Where are vacancies announced?",
    answer:
      "UNIMED vacancies are announced on this page and may also be shared through official communication channels."
  },
  {
    question: "Can I submit applications when there is no vacancy?",
    answer:
      "Applications are normally accepted only when a specific vacancy has been advertised."
  },
  {
    question: "How can I stay informed?",
    answer:
      "Visit this page regularly, check the downloads section and follow official UNIMED communication channels."
  }
];

export default async function VacanciesPage() {
  const vacancies = await getOpenVacancies();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": pageTitle,
      "description": pageDescription,
      "url": absoluteUrl("/vacancies"),
      "about": "Current UNIMED vacancies and recruitment updates",
      "mainEntity": {
        "@type": "ItemList",
        "name": "Current UNIMED vacancies",
        "numberOfItems": vacancies.length,
        "itemListElement": vacancies.map((vacancy, index) => ({
          "@type": "ListItem",
          "position": index + 1,
          "name": vacancy.title,
          "description": vacancy.summary,
          "url": absoluteUrl(`/vacancies#${vacancy.slug}`)
        }))
      }
    },
    ...vacancies.map((vacancy) => ({
      "@context": "https://schema.org",
      "@type": "JobPosting",
      "title": vacancy.title,
      "description": vacancy.description || vacancy.summary,
      "datePosted": vacancy.publishedAt,
      ...(vacancy.closingDate ? { "validThrough": vacancy.closingDate } : {}),
      "employmentType": vacancy.employmentType || "Not specified",
      "hiringOrganization": {
        "@type": "Organization",
        "name": siteConfig.fullName,
        "sameAs": siteConfig.siteUrl,
        "logo": absoluteUrl(siteConfig.logoPath)
      },
      "jobLocation": {
        "@type": "Place",
        "address": {
          "@type": "PostalAddress",
          "addressCountry": "MW",
          "addressLocality": vacancy.location || "Malawi"
        }
      },
      "url": vacancy.applicationUrl || absoluteUrl(`/vacancies#${vacancy.slug}`)
    })),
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
          "name": "Vacancies",
          "item": absoluteUrl("/vacancies")
        }
      ]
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
            Vacancies
          </h1>
          <div className="mt-6 flex items-center gap-2 text-sm font-bold">
            <Home className="h-4 w-4" />
            <Link href="/" className="text-white hover:text-brand-gold">
              Home
            </Link>
            <ArrowRight className="h-4 w-4 text-white/70" />
            <span className="text-brand-gold">Vacancies</span>
          </div>
        </div>
      </section>

      <section className="container py-10">
        {vacancies.length ? (
          <div className="grid gap-5">
            {vacancies.map((vacancy) => (
              <Card className="shadow-none" id={vacancy.slug} key={vacancy.slug}>
                <CardContent className="grid gap-5 p-6 md:grid-cols-[1fr_auto] md:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-muted-foreground">
                      {vacancy.department ? (
                        <span className="inline-flex items-center gap-1 rounded bg-secondary px-3 py-1 text-brand-blue">
                          <BriefcaseBusiness className="h-3.5 w-3.5" />
                          {vacancy.department}
                        </span>
                      ) : null}
                      {vacancy.location ? (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {vacancy.location}
                        </span>
                      ) : null}
                      {vacancy.closingDate ? (
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5" />
                          Closes {formatDate(vacancy.closingDate)}
                        </span>
                      ) : null}
                    </div>
                    <h2 className="mt-4 text-2xl font-black text-brand-navy">
                      {vacancy.title}
                    </h2>
                    <p className="mt-3 max-w-4xl text-sm leading-6 text-brand-ink">
                      {vacancy.summary}
                    </p>
                    {vacancy.description ? (
                      <p className="mt-3 max-w-4xl text-sm leading-6 text-brand-ink">
                        {vacancy.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-3 md:justify-end">
                    {vacancy.applicationUrl ? (
                      <Button asChild variant="gold">
                        <Link href={vacancy.applicationUrl}>
                          Apply Now
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                      </Button>
                    ) : null}
                    {vacancy.documentUrl ? (
                      <Button asChild variant="outline">
                        <Link href={vacancy.documentUrl}>
                          <Download className="h-4 w-4" />
                          Download Notice
                        </Link>
                      </Button>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="mx-auto mt-8 max-w-5xl shadow-none">
            <CardContent className="grid gap-8 p-8 md:grid-cols-2 md:items-center">
              <div className="relative mx-auto aspect-square w-full max-w-xs">
                <div className="absolute inset-8 rounded-full bg-secondary" />
                <div className="absolute left-1/2 top-6 flex h-32 w-24 -translate-x-1/2 items-center justify-center rounded-t-3xl rounded-b-md bg-brand-blue text-white shadow-soft">
                  <span className="-rotate-12 rounded bg-brand-gold px-3 py-1 text-sm font-black uppercase">
                    Vacant
                  </span>
                </div>
                <div className="absolute bottom-16 left-1/2 h-24 w-28 -translate-x-1/2 rounded-b-full bg-brand-blue/80" />
                <div className="absolute bottom-10 left-1/2 h-4 w-36 -translate-x-1/2 rounded-full bg-brand-navy" />
                <div className="absolute bottom-12 left-14 h-20 w-2 rotate-12 rounded bg-brand-blue" />
                <div className="absolute bottom-12 right-14 h-20 w-2 -rotate-12 rounded bg-brand-blue" />
              </div>
              <div>
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <SearchX className="h-8 w-8" />
                </div>
                <h2 className="mt-6 text-3xl font-black text-brand-navy">
                  There are currently no vacancies.
                </h2>
                <p className="mt-3 max-w-md text-base leading-7 text-brand-ink">
                  Please check back later for new opportunities and recruitment
                  updates.
                </p>
                <Button asChild className="mt-6" variant="gold">
                  <Link href="/downloads">
                    <Download className="h-4 w-4" />
                    Check Downloads
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </section>

      <section className="container pb-10">
        <div className="grid gap-5 md:grid-cols-3">
          {infoCards.map(({ icon: Icon, title, points }) => (
            <Card className="h-full shadow-none" key={title}>
              <CardContent className="flex h-full flex-col p-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <Icon className="h-7 w-7" />
                </div>
                <h2 className="mt-5 text-lg font-black text-brand-blue">
                  {title}
                </h2>
                <div className="mt-3 h-1 w-12 rounded-full bg-brand-gold" />
                <ul className="mt-5 grid gap-4 text-sm leading-6 text-brand-ink">
                  {points.map((point) => (
                    <li className="flex gap-3" key={point}>
                      <Check className="mt-1 h-4 w-4 shrink-0 text-brand-blue" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="container pb-10">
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

      <section className="container pb-12">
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
                Contact our team for recruitment enquiries.
              </p>
            </div>
          </div>
          <Button asChild variant="gold">
            <Link href="/contact">
              Contact Us
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}

async function getOpenVacancies(): Promise<VacancyItem[]> {
  try {
    await closeExpiredVacancies();

    const vacancies = await prisma.vacancy.findMany({
      where: {
        status: "OPEN"
      },
      orderBy: [
        {
          publishedAt: "desc"
        },
        {
          closingDate: "asc"
        },
        {
          createdAt: "desc"
        }
      ],
      select: {
        title: true,
        slug: true,
        summary: true,
        description: true,
        department: true,
        location: true,
        employmentType: true,
        applicationUrl: true,
        documentUrl: true,
        closingDate: true,
        publishedAt: true
      }
    });

    return vacancies.map((vacancy) => ({
      title: vacancy.title,
      slug: vacancy.slug,
      summary: vacancy.summary,
      description: vacancy.description,
      department: vacancy.department,
      location: vacancy.location,
      employmentType: vacancy.employmentType,
      applicationUrl: vacancy.applicationUrl,
      documentUrl: vacancy.documentUrl,
      closingDate: vacancy.closingDate?.toISOString() || null,
      publishedAt: vacancy.publishedAt?.toISOString() || null
    }));
  } catch {
    return [];
  }
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(date));
}
