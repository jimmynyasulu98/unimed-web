import type { Metadata } from "next";
import {
  ArrowRight,
  Building2,
  Headphones,
  Home,
  Hospital,
  MapPinned,
  ShieldCheck,
  Stethoscope
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ServiceProvidersDirectory } from "@/components/service-providers-directory";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import {
  serviceProviders as fallbackServiceProviders,
  type ProviderCover,
  type ProviderRegion,
  type ProviderService,
  type ServiceProvider
} from "@/lib/service-providers-data";
import { absoluteUrl, siteConfig } from "@/lib/site-config";

const pageTitle = "Service Providers | UNIMED";
const pageDescription =
  "Search UNIMED approved medical service providers by region, district, service type and cover category across Malawi.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  keywords: [
    "UNIMED service providers",
    "UNIMED hospitals",
    "UNIMED clinics",
    "UNIMED optical providers",
    "UNIMED dental providers",
    "Malawi medical scheme providers"
  ],
  alternates: {
    canonical: "/service-providers"
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: "/service-providers",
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

export const dynamic = "force-dynamic";
export const revalidate = 0;

const highlights = [
  {
    icon: MapPinned,
    title: "3 Regions",
    text: "Southern, Central and Northern service provider lists."
  },
  {
    icon: Building2,
    title: "Hospitals, Optical & Dental",
    text: "A wide approved network for common healthcare needs."
  },
  {
    icon: ShieldCheck,
    title: "100% / 85% / Limit Cover",
    text: "Cover levels vary by provider, service and scheme."
  }
];

const services = [
  {
    icon: Hospital,
    title: "Hospital Services",
    text: "Access general and specialised care including OPD, inpatient, surgery, maternity and related services."
  },
  {
    icon: Stethoscope,
    title: "Optical Providers",
    text: "Find accredited optical providers for eye care, consultations and eyewear subject to cover limits."
  },
  {
    icon: ShieldCheck,
    title: "Dental Care",
    text: "Access dental consultations, treatments and procedures at approved dental providers."
  }
];

const steps = [
  {
    title: "Search",
    text: "Use the search bar to find a provider, district or service you need."
  },
  {
    title: "Filter",
    text: "Filter by region, service type and cover category to narrow your results."
  },
  {
    title: "Verify Cover",
    text: "Always check the cover percentage and service details before visiting a provider."
  }
];

const faqs = [
  {
    question: "How do I access medical services?",
    answer:
      "Visit an approved service provider and present your UNIMED membership identification card for verification. Confirm your cover level before treatment."
  },
  {
    question: "Where do I find 100% cover providers?",
    answer:
      "Use the 100% Cover filter on this page, then select your region to see providers listed with 100% cover."
  },
  {
    question: "Can I download regional provider lists?",
    answer:
      "Yes. Select Southern, Central or Northern Region in the directory, then use the Download PDF button for that regional list."
  },
  {
    question: "Do cover percentages differ by service provider?",
    answer:
      "Yes. Cover percentages vary by provider, service type and scheme. Some optical, dental and specialised services may be subject to limits or pre-authorization."
  }
];

export default async function ServiceProvidersPage() {
  const serviceProviders = await getServiceProviders();
  const regionCount = new Set(serviceProviders.map((provider) => provider.region))
    .size;
  const districtCount = new Set(
    serviceProviders.map((provider) => `${provider.region}-${provider.district}`)
  ).size;
  const providerCount = serviceProviders.length;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": pageTitle,
      "description": pageDescription,
      "url": absoluteUrl("/service-providers"),
      "isPartOf": {
        "@type": "WebSite",
        "name": siteConfig.name,
        "url": siteConfig.siteUrl
      },
      "about": {
        "@type": "MedicalBusiness",
        "name": "UNIMED approved service provider network",
        "description": pageDescription,
        "areaServed": "Malawi"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "UNIMED approved service providers",
      "numberOfItems": serviceProviders.length,
      "itemListElement": serviceProviders.slice(0, 50).map((provider, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": provider.name,
        "description": [
          provider.services,
          provider.specializedServices
            ? `Specialised services: ${provider.specializedServices}`
            : null,
          `${provider.cover} cover in ${provider.district}, ${provider.region}.`
        ]
          .filter(Boolean)
          .join(". "),
        "url": absoluteUrl("/service-providers#provider-directory")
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
      <section className="relative isolate overflow-hidden bg-brand-navy py-8 text-white md:py-20">
        <Image
          alt="Medical equipment representing healthcare service providers"
          className="object-cover opacity-30"
          fill
          priority
          sizes="100vw"
          src="/med.jpg"
        />
        <div className="absolute inset-0 -z-10 bg-brand-navy/85" />
        <div className="container relative z-10">
          <h1 className="max-w-3xl text-4xl font-black md:text-5xl">
            Service Providers
          </h1>
          <div className="mt-6 flex items-center gap-2 text-sm font-bold">
            <Home className="h-4 w-4" />
            <Link href="/" className="text-white hover:text-brand-gold">
              Home
            </Link>
            <ArrowRight className="h-4 w-4 text-white/70" />
            <span className="text-brand-gold">Service Providers</span>
          </div>
        </div>
      </section>

      <section className="container py-10">
        <p className="mx-auto max-w-4xl text-center text-base leading-7 text-brand-ink">
          Find trusted and approved healthcare providers across Malawi. Browse
          hospitals, clinics, optical and dental providers in the Southern,
          Central and Northern regions. Cover levels may vary by provider and
          scheme, so check the cover percentage before visiting.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {highlights.map(({ icon: Icon, title, text }) => {
            const dynamicTitle =
              title === "3 Regions" ? `${regionCount} Regions` : title;
            const dynamicText =
              title === "3 Regions"
                ? `${districtCount} district listings across Southern, Central and Northern regions.`
                : text;

            return (
            <Card className="shadow-none" key={title}>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white">
                  <Icon className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-brand-navy">
                    {dynamicTitle}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-brand-ink">
                    {dynamicText}
                  </p>
                </div>
              </CardContent>
            </Card>
            );
          })}
        </div>
      </section>

      <ServiceProvidersDirectory providers={serviceProviders} />

      <section className="container pb-10">
        <div className="grid gap-5 md:grid-cols-3">
          {services.map(({ icon: Icon, title, text }) => (
            <Card className="shadow-none" key={title}>
              <CardContent className="flex gap-5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white">
                  <Icon className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-brand-blue">
                    {title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-brand-ink">
                    {text}
                  </p>
                  <Link
                    className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-blue hover:text-brand-gold"
                    href="#provider-directory"
                  >
                    Learn more
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="container pb-10">
        <Card className="bg-secondary shadow-none">
          <CardContent className="grid gap-6 p-6 md:grid-cols-[220px_1fr_1fr_1fr]">
            <div>
              <h2 className="text-2xl font-black text-brand-navy">
                How to use this page
              </h2>
              <div className="mt-3 h-1 w-14 rounded-full bg-brand-gold" />
              <p className="mt-4 text-sm leading-6 text-brand-ink">
                Search across {providerCount} approved provider listings.
              </p>
            </div>
            {steps.map((step, index) => (
              <div className="flex gap-4 md:border-l md:border-border md:pl-6" key={step.title}>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-blue text-sm font-black text-white">
                  {index + 1}
                </div>
                <div>
                  <h3 className="font-black text-brand-navy">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-brand-ink">
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="container pb-10">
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

      <section className="bg-brand-blue py-6 text-white">
        <div className="container grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex gap-5">
            <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full border border-white/40 sm:flex">
              <Headphones className="h-8 w-8" />
            </div>
            <div>
              <p className="text-xl font-black">Need help finding a provider?</p>
              <p className="mt-1 text-sm text-white/85">
                Our team is here to assist you.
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

async function getServiceProviders(): Promise<ServiceProvider[]> {
  try {
    const providers = await prisma.serviceProvider.findMany({
      where: {
        published: true
      },
      orderBy: [
        {
          region: "asc"
        },
        {
          district: "asc"
        },
        {
          name: "asc"
        }
      ],
      select: {
        name: true,
        region: true,
        district: true,
        cover: true,
        services: true,
        specializedServices: true,
        serviceTypes: true,
        ownership: true,
        acceptsCompZikomoCompEx: true,
        acceptsStandardAbaleStandardEx: true,
        acceptsStudent: true
      }
    });

    return providers.map((provider) => ({
      name: provider.name,
      region: mapProviderRegion(provider.region),
      district: provider.district,
      cover: mapProviderCover(provider.cover),
      services: provider.services,
      specializedServices: provider.specializedServices,
      serviceTypes: provider.serviceTypes.map(mapProviderService),
      ownership: provider.ownership,
      coverAccess: {
        compZikomoCompEx: provider.acceptsCompZikomoCompEx,
        standardAbaleStandardEx: provider.acceptsStandardAbaleStandardEx,
        student: provider.acceptsStudent
      }
    }));
  } catch {
    return fallbackServiceProviders;
  }
}

function mapProviderRegion(value: string): ProviderRegion {
  const regions: Record<string, ProviderRegion> = {
    SOUTHERN: "Southern Region",
    CENTRAL: "Central Region",
    NORTHERN: "Northern Region"
  };

  return regions[value] || "Southern Region";
}

function mapProviderCover(value: string): ProviderCover {
  const covers: Record<string, ProviderCover> = {
    FULL: "100%",
    EIGHTY_FIVE: "85%",
    LIMIT: "Limit"
  };

  return covers[value] || "Limit";
}

function mapProviderService(value: string): ProviderService {
  const services: Record<string, ProviderService> = {
    HOSPITAL: "Hospital",
    OPTICAL: "Optical",
    DENTAL: "Dental",
    PHARMACY: "Pharmacy",
    DIAGNOSTICS: "Diagnostics"
  };

  return services[value] || "Hospital";
}
