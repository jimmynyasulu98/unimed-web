import type { Metadata } from "next";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Clock,
  Headphones,
  Home,
  Info,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Stethoscope,
  UserRound
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { absoluteUrl, siteConfig } from "@/lib/site-config";

const pageTitle = "Contact Us | UNIMED";
const pageDescription =
  "Contact the University of Malawi Medical Scheme for general enquiries, medical support, accounts, information and member assistance.";
const directionsUrl =
  "https://www.google.com/maps/dir/?api=1&destination=University%20of%20Malawi%20Central%20Office%20University%20Office%20Zomba%20Malawi";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  keywords: [
    "UNIMED contact",
    "University of Malawi Medical Scheme contact",
    "UNIMED phone number",
    "UNIMED email",
    "UNIMED office"
  ],
  alternates: {
    canonical: "/contact"
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: "/contact",
    siteName: siteConfig.name,
    images: [siteConfig.logoPath],
    type: "website"
  }
};

const departments = [
  {
    icon: UserRound,
    title: "General",
    phone: "+265 11 62 46 66",
    email: "unimed@unima.mw"
  },
  {
    icon: Building2,
    title: "Accounts",
    phone: "+265 888 47 03 30 / 888 95 44 63",
    email: "accounts-unimed@unima.ac.mw"
  },
  {
    icon: Stethoscope,
    title: "Medical",
    phone: "+265 995 37 8474 / 888 99 33 66",
    email: "medical-unimed@unima.ac.mw"
  },
  {
    icon: Info,
    title: "Information",
    phone: "+265 888 16 97 33 / 885 11 81 31",
    email: "information-unimed@unima.mw"
  }
];

const supportHighlights = [
  {
    icon: Headphones,
    title: "General Enquiries",
    text: "For general questions about schemes, membership or other services."
  },
  {
    icon: Clock,
    title: "Response Time",
    text: "We aim to respond to all enquiries within 1-2 business days."
  },
  {
    icon: CalendarDays,
    title: "Office Hours",
    text: "Our office is open Monday to Friday, 7:30 am - 4:30 pm."
  }
];

const faqs = [
  {
    question: "How do I contact the right department?",
    answer:
      "Use the department cards on this page to contact general support, accounts, medical support or information directly."
  },
  {
    question: "What are the office hours?",
    answer:
      "UNIMED office hours are Monday to Friday, 7:30 am to 4:30 pm."
  },
  {
    question: "How quickly will I receive a response?",
    answer:
      "UNIMED aims to respond to enquiries within 1-2 business days."
  },
  {
    question: "Can I visit your office in person?",
    answer:
      "Yes. Members may visit the UNIMED office during official working hours."
  }
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "name": pageTitle,
    "description": pageDescription,
    "url": absoluteUrl("/contact"),
    "mainEntity": {
      "@type": "Organization",
      "name": siteConfig.fullName,
      "alternateName": siteConfig.name,
      "url": siteConfig.siteUrl,
      "logo": absoluteUrl(siteConfig.logoPath),
      "email": siteConfig.email,
      "telephone": siteConfig.phone,
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "University of Malawi Central Office, University Office",
        "addressLocality": "Zomba",
        "addressCountry": "MW"
      },
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday"
          ],
          "opens": "07:30",
          "closes": "16:30"
        }
      ],
      "contactPoint": departments.map((department) => ({
        "@type": "ContactPoint",
        "contactType": department.title,
        "telephone": department.phone,
        "email": department.email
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
        "name": "Contact",
        "item": absoluteUrl("/contact")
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

export default function ContactPage() {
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
            Contact Us
          </h1>
          <div className="mt-6 flex items-center gap-2 text-sm font-bold">
            <Home className="h-4 w-4" />
            <Link href="/" className="text-white hover:text-brand-gold">
              Home
            </Link>
            <ArrowRight className="h-4 w-4 text-white/70" />
            <span className="text-brand-gold">Contact</span>
          </div>
        </div>
      </section>

      <section className="container py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
          <div>
            <h2 className="text-3xl font-black text-brand-navy">
              Get in touch with our team
            </h2>
            <div className="mt-3 h-1 w-14 rounded-full bg-brand-gold" />
            <p className="mt-5 max-w-2xl text-sm leading-6 text-brand-ink">
              Whether you have a question, need support or want more
              information, our friendly team is ready to help. Reach out using
              the details below or send us a message.
            </p>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {departments.map(({ icon: Icon, title, phone, email }) => (
                <Card className="shadow-none" key={title}>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary text-brand-blue">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="text-lg font-black text-brand-navy">
                        {title}
                      </h3>
                    </div>
                    <div className="mt-5 grid gap-4 text-sm font-medium text-brand-ink">
                      <a
                        className="flex gap-3 hover:text-brand-blue"
                        href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                      >
                        <Phone className="h-5 w-5 shrink-0 text-brand-blue" />
                        {phone}
                      </a>
                      <a
                        className="flex gap-3 hover:text-brand-blue"
                        href={`mailto:${email}`}
                      >
                        <Mail className="h-5 w-5 shrink-0 text-brand-blue" />
                        {email}
                      </a>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="mt-8">
              <h2 className="text-2xl font-black text-brand-navy">
                Send Us a Message
              </h2>
              <div className="mt-3 h-1 w-14 rounded-full bg-brand-gold" />
              <ContactForm />
            </div>
          </div>

          <aside className="grid gap-5">
            <Card className="shadow-none">
              <CardContent className="p-5">
                <h2 className="text-2xl font-black text-brand-navy">
                  Our Office
                </h2>
                <div className="mt-3 h-1 w-14 rounded-full bg-brand-gold" />
                <div className="relative mt-5 aspect-[4/3] overflow-hidden rounded-md">
                  <Image
                    alt="Modern office desks representing the UNIMED office"
                    className="object-cover"
                    fill
                    sizes="(min-width: 1024px) 420px, 100vw"
                    src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80"
                  />
                </div>
                <div className="mt-5 grid gap-4 text-sm leading-6 text-brand-ink">
                  <p className="flex gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" />
                    University of Malawi Central Office, University Office
                  </p>
                  <p className="flex gap-3">
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" />
                    P.O Box 278, Zomba
                  </p>
                  <p className="flex gap-3">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" />
                    Monday - Friday, 7:30 am - 4:30 pm
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="overflow-hidden shadow-none">
              <CardContent className="p-0">
                <div className="p-5">
                  <h2 className="text-xl font-black text-brand-navy">
                    Find us in Zomba
                  </h2>
                </div>
                <Link
                  aria-label="Get directions to the UNIMED office in Zomba"
                  className="group relative block h-72 overflow-hidden bg-secondary"
                  href={directionsUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,75,164,0.09)_1px,transparent_1px),linear-gradient(0deg,rgba(8,75,164,0.09)_1px,transparent_1px)] bg-[size:38px_38px]" />
                  <div className="absolute -left-12 top-20 h-12 w-[560px] rotate-12 rounded-full bg-white shadow-sm" />
                  <div className="absolute left-10 top-10 h-10 w-[440px] -rotate-[18deg] rounded-full bg-white/90 shadow-sm" />
                  <div className="absolute left-24 top-40 h-9 w-[360px] rotate-[35deg] rounded-full bg-white/90 shadow-sm" />
                  <div className="absolute bottom-8 right-10 h-24 w-36 rounded-md bg-brand-blue/10" />
                  <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue text-white shadow-soft ring-8 ring-brand-blue/15 transition group-hover:scale-105">
                      <MapPin className="h-7 w-7" />
                    </div>
                    <div className="mt-3 rounded-md bg-white px-4 py-2 text-center shadow-soft">
                      <p className="text-sm font-black text-brand-navy">
                        UNIMED Office
                      </p>
                      <p className="mt-1 text-xs font-semibold text-brand-ink">
                        University of Malawi Central Office
                      </p>
                    </div>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-md bg-white/95 px-4 py-3 text-sm font-black text-brand-blue shadow-soft">
                    <span>Get directions</span>
                    <Navigation className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </div>
                </Link>
              </CardContent>
            </Card>
          </aside>
        </div>
      </section>

      <section className="container pb-10">
        <Card className="shadow-none">
          <CardContent className="grid gap-6 p-6 md:grid-cols-3">
            {supportHighlights.map(({ icon: Icon, title, text }) => (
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
        <div className="grid gap-6 rounded-md bg-brand-blue p-7 text-white md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex gap-5">
            <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full border border-white/40 sm:flex">
              <Phone className="h-8 w-8" />
            </div>
            <div>
              <p className="text-2xl font-black">Need quick assistance?</p>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/85">
                Call us directly or get support from our team.
              </p>
            </div>
          </div>
          <Button asChild variant="gold">
            <a href="tel:+26511624666">
              <Phone className="h-4 w-4" />
              Call Us Now
            </a>
          </Button>
        </div>
      </section>
    </>
  );
}
