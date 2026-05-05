import type { Metadata } from "next";
import {
  ArrowRight,
  BellRing,
  Check,
  Download,
  Headphones,
  Home,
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
import { absoluteUrl, siteConfig } from "@/lib/site-config";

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

const infoCards = [
  {
    icon: UserRoundSearch,
    title: "Why work with UNIMED",
    points: [
      "Be part of a mission-driven organisation that promotes health and well-being.",
      "Competitive benefits and professional growth opportunities.",
      "A supportive, inclusive and collaborative work environment."
    ]
  },
  {
    icon: Megaphone,
    title: "How vacancies are announced",
    points: [
      "All vacancies are published on this website.",
      "Selected opportunities are shared on official communication channels.",
      "Procurement notices and tenders are posted under Downloads."
    ]
  },
  {
    icon: BellRing,
    title: "Stay informed",
    points: [
      "Visit this page regularly for new vacancies.",
      "Follow our official social media channels for updates.",
      "Ensure your contact details are up to date with our records."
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
      "numberOfItems": 0,
      "itemListElement": []
    }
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

export default function VacanciesPage() {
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
            Vacancies
          </h1>
          <p className="mt-5 max-w-2xl text-lg font-medium leading-8 text-white/90">
            Explore career opportunities at the University of Malawi Medical
            Scheme.
          </p>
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
        <p className="mx-auto max-w-4xl text-center text-base leading-7 text-brand-ink">
          UNIMED is committed to building a professional, inclusive and
          service-driven team. We post job openings, procurement-related
          opportunities and important notices on this page. Check back regularly
          for the latest updates.
        </p>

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
