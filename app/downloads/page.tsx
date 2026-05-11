import type { Metadata } from "next";
import {
  ArrowRight,
  Download,
  FileText,
  Home,
  ListChecks,
  ShieldCheck,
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
import { DownloadsDirectory } from "@/components/downloads-directory";
import {
  downloadItems as fallbackDownloadItems,
  type DownloadCategory,
  type DownloadItem
} from "@/lib/downloads-data";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, siteConfig } from "@/lib/site-config";

const pageTitle = "Downloads | UNIMED";
const pageDescription =
  "Download UNIMED forms, provider lists, member guides, claim documents, policies and helpful resources.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  keywords: [
    "UNIMED downloads",
    "UNIMED forms",
    "UNIMED provider lists",
    "UNIMED registration form",
    "UNIMED claim form",
    "University of Malawi Medical Scheme documents"
  ],
  alternates: {
    canonical: "/downloads"
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: "/downloads",
    siteName: siteConfig.name,
    images: [siteConfig.logoPath],
    type: "website"
  }
};

const stats = [
  {
    icon: FileText,
    title: "25+",
    label: "Forms & Guides",
    text: "Registration, claims, cards and more."
  },
  {
    icon: UsersRound,
    title: "350+",
    label: "Provider Lists",
    text: "Hospitals, clinics and healthcare partners."
  },
  {
    icon: ShieldCheck,
    title: "10+",
    label: "Policies & Reports",
    text: "Scheme policies, reports and publications."
  },
  {
    icon: Download,
    title: "All PDFs",
    label: "Quick Access",
    text: "Download individual files or provider lists."
  }
];

const faqs = [
  {
    question: "Which form should I use for registration?",
    answer:
      "Use the staff registration form for staff membership, the student registration form for student membership, and the dependent amendment form to add or update dependants."
  },
  {
    question: "Where can I find provider lists?",
    answer:
      "Provider lists are available in the downloads table and on the service providers page."
  },
  {
    question: "How do I replace a lost card?",
    answer:
      "Download the relevant staff or student card replacement form and follow the instructions provided by UNIMED."
  },
  {
    question: "Can I download all provider lists at once?",
    answer:
      "Use the provider list shortcut on this page or visit the service providers page for regional provider list downloads."
  }
];

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DownloadsPage() {
  const downloadItems = await getDownloads();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": pageTitle,
      "description": pageDescription,
      "url": absoluteUrl("/downloads"),
      "mainEntity": {
        "@type": "ItemList",
        "name": "UNIMED downloadable documents",
        "itemListElement": downloadItems.map((item, index) => ({
          "@type": "ListItem",
          "position": index + 1,
          "name": item.title,
          "description": item.description,
          "url": absoluteUrl(item.href)
        }))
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
          "name": "Downloads",
          "item": absoluteUrl("/downloads")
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
            Downloads
          </h1>
          <div className="mt-6 flex items-center gap-2 text-sm font-bold">
            <Home className="h-4 w-4" />
            <Link href="/" className="text-white hover:text-brand-gold">
              Home
            </Link>
            <ArrowRight className="h-4 w-4 text-white/70" />
            <span className="text-brand-gold">Downloads</span>
          </div>
        </div>
      </section>

      <DownloadsDirectory items={downloadItems} />

      <section className="container pb-10">
        <div className="grid gap-6 rounded-md bg-secondary p-7 md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex gap-5">
            <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white sm:flex">
              <ListChecks className="h-8 w-8" />
            </div>
            <div>
              <p className="text-2xl font-black text-brand-navy">
                Need help finding a document?
              </p>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-brand-ink">
                Our team can help you find the right form, guide or provider
                information.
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

async function getDownloads(): Promise<DownloadItem[]> {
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
      select: {
        title: true,
        slug: true,
        description: true,
        category: true,
        fileType: true,
        href: true
      }
    });

    return downloads.map((item) => ({
      title: item.title,
      slug: item.slug,
      description: item.description,
      category: mapDownloadCategory(item.category),
      fileType: item.fileType,
      href: item.href
    }));
  } catch {
    return fallbackDownloadItems;
  }
}

function mapDownloadCategory(value: string): DownloadCategory {
  const categories: Record<string, DownloadCategory> = {
    MEMBER_GUIDES: "Member Guides",
    REGISTRATION: "Registration",
    CLAIMS: "Claims",
    PROVIDER_LISTS: "Provider Lists",
    REPORTS: "Reports",
    POLICIES: "Policies",
    NEWSLETTERS: "Newsletters"
  };

  return categories[value] || "Member Guides";
}
