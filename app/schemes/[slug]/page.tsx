import type { Metadata } from "next";
import {
  Activity,
  ArrowRight,
  Baby,
  Bone,
  Brain,
  Building2,
  CalendarClock,
  CalendarPlus,
  CircleAlert,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  Download,
  Ear,
  Glasses,
  Headphones,
  HeartPulse,
  HelpCircle,
  Home as HomeIcon,
  Hospital,
  Pill,
  ShieldCheck,
  UsersRound
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  buildBenefitRowsForCover,
  defaultFinancialYear,
  getDefaultCoverPageData
} from "@/lib/cover-benefits.mjs";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, siteConfig } from "@/lib/site-config";

export const revalidate = 300;

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

type CoverBenefitRow = {
  id: string;
  category: string;
  details: string[];
  icon: string | null;
  sortOrder: number;
};

type CoverFaqRow = {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
};

type CoverPageData = {
  id: string;
  title: string;
  slug: string;
  audience: string;
  description: string;
  eligibilitySummary: string | null;
  waitingPeriod: string | null;
  annualLimit: string | null;
  hospitalCover: string | null;
  eligibilityDetails: string[];
  waitingPeriodDetails: string[];
  noteTitle: string | null;
  noteItems: string[];
  schedulePdfUrl: string | null;
  published: boolean;
  benefitRows: CoverBenefitRow[];
  faqs: CoverFaqRow[];
  universities: {
    university: {
      abbreviation: string;
    };
  }[];
};

const benefitIcons: Record<string, LucideIcon> = {
  activity: Activity,
  baby: Baby,
  brain: Brain,
  building: Building2,
  "calendar-plus": CalendarPlus,
  "clipboard-check": ClipboardCheck,
  "clipboard-list": ClipboardList,
  ear: Ear,
  glasses: Glasses,
  "heart-pulse": HeartPulse,
  hospital: Hospital,
  pill: Pill,
  tooth: Bone
};

export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cover = await getCoverMetadata(slug);

  if (!cover || !cover.published) {
    return {
      title: "Cover Not Found | UNIMED"
    };
  }

  const title = `${cover.title} | UNIMED Schemes / Covers`;
  const description = `${cover.description} View eligibility, waiting periods, benefits, limits and service provider guidance for ${cover.title}.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/schemes/${slug}`
    },
    openGraph: {
      title,
      description,
      url: `/schemes/${slug}`,
      siteName: siteConfig.name,
      images: [siteConfig.logoPath],
      type: "website"
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [siteConfig.logoPath]
    }
  };
}

export default async function CoverDetailsPage({ params }: PageProps) {
  const { slug } = await params;
  const financialYear = await getLatestFinancialYear();
  const cover = await getCoverDetails(slug, financialYear.id);

  if (!cover || !cover.published) {
    notFound();
  }

  const fallbackBenefitRows = buildBenefitRowsForCover(cover.slug).map(
    (benefit: Omit<CoverBenefitRow, "id" | "sortOrder">, index: number) => ({
      ...benefit,
      id: `fallback-${cover.slug}-${index + 1}`,
      icon: benefit.icon ?? null,
      sortOrder: index + 1
    })
  );
  const benefitRows = cover.benefitRows.length
    ? cover.benefitRows
    : fallbackBenefitRows;
  const benefitYearLabel = financialYear.label;

  const summaryCards = [
    {
      icon: UsersRound,
      label: "Eligibility",
      value: cover.eligibilitySummary || cover.audience,
      text: cover.description
    },
    {
      icon: Clock3,
      label: "Waiting Period",
      value: cover.waitingPeriod || "Varies by benefit",
      text:
        cover.waitingPeriodDetails[0] ||
        "Waiting periods depend on the selected benefit."
    },
    {
      icon: ShieldCheck,
      label: "Annual Limit",
      value: cover.annualLimit || "Benefit limits apply",
      text: "Depending on benefit category and hospital type."
    },
    {
      icon: Hospital,
      label: "Cover Type / Hospitals",
      value: cover.hospitalCover || "Accredited Providers",
      text: "Review the latest provider list before accessing services."
    }
  ];

  const universityNames = cover.universities
    .map((item) => item.university.abbreviation)
    .join(", ");

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": cover.title,
      "description": cover.description,
      "url": absoluteUrl(`/schemes/${cover.slug}`),
      "isPartOf": {
        "@type": "WebSite",
        "name": siteConfig.name,
        "url": siteConfig.siteUrl
      },
      "about": {
        "@type": "Service",
        "name": cover.title,
        "description": cover.description,
        "provider": {
          "@type": "Organization",
          "name": siteConfig.fullName,
          "url": siteConfig.siteUrl
        },
        "areaServed": "Malawi",
        "audience": cover.audience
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
          "name": "Schemes / Covers",
          "item": absoluteUrl("/schemes")
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": cover.title,
          "item": absoluteUrl(`/schemes/${cover.slug}`)
        }
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": `${cover.title} benefits ${benefitYearLabel}`,
      "itemListElement": benefitRows.map((benefit, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": benefit.category,
        "description": benefit.details.join(" ")
      }))
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": cover.faqs.map((faq) => ({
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
      <section className="relative isolate overflow-hidden bg-brand-navy py-16 text-white md:py-20">
        <Image
          alt="Medical stethoscope and health chart"
          className="object-cover opacity-25"
          fill
          priority
          sizes="100vw"
          src="/med.jpg"
        />
        <div className="absolute inset-0 -z-10 bg-brand-navy/90" />
        <div className="container relative z-10">
          <h1 className="max-w-4xl text-4xl font-black md:text-5xl">
            {cover.title}
          </h1>
          <p className="mt-4 max-w-3xl text-base font-medium leading-7 text-white/90 md:text-lg">
            Detailed benefits, eligibility and cover information for members.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-sm font-bold">
            <HomeIcon className="h-4 w-4" />
            <Link href="/" className="text-white hover:text-brand-gold">
              Home
            </Link>
            <ArrowRight className="h-4 w-4 text-white/70" />
            <Link href="/schemes" className="text-white hover:text-brand-gold">
              Schemes / Covers
            </Link>
            <ArrowRight className="h-4 w-4 text-white/70" />
            <span className="text-brand-gold">{cover.title}</span>
          </div>
        </div>
      </section>

      <section className="container relative z-20 -mt-7">
        <Card className="shadow-soft">
          <CardContent className="grid gap-0 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {summaryCards.map(({ icon: Icon, label, value, text }) => (
              <div
                className="flex gap-4 border-b border-border p-5 sm:last:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0"
                key={label}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-black text-brand-navy">
                    {label}
                  </p>
                  <p className="mt-1 text-lg font-black leading-6 text-brand-ink">
                    {value}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-brand-ink">
                    {text}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="container py-8">
        <div className="grid gap-5 md:grid-cols-2">
          <InfoPanel
            icon={UsersRound}
            items={
              cover.eligibilityDetails.length
                ? cover.eligibilityDetails
                : [cover.description]
            }
            title="Eligibility"
          />
          <InfoPanel
            icon={CalendarClock}
            items={
              cover.waitingPeriodDetails.length
                ? cover.waitingPeriodDetails
                : ["Waiting periods vary by benefit and membership category."]
            }
            title="Waiting Period"
          />
        </div>
      </section>

      <section className="container pb-8">
        <div className="mb-5 flex items-center gap-3">
          <ShieldCheck className="h-7 w-7 text-brand-blue" />
          <h2 className="text-2xl font-black text-brand-blue">
            Benefits ({benefitYearLabel})
          </h2>
        </div>

        <div className="overflow-hidden rounded-md border bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead className="bg-brand-blue text-white">
                <tr>
                  <th
                    className="w-[280px] px-5 py-4 text-sm font-black"
                    scope="col"
                  >
                    Benefit Category
                  </th>
                  <th className="px-5 py-4 text-sm font-black" scope="col">
                    Benefit Details
                  </th>
                </tr>
              </thead>
              <tbody>
                {benefitRows.map((benefit) => {
                  const Icon = benefit.icon
                    ? benefitIcons[benefit.icon] || ClipboardList
                    : ClipboardList;

                  return (
                    <tr className="border-t border-border" key={benefit.id}>
                      <th
                        className="align-top font-semibold text-brand-ink"
                        scope="row"
                      >
                        <div className="flex items-start gap-3 px-5 py-4">
                          <Icon className="mt-1 h-6 w-6 shrink-0 text-brand-blue" />
                          <span className="text-sm leading-5">
                            {benefit.category}
                          </span>
                        </div>
                      </th>
                      <td className="px-5 py-4 align-top">
                        <ul className="grid gap-x-8 gap-y-1 text-sm leading-6 text-brand-ink md:grid-cols-2">
                          {benefit.details.map((detail) => (
                            <li className="flex gap-2" key={detail}>
                              <span aria-hidden="true">-</span>
                              <span>{detail}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="container pb-8">
        <div className="grid gap-5 lg:grid-cols-[1fr_420px]">
          <div className="rounded-md border border-brand-gold/40 bg-brand-gold/10 p-5">
            <div className="flex gap-4">
              <CircleAlert className="mt-1 h-8 w-8 shrink-0 text-brand-gold" />
              <div>
                <h2 className="text-xl font-black text-brand-gold">
                  {cover.noteTitle || "Note:"}
                </h2>
                <ul className="mt-2 space-y-1 text-sm leading-6 text-brand-ink">
                  {cover.noteItems.map((item) => (
                    <li className="flex gap-2" key={item}>
                      <span aria-hidden="true">-</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-md bg-brand-navy p-6 text-white shadow-soft">
            <div className="flex gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/40">
                <Headphones className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-xl font-black">
                  Need help choosing a cover?
                </h2>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  Our team is here to help you understand eligibility, benefits
                  and provider access for {cover.title}.
                </p>
              </div>
            </div>
            <Button asChild className="mt-5 w-full" variant="gold">
              <Link href="/contact">Contact Us</Link>
            </Button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-4">
          <Button asChild>
            <Link href={cover.schedulePdfUrl || "/downloads"}>
              <Download className="h-4 w-4" />
              Download Full Benefit Schedule
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/service-providers">
              <Building2 className="h-4 w-4" />
              View Service Providers
            </Link>
          </Button>
        </div>
      </section>

      <section className="container pb-12" id="faq">
        <div className="mb-5 flex items-center gap-3">
          <HelpCircle className="h-7 w-7 text-brand-blue" />
          <h2 className="text-2xl font-black text-brand-blue">
            Frequently Asked Questions
          </h2>
        </div>
        <Card className="shadow-none">
          <CardContent className="p-0">
            <Accordion type="single" collapsible>
              {cover.faqs.map((faq, index) => (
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
        {universityNames ? (
          <p className="mt-4 text-center text-xs font-semibold text-muted-foreground">
            Applicable institutions include {universityNames}.
          </p>
        ) : null}
      </section>
    </>
  );
}

async function getLatestFinancialYear() {
  try {
    const publishedFinancialYear = await prisma.financialYear.findFirst({
      where: {
        published: true
      },
      orderBy: [
        {
          startsAt: "desc"
        },
        {
          endsAt: "desc"
        },
        {
          sortOrder: "desc"
        }
      ],
      select: {
        id: true,
        label: true
      }
    });

    if (publishedFinancialYear) {
      return publishedFinancialYear;
    }

    const latestFinancialYear = await prisma.financialYear.findFirst({
      orderBy: [
        {
          startsAt: "desc"
        },
        {
          endsAt: "desc"
        },
        {
          sortOrder: "desc"
        }
      ],
      select: {
        id: true,
        label: true
      }
    });

    if (latestFinancialYear) {
      return latestFinancialYear;
    }
  } catch {
    return {
      id: null,
      label: defaultFinancialYear.label
    };
  }

  return {
    id: null,
    label: "Financial year not configured"
  };
}

async function getCoverMetadata(slug: string) {
  try {
    return await prisma.cover.findUnique({
      where: {
        slug
      },
      select: {
        title: true,
        description: true,
        published: true
      }
    });
  } catch {
    const fallbackCover = getDefaultCoverPageData(slug);

    if (!fallbackCover) {
      return null;
    }

    return {
      title: fallbackCover.title,
      description: fallbackCover.description,
      published: fallbackCover.published
    };
  }
}

async function getCoverDetails(slug: string, financialYearId?: string | null) {
  try {
    return (await prisma.cover.findUnique({
      where: {
        slug
      },
      include: {
        benefitRows: {
          ...(financialYearId
            ? {
                where: {
                  financialYearId
                }
              }
            : {}),
          orderBy: {
            sortOrder: "asc"
          }
        },
        faqs: {
          orderBy: {
            sortOrder: "asc"
          }
        },
        universities: {
          include: {
            university: {
              select: {
                abbreviation: true
              }
            }
          }
        }
      }
    })) as CoverPageData | null;
  } catch {
    return getDefaultCoverPageData(slug) as CoverPageData | null;
  }
}

function InfoPanel({
  icon: Icon,
  items,
  title
}: {
  icon: LucideIcon;
  items: string[];
  title: string;
}) {
  return (
    <div className="rounded-md bg-secondary p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-blue text-white">
          <Icon className="h-5 w-5" />
        </div>
        <h2 className="text-xl font-black text-brand-blue">{title}</h2>
      </div>
      <ul className="mt-4 space-y-2 text-sm leading-6 text-brand-ink">
        {items.map((item) => (
          <li className="flex gap-2" key={item}>
            <span aria-hidden="true">-</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
