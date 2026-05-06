import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  GraduationCap,
  Heart,
  HeartPulse,
  Home,
  Leaf,
  Mail,
  MapPin,
  Stethoscope,
  UsersRound
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Prisma } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  defaultUniversities,
  getDefaultUniversity
} from "@/lib/universities-data.mjs";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, siteConfig } from "@/lib/site-config";

export const revalidate = 300;

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

type GlanceItem = {
  title: string;
  text: string;
  icon: string;
};

type UniversityPageData = {
  name: string;
  abbreviation: string;
  slug: string;
  location: string | null;
  websiteUrl: string | null;
  logoUrl: string | null;
  imageUrl: string | null;
  description: string | null;
  established: string | null;
  clinicName: string | null;
  unimedAccess: string | null;
  overview: string[];
  quickFacts: string[];
  glanceItems: GlanceItem[];
  history: string[];
  clinicDescription: string[];
  clinicServices: string[];
  openingTimes: string[];
  active: boolean;
};

const glanceIcons: Record<string, LucideIcon> = {
  "book-open": BookOpen,
  building: Building2,
  "graduation-cap": GraduationCap,
  heart: Heart,
  "heart-pulse": HeartPulse,
  leaf: Leaf,
  stethoscope: Stethoscope,
  users: UsersRound
};

export async function generateStaticParams() {
  try {
    const universities = await prisma.university.findMany({
      where: {
        active: true
      },
      select: {
        slug: true
      }
    });

    return universities.map((university:any) => ({
      slug: university.slug
    }));
  } catch {
    return defaultUniversities.map((university:any) => ({
      slug: university.slug
    }));
  }
}

export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const university = await getUniversity(slug);

  if (!university || !university.active) {
    return {
      title: "University Not Found | UNIMED"
    };
  }

  const title = `${university.name} (${university.abbreviation}) | UNIMED Member Universities`;
  const description =
    university.description ||
    `Learn about ${university.name}, official website links, clinic services and UNIMED healthcare access.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/universities/${university.slug}`
    },
    openGraph: {
      title,
      description,
      url: `/universities/${university.slug}`,
      siteName: siteConfig.name,
      images: [university.imageUrl || university.logoUrl || siteConfig.logoPath],
      type: "website"
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [university.imageUrl || university.logoUrl || siteConfig.logoPath]
    }
  };
}

export default async function UniversityDetailsPage({ params }: PageProps) {
  const { slug } = await params;
  const university = await getUniversity(slug);

  if (!university || !university.active) {
    notFound();
  }

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollegeOrUniversity",
      "name": university.name,
      "alternateName": university.abbreviation,
      "url": university.websiteUrl,
      "logo": university.logoUrl ? absoluteUrl(university.logoUrl) : undefined,
      "image": university.imageUrl,
      "address": {
        "@type": "PostalAddress",
        "addressLocality": university.location,
        "addressCountry": "MW"
      },
      "description": university.description
    },
    {
      "@context": "https://schema.org",
      "@type": "MedicalClinic",
      "name": university.clinicName || `${university.abbreviation} clinic`,
      "description": university.clinicDescription.join(" "),
      "availableService": university.clinicServices.map((service) => ({
        "@type": "MedicalService",
        "name": service
      })),
      "isPartOf": {
        "@type": "CollegeOrUniversity",
        "name": university.name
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
          "name": "Member Universities",
          "item": absoluteUrl("/#member-universities")
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": university.name,
          "item": absoluteUrl(`/universities/${university.slug}`)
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
      <section className="relative isolate overflow-hidden bg-brand-navy py-6 text-white md:py-8">
        <Image
          alt=""
          className="object-cover opacity-20"
          fill
          priority
          sizes="100vw"
          src="/med.jpg"
        />
        <div className="absolute inset-0 -z-10 bg-brand-navy/90" />
        <div className="container relative z-10">
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-white/85">
            <Home className="h-4 w-4" />
            <Link className="hover:text-brand-gold" href="/">
              Home
            </Link>
            <ArrowRight className="h-4 w-4 text-white/60" />
            <Link className="hover:text-brand-gold" href="/service-providers">
              Service Providers
            </Link>
            <ArrowRight className="h-4 w-4 text-white/60" />
            <span className="text-brand-gold">{university.abbreviation}</span>
          </div>
          <h1 className="mt-5 max-w-4xl text-4xl font-black md:text-5xl">
            {university.name} ({university.abbreviation})
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/90">
            {university.description}
          </p>
        </div>
      </section>

      <section className="container py-10">
        <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          <div className="relative min-h-[320px] overflow-hidden rounded-md border bg-secondary shadow-soft">
            {university.imageUrl ? (
              <Image
                alt={`${university.name} campus`}
                className="object-cover"
                fill
                priority
                sizes="(min-width: 1024px) 55vw, 100vw"
                src={university.imageUrl}
              />
            ) : (
              <div className="flex h-full min-h-[320px] items-center justify-center p-8">
                {university.logoUrl ? (
                  <Image
                    alt={`${university.abbreviation} logo`}
                    height={180}
                    src={university.logoUrl}
                    width={180}
                  />
                ) : (
                  <GraduationCap className="h-24 w-24 text-brand-blue" />
                )}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <InfoCard
              icon={CalendarDays}
              label="Established"
              value={university.established || "Not specified"}
            />
            <InfoCard
              icon={MapPin}
              label="Location"
              value={university.location || "Malawi"}
            />
            <InfoCard
              icon={ExternalLink}
              label="Official Website"
              value={university.websiteUrl || "Not available"}
              href={university.websiteUrl}
            />
            <InfoCard
              icon={Stethoscope}
              label="Campus Clinic"
              value={university.clinicName || "Campus clinic"}
            />
            <InfoCard
              icon={Clock3}
              label="Opening Hours"
              value={university.openingTimes[0] || "Contact clinic"}
            />
            <InfoCard
              icon={UsersRound}
              label="UNIMED Access"
              value={university.unimedAccess || "Eligible members"}
            />
          </div>
        </div>
      </section>

      <section className="container pb-10">
        <div className="grid gap-5 lg:grid-cols-[1.45fr_0.75fr]">
          <Card className="shadow-none">
            <CardContent>
              <h2 className="section-title text-left">Brief Overview</h2>
              <div className="mt-5 grid gap-4">
                {university.overview.map((paragraph) => (
                  <p
                    className="text-sm leading-7 text-brand-ink"
                    key={paragraph}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardContent>
              <h2 className="section-title text-left">Quick Facts</h2>
              <ul className="mt-5 grid gap-3 text-sm leading-6 text-brand-ink">
                {university.quickFacts.map((fact) => (
                  <li className="flex gap-3" key={fact}>
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="container pb-10">
        <Card className="shadow-none">
          <CardContent>
            <h2 className="section-title text-left">At a Glance</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {university.glanceItems.map((item) => {
                const Icon = glanceIcons[item.icon] || GraduationCap;

                return (
                  <div
                    className="rounded-md border bg-white p-5"
                    key={item.title}
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue text-white">
                      <Icon className="h-7 w-7" />
                    </div>
                    <h3 className="mt-4 text-base font-black text-brand-blue">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-brand-ink">
                      {item.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="container pb-10">
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="shadow-none">
            <CardContent>
              <h2 className="section-title text-left">University History</h2>
              <div className="mt-5 grid gap-4">
                {university.history.map((paragraph) => (
                  <p
                    className="text-sm leading-7 text-brand-ink"
                    key={paragraph}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardContent>
              <h2 className="section-title text-left">
                Campus Clinic & Health Services
              </h2>
              <div className="mt-5 grid gap-4">
                {university.clinicDescription.map((paragraph) => (
                  <p
                    className="text-sm leading-7 text-brand-ink"
                    key={paragraph}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
              <h3 className="mt-5 text-sm font-black text-brand-blue">
                Services include:
              </h3>
              <ul className="mt-3 grid gap-2 text-sm leading-6 text-brand-ink sm:grid-cols-2">
                {university.clinicServices.map((service) => (
                  <li className="flex gap-2" key={service}>
                    <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-brand-blue" />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="container pb-10">
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="border-brand-gold/40 bg-brand-gold/5 shadow-none">
            <CardContent className="flex gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-brand-gold/40 text-brand-gold">
                <Clock3 className="h-8 w-8" />
              </div>
              <div>
                <h2 className="text-xl font-black text-brand-navy">
                  Opening Times
                </h2>
                <ul className="mt-3 grid gap-2 text-sm leading-6 text-brand-ink">
                  {university.openingTimes.map((time) => (
                    <li key={time}>{time}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card className="border-brand-blue/30 bg-secondary shadow-none">
            <CardContent className="grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <h2 className="text-xl font-black text-brand-navy">
                  Need More Information?
                </h2>
                <p className="mt-2 text-sm leading-6 text-brand-ink">
                  Visit the official university website or contact UNIMED for
                  questions about eligible healthcare access.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 md:justify-end">
                {university.websiteUrl ? (
                  <Button asChild variant="default">
                    <Link
                      href={university.websiteUrl}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      Visit Official Website
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </Button>
                ) : null}
                <Button asChild variant="outline">
                  <Link href="/contact">
                    Contact UNIMED
                    <Mail className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}

function InfoCard({
  icon: Icon,
  label,
  value,
  href
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string | null;
}) {
  const content = (
    <>
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white">
        <Icon className="h-6 w-6" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-black uppercase text-brand-blue">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold leading-6 text-brand-ink">
          {value}
        </p>
      </div>
    </>
  );

  if (href) {
    return (
      <Link
        className="flex items-center gap-4 rounded-md border bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-gold"
        href={href}
        rel="noopener noreferrer"
        target="_blank"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-4 rounded-md border bg-white p-5 shadow-soft">
      {content}
    </div>
  );
}

async function getUniversity(slug: string): Promise<UniversityPageData | null> {
  try {
    const university = await prisma.university.findUnique({
      where: {
        slug
      },
      select: {
        name: true,
        abbreviation: true,
        slug: true,
        location: true,
        websiteUrl: true,
        logoUrl: true,
        imageUrl: true,
        description: true,
        established: true,
        clinicName: true,
        unimedAccess: true,
        overview: true,
        quickFacts: true,
        glanceItems: true,
        history: true,
        clinicDescription: true,
        clinicServices: true,
        openingTimes: true,
        active: true
      }
    });

    if (!university) {
      const fallback = getDefaultUniversity(slug);
      return fallback ? normalizeUniversity(fallback) : null;
    }

    return normalizeUniversity(university);
  } catch {
    const fallback = getDefaultUniversity(slug);
    return fallback ? normalizeUniversity(fallback) : null;
  }
}

function normalizeUniversity(university: {
  name: string;
  abbreviation: string;
  slug: string;
  location?: string | null;
  websiteUrl?: string | null;
  logoUrl?: string | null;
  imageUrl?: string | null;
  description?: string | null;
  established?: string | null;
  clinicName?: string | null;
  unimedAccess?: string | null;
  overview?: string[];
  quickFacts?: string[];
  glanceItems?: Prisma.JsonValue | GlanceItem[];
  history?: string[];
  clinicDescription?: string[];
  clinicServices?: string[];
  openingTimes?: string[];
  active?: boolean;
}): UniversityPageData {
  const fallback = getDefaultUniversity(university.slug);

  return {
    name: university.name,
    abbreviation: university.abbreviation,
    slug: university.slug,
    location: university.location || fallback?.location || null,
    websiteUrl: university.websiteUrl || fallback?.websiteUrl || null,
    logoUrl: university.logoUrl || fallback?.logoUrl || null,
    imageUrl: university.imageUrl || fallback?.imageUrl || null,
    description: university.description || fallback?.description || null,
    established: university.established || fallback?.established || null,
    clinicName: university.clinicName || fallback?.clinicName || null,
    unimedAccess: university.unimedAccess || fallback?.unimedAccess || null,
    overview: nonEmptyArray(university.overview, fallback?.overview),
    quickFacts: nonEmptyArray(university.quickFacts, fallback?.quickFacts),
    glanceItems: parseGlanceItems(
      university.glanceItems || fallback?.glanceItems || []
    ),
    history: nonEmptyArray(university.history, fallback?.history),
    clinicDescription: nonEmptyArray(
      university.clinicDescription,
      fallback?.clinicDescription
    ),
    clinicServices: nonEmptyArray(
      university.clinicServices,
      fallback?.clinicServices
    ),
    openingTimes: nonEmptyArray(university.openingTimes, fallback?.openingTimes),
    active: university.active ?? true
  };
}

function nonEmptyArray(
  value: string[] | undefined,
  fallback: string[] | undefined
) {
  return value && value.length ? value : fallback || [];
}

function parseGlanceItems(value: Prisma.JsonValue | GlanceItem[]): GlanceItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return null;
      }

      const record = item as Record<string, unknown>;

      if (
        typeof record.title !== "string" ||
        typeof record.text !== "string"
      ) {
        return null;
      }

      return {
        title: record.title,
        text: record.text,
        icon: typeof record.icon === "string" ? record.icon : "graduation-cap"
      };
    })
    .filter((item): item is GlanceItem => Boolean(item));
}
