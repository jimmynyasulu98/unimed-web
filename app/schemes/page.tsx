import type { Metadata } from "next";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Headphones,
  HeartHandshake,
  Home,
  ShieldCheck,
  Stethoscope,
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
import { absoluteUrl, siteConfig } from "@/lib/site-config";

const pageTitle = "Schemes / Covers | UNIMED";
const pageDescription =
  "Explore UNIMED medical cover options for staff, students, retirees, parents and extended family members.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  keywords: [
    "UNIMED schemes",
    "UNIMED covers",
    "medical scheme Malawi",
    "Comprehensive Cover",
    "Standard Cover",
    "Student Cover",
    "Zikomo Cover",
    "Abale Cover"
  ],
  alternates: {
    canonical: "/schemes"
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: "/schemes",
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.logoPath,
        width: 800,
        height: 600,
        alt: "UNIMED logo"
      }
    ],
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: [siteConfig.logoPath]
  }
};

const coverOptions = [
  {
    icon: UsersRound,
    title: "Comprehensive Cover",
    slug: "comprehensive-cover",
    audience: "Staff and dependents",
    text: "For senior members of staff and their dependents of UNIMA, LUANAR, MUBAS and KUHeS."
  },
  {
    icon: Briefcase,
    title: "Standard Cover",
    slug: "standard-cover",
    audience: "Junior staff and dependents",
    text: "For junior members of staff and their dependents of UNIMA, LUANAR, MUBAS and KUHeS."
  },
  {
    icon: GraduationCap,
    title: "Student Cover",
    slug: "student-cover",
    audience: "Undergraduate students",
    text: "For all bonafide undergraduate students of UNIMA, LUANAR, MUBAS and KUHeS."
  },
  {
    icon: HeartHandshake,
    title: "Zikomo Cover",
    slug: "zikomo-cover",
    audience: "Parents and extended family",
    text: "For parents and extended family members of principal members."
  },
  {
    icon: UsersRound,
    title: "Abale Cover",
    slug: "abale-cover",
    audience: "Standard cover family members",
    text: "For parents and extended family members under a principal member's Standard cover."
  },
  {
    icon: Stethoscope,
    title: "Comprehensive Ex Cover",
    slug: "comprehensive-ex-cover",
    audience: "Retirees, resignees and foreign students",
    text: "For UNIMA, LUANAR, MUBAS and KUHeS resignees, retirees and foreign students."
  },
  {
    icon: CheckCircle2,
    title: "Standard Ex Cover",
    slug: "standard-ex-cover",
    audience: "Retirees and resignees",
    text: "For UNIMA, LUANAR, MUBAS and KUHeS resignees and retirees who prefer to continue with UNIMED."
  }
];

const highlights = [
  {
    icon: ShieldCheck,
    title: "7 Cover Options",
    text: "Choose the cover that suits your needs."
  },
  {
    icon: UsersRound,
    title: "Staff, Students & Retirees",
    text: "Covers for every stage of your journey."
  },
  {
    icon: HeartHandshake,
    title: "Parents & Extended Family",
    text: "Covers for your loved ones."
  },
  {
    icon: CheckCircle2,
    title: "Benefits Vary by Scheme",
    text: "Review scheme details for full information."
  }
];

const guidance = [
  {
    icon: UsersRound,
    title: "Who can apply?",
    text: "Staff, students, retirees and their eligible dependents can apply for the appropriate cover. Each scheme has specific eligibility criteria."
  },
  {
    icon: ShieldCheck,
    title: "What each cover includes",
    text: "Benefits vary by scheme and may include inpatient, outpatient, maternity, dental and optical services."
  },
  {
    icon: Headphones,
    title: "Need help choosing a scheme?",
    text: "Our team can help you understand your options and choose the cover that best meets your needs."
  }
];

const faqs = [
  {
    question: "Who qualifies for Student Cover?",
    answer:
      "Student Cover is for all bonafide undergraduate students of UNIMA, LUANAR, MUBAS and KUHeS."
  },
  {
    question: "Can parents be added under Zikomo or Abale?",
    answer:
      "Yes. Zikomo and Abale are designed for parents and extended family members other than a spouse or children of the principal member."
  },
  {
    question: "Where can I download full benefits for each scheme?",
    answer:
      "Full benefits, limits and exclusions are available from the downloads section, including the Covers, Benefits and Exclusions document."
  },
  {
    question: "Can retirees continue with UNIMED?",
    answer:
      "Yes. Comprehensive Ex Cover and Standard Ex Cover are available for qualifying resignees and retirees who prefer to continue with UNIMED."
  }
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": pageTitle,
    "description": pageDescription,
    "url": absoluteUrl("/schemes"),
    "isPartOf": {
      "@type": "WebSite",
      "name": siteConfig.name,
      "url": siteConfig.siteUrl
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "UNIMED Schemes and Covers",
    "itemListElement": coverOptions.map((cover, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": cover.title,
      "description": cover.text,
      "url": absoluteUrl(`/schemes#${cover.slug}`)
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

export default function SchemesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="relative isolate overflow-hidden bg-brand-navy py-16 text-white md:py-20">
        <Image
          alt="Stethoscope on a medical chart"
          className="object-cover opacity-30"
          fill
          priority
          sizes="100vw"
          src="/med.jpg"
        />
        <div className="absolute inset-0 -z-10 bg-brand-navy/85" />
        <div className="container relative z-10">
          <h1 className="max-w-3xl text-4xl font-black md:text-5xl">
            Schemes / Covers
          </h1>
          <p className="mt-5 max-w-2xl text-lg font-medium leading-8 text-white/90">
            Explore UNIMED cover options for staff, students, retirees and
            family members.
          </p>
          <div className="mt-6 flex items-center gap-2 text-sm font-bold">
            <Home className="h-4 w-4" />
            <Link href="/" className="text-white hover:text-brand-gold">
              Home
            </Link>
            <ArrowRight className="h-4 w-4 text-white/70" />
            <span className="text-brand-gold">Schemes / Covers</span>
          </div>
        </div>
      </section>

      <section className="container py-10">
        <p className="mx-auto max-w-4xl text-center text-base leading-7 text-brand-ink">
          UNIMED offers a range of medical cover options tailored to the needs
          of staff, students, retirees and their families. Explore the schemes
          below to find the right cover for you.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {highlights.map(({ icon: Icon, title, text }) => (
            <Card className="shadow-none" key={title}>
              <CardContent className="flex items-center gap-4 p-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <Icon className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-brand-navy">
                    {title}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-brand-ink">
                    {text}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="container pb-10">
        <h2 className="section-title">Available Schemes / Covers</h2>
        <div className="mx-auto mt-8 grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {coverOptions.map(({ icon: Icon, title, slug, audience, text }) => (
            <Card
              className="h-full border-t-4 border-t-brand-gold shadow-none transition hover:-translate-y-1 hover:shadow-soft"
              id={slug}
              key={title}
            >
              <CardContent className="flex h-full flex-col items-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <Icon className="h-8 w-8" />
                </div>
                <p className="mt-5 text-xs font-bold uppercase text-brand-gold">
                  {audience}
                </p>
                <h3 className="mt-2 text-xl font-black text-brand-blue">
                  {title}
                </h3>
                <p className="mt-4 flex-1 text-sm leading-6 text-brand-ink">
                  {text}
                </p>
                <Button asChild className="mt-5 px-0" variant="link">
                  <Link href="#faq">
                    Read More
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="container pb-10">
        <Card className="shadow-none">
          <CardContent className="grid gap-6 p-6 md:grid-cols-3">
            {guidance.map(({ icon: Icon, title, text }) => (
              <div
                className="flex gap-4 md:border-r md:border-border md:pr-6 md:last:border-r-0"
                key={title}
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <Icon className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-base font-black text-brand-blue">
                    {title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-brand-ink">
                    {text}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="container pb-10" id="faq">
        <h2 className="section-title">Frequently Asked Questions</h2>
        <Card className="mt-6 shadow-none">
          <CardContent className="p-0">
            <Accordion type="single" collapsible>
              {faqs.map((faq, index) => (
                <AccordionItem className="px-5" key={faq.question} value={`faq-${index}`}>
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
        <div className="grid gap-6 rounded-md bg-brand-navy p-8 text-white shadow-soft md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex gap-5">
            <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full border border-white/40 sm:flex">
              <Headphones className="h-8 w-8" />
            </div>
            <div>
              <p className="text-2xl font-black">
                Need help choosing a cover?
              </p>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80">
                Contact our team for guidance on the scheme that best fits your
                membership needs.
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
    </>
  );
}
