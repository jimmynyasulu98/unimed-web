import type { Metadata } from "next";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  BriefcaseMedical,
  CalendarCheck,
  Headphones,
  HeartHandshake,
  LockKeyhole,
  MessageSquare,
  ShieldCheck,
  Stethoscope,
  Target,
  TrendingUp,
  UserRound,
  UsersRound
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About UNIMED | University of Malawi Medical Scheme",
  description:
    "Learn about UNIMED, its mission, member benefits, leadership roles, and core values.",
  alternates: {
    canonical: "/about"
  },
  openGraph: {
    title: "About UNIMED | University of Malawi Medical Scheme",
    description:
      "Learn about UNIMED, its mission, member benefits, leadership roles, and core values.",
    url: "/about",
    siteName: siteConfig.name,
    images: [siteConfig.logoPath],
    type: "website"
  }
};

const overview = [
  {
    icon: CalendarCheck,
    text: "The University of Malawi Medical Scheme (UNIMED) was formed in June 2009 to provide affordable healthcare finance for the healthcare needs of staff of the former University of Malawi (UNIMA), and their dependents and all bonafide students."
  },
  {
    icon: UsersRound,
    text: "Currently, after the delinking of UNIMA, UNIMED serves the new University of Malawi (UNIMA), Kamuzu University of Health Sciences (KUHeS), Malawi University of Business and Applied Sciences (MUBAS) and Lilongwe University of Agriculture and Natural Resources (LUANAR)."
  },
  {
    icon: HeartHandshake,
    text: "The Scheme is an in-house arrangement allowing members more flexibility and better benefit options. It maintains strong relationships with Service Providers, ensuring members have 24-hour access to medical treatment."
  }
];

const leadership = [
  {
    icon: UserRound,
    title: "Chief Executive Officer",
    abbr: "CEO",
    text: "Provides strategic direction for the Scheme, strengthens governance, and keeps member-focused healthcare delivery aligned with UNIMED's mission."
  },
  {
    icon: BriefcaseMedical,
    title: "Assistant Executive Officer",
    abbr: "AEO",
    text: "Supports daily operations, provider coordination, member service delivery, and follow-through across departments and participating universities."
  }
];

const benefits = [
  {
    icon: Stethoscope,
    title: "No Drug Brand Restrictions",
    text: "All medicines are covered as long as they provide a medical benefit."
  },
  {
    icon: Activity,
    title: "Flexibility",
    text: "Members can access flexible benefits and options tailored to healthcare needs."
  },
  {
    icon: ShieldCheck,
    title: "Healthcare First",
    text: "Your health and well-being are at the heart of everything we do."
  },
  {
    icon: TrendingUp,
    title: "Service Improvement",
    text: "We continuously improve our services to deliver greater value."
  },
  {
    icon: Headphones,
    title: "Customer Service",
    text: "We are dedicated to excellent, responsive member support."
  }
];

const values = [
  {
    icon: BadgeCheck,
    title: "Professionalism",
    text: "The Scheme embraces professionalism in its work."
  },
  {
    icon: LockKeyhole,
    title: "Confidentiality",
    text: "We deal with member information with care, respect and dignity."
  },
  {
    icon: MessageSquare,
    title: "Responsiveness",
    text: "We respond to our members with an attitude of service."
  },
  {
    icon: UsersRound,
    title: "Commitment",
    text: "We serve members according to their expectations."
  },
  {
    icon: ShieldCheck,
    title: "Integrity",
    text: "We act openly and truthfully in everything we do."
  }
];

export default function AboutPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-navy py-16 text-white md:py-20">
        <Image
          alt="Medical tools representing UNIMED healthcare support"
          className="object-cover opacity-25"
          fill
          priority
          sizes="100vw"
          src="/med.jpg"
        />
        <div className="absolute inset-0 -z-10 bg-brand-navy/85" />
        <div className="container relative z-10 text-center">
          <h1 className="text-4xl font-black md:text-5xl">About Us</h1>
          <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-brand-gold" />
          <p className="mx-auto mt-6 max-w-2xl text-base font-medium leading-7 text-white/90">
            Committed to providing affordable, accessible and quality healthcare
            to our members and their dependents.
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-sm font-bold">
            <Link href="/" className="text-white hover:text-brand-gold">
              Home
            </Link>
            <ArrowRight className="h-4 w-4 text-white/70" />
            <span className="text-brand-gold">About</span>
          </div>
        </div>
      </section>

      <section className="container py-12">
        <h2 className="section-title">Who We Are</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {overview.map(({ icon: Icon, text }) => (
            <Card className="h-full shadow-none" key={text}>
              <CardContent className="flex h-full flex-col">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <Icon className="h-7 w-7" />
                </div>
                <p className="mt-6 text-sm leading-7 text-brand-ink">{text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-secondary py-10">
        <div className="container grid gap-8 md:grid-cols-[240px_1fr] md:items-center">
          <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-full border-8 border-white bg-white/70 text-brand-blue shadow-soft">
            <Target className="h-20 w-20" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-brand-navy">
              Our Mission
            </h2>
            <div className="mt-3 h-1 w-16 rounded-full bg-brand-gold" />
            <p className="mt-5 max-w-4xl text-base leading-7 text-brand-ink">
              To promote good health and enhance the well-being of members by
              providing equitable access to comprehensive and affordable
              healthcare benefits and services.
            </p>
          </div>
        </div>
      </section>

      <section className="container py-12">
        <h2 className="section-title">Leadership</h2>
        <p className="mx-auto mt-5 max-w-2xl text-center text-sm leading-6 text-muted-foreground">
          UNIMED&apos;s executive leadership keeps the Scheme focused on
          governance, service quality and practical support for members.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {leadership.map(({ icon: Icon, title, abbr, text }) => (
            <Card className="h-full shadow-none" key={title}>
              <CardContent className="grid h-full gap-5 sm:grid-cols-[88px_1fr]">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-navy text-white">
                  <Icon className="h-10 w-10" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase text-brand-gold">
                    {abbr}
                  </p>
                  <h3 className="mt-1 text-xl font-black text-brand-navy">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-brand-ink">
                    {text}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="container pb-12">
        <h2 className="section-title">Benefits of UNIMED</h2>
        <p className="mx-auto mt-5 max-w-2xl text-center text-sm leading-6 text-muted-foreground">
          UNIMED is designed around our members. Here&apos;s what makes our
          scheme work for you.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {benefits.map(({ icon: Icon, title, text }) => (
            <Card className="h-full shadow-none" key={title}>
              <CardContent className="flex h-full flex-col items-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-brand-blue">
                  <Icon className="h-8 w-8" />
                </div>
                <h3 className="mt-5 min-h-12 text-base font-black leading-5 text-brand-blue">
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-brand-ink">{text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="container pb-12">
        <h2 className="section-title">Core Values</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {values.map(({ icon: Icon, title, text }) => (
            <div className="flex gap-4" key={title}>
              <Icon className="mt-1 h-10 w-10 shrink-0 text-brand-blue" />
              <div>
                <h3 className="text-sm font-black text-brand-blue">{title}</h3>
                <p className="mt-2 text-xs leading-5 text-brand-ink">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container pb-12">
        <div className="grid gap-6 rounded-md bg-brand-navy p-8 text-white shadow-soft md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-2xl font-black">Need more information?</p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80">
              We&apos;re here to help. Reach out to us for questions about our
              schemes, benefits or membership.
            </p>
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
