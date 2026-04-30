import {
  CalendarDays,
  FileText,
  GraduationCap,
  Mail,
  Megaphone,
  Network,
  ShieldCheck,
  Users,
  WalletCards
} from "lucide-react";
import Image from "next/image";
import {
  AccountsDepartmentIcon,
  InformationDepartmentIcon,
  MedicalDepartmentIcon
} from "@/components/department-icons";
import { HeroCarousel } from "@/components/hero-carousel";
import { MotionSection } from "@/components/motion-section";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const universities = [
  {
    abbr: "UNIMA",
    name: "University of Malawi",
    logo: "/new_UnimaLogo.png"
  },
  {
    abbr: "LUANAR",
    name: "Lilongwe University of Agriculture and Natural Resources",
    logo: "/logos/luanar.jpg"
  },
  {
    abbr: "MUBAS",
    name: "Malawi University of Business and Applied Sciences",
    logo: "/logos/mubas.jpg"
  },
  {
    abbr: "KUHeS",
    name: "Kamuzu University of Health Sciences",
    logo: "/logos/kuhes.jpg"
  }
];

const schemes = [
  {
    icon: Users,
    title: "Comprehensive Cover",
    text: "Senior members of staff and their dependents of UNIMA, LUANAR, MUBAS and KUHeS."
  },
  {
    icon: ShieldCheck,
    title: "Standard Cover",
    text: "Junior members of staff and their dependents across participating universities."
  },
  {
    icon: GraduationCap,
    title: "Student Cover",
    text: "All bonafide UNIMA, LUANAR, MUBAS, and KUHeS undergraduate students."
  },
  {
    icon: Network,
    title: "Joiner Cover",
    text: "New members joining UNIMA, LUANAR, MUBAS, and KUHeS."
  },
  {
    icon: WalletCards,
    title: "Comprehensive Ex Cover",
    text: "A cover option for foreign students at member universities."
  }
];

const departments = [
  {
    icon: MedicalDepartmentIcon,
    title: "Medical",
    image:
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=900&q=80",
    text: "Oversees all medical operations including benefits, claims approvals and more."
  },
  {
    icon: AccountsDepartmentIcon,
    title: "Accounts",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=80",
    text: "Ensures smooth operation of the scheme through receivables and payables."
  },
  {
    icon: InformationDepartmentIcon,
    title: "Information",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80",
    text: "Handles ICT related tasks including registrations, amendments and renewals."
  }
];

const announcements = [
  {
    icon: Megaphone,
    title: "Suspension of MASM Clinics and notice of new Service Providers",
    date: "June 13, 2025"
  },
  {
    icon: FileText,
    title: "Notice for new service providers",
    date: "January 15, 2024"
  },
  {
    icon: WalletCards,
    title: "Adjustments of UNIMED card replacement fees",
    date: "January 13, 2024"
  }
];

const faqs = [
  "How do I register for UNIMED?",
  "Where do I access medical services?",
  "How can I access medical services?",
  "How do I get or replace new glasses?",
  "How do I replace my lost card?"
];

export function UnimedHome() {
  return (
    <>
      <HeroCarousel />
      <MotionSection className="container py-10" delay={0.05}>
        <h2 className="section-title">Member Universities</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-4">
          {universities.map(({ abbr, name, logo }) => (
            <div
              className="border-border/80 text-center md:border-r md:last:border-r-0"
              key={abbr}
            >
              <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-full border border-brand-gold/25">
                {logo ? (
                  <Image
                    alt={`${abbr} logo`}
                    src={logo}
                    fill
                    className="object-contain"
                  />
                ) : (
                  <ShieldCheck className="h-12 w-12" />
                )}
              </div>
              <h3 className="mt-4 text-lg font-black text-brand-blue">{abbr}</h3>
              <p className="mx-auto mt-1 max-w-[210px] text-sm leading-5 text-brand-ink">
                {name}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-md bg-secondary px-5 py-4 text-center text-xs font-black uppercase tracking-normal text-brand-blue">
          Since our establishment in 2009, we are proud that our dedication and
          efforts have been recognized by our universities along the way
        </div>
      </MotionSection>

      <MotionSection className="container pb-5" delay={0.08} id="schemes">
        <h2 className="section-title">Schemes / Covers</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {schemes.map((scheme) => (
            <Card className="h-full shadow-none transition hover:-translate-y-1 hover:shadow-soft" key={scheme.title}>
              <CardContent className="flex h-full flex-col items-center text-center">
                <scheme.icon className="h-14 w-14 text-brand-blue" />
                <h3 className="mt-5 min-h-12 text-base font-black uppercase leading-5 text-brand-blue">
                  {scheme.title}
                </h3>
                <p className="mt-4 flex-1 text-sm leading-6 text-brand-ink">
                  {scheme.text}
                </p>
                <Button className="mt-5 px-0" variant="link">
                  Read More →
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </MotionSection>

      <MotionSection className="container py-5">
        <div className="grid overflow-hidden rounded-md bg-secondary md:grid-cols-[280px_1fr_220px]">
          <div className="flex items-center justify-center p-8">
            <div className="relative h-56 w-56 overflow-hidden rounded-full border-8 border-white shadow-soft">
              <Image
                alt="Director portrait"
                className="object-cover"
                fill
                sizes="224px"
                src="https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=600&q=80"
              />
            </div>
          </div>
          <div className="flex flex-col justify-center px-8 py-8">
            <h2 className="text-2xl font-black uppercase text-brand-blue">
              Director&apos;s Remark
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-7 text-brand-ink">
              Welcome to the University of Malawi Medical Scheme (UNIMED). 
              Our commitment is to provide accessible, affordable and quality
              healthcare services to all our members. We continue to strengthen
              our service delivery, expand our provider network and innovate for 
              the wellbeing of our members. Thank you for being part of the 
              UNIMED family.
            </p>
            <p className="mt-5 font-black">Mrs Leah Kacelenga</p>
            <p className="font-semibold text-muted-foreground">Director</p>
            <Button className="mt-5 w-fit" size="sm" variant="gold">
              Read More
            </Button>
          </div>
          <div className="hidden items-center justify-center text-brand-blue/10 md:flex">
            <ShieldCheck className="h-40 w-40" />
          </div>
        </div>
      </MotionSection>

      <MotionSection className="container py-5">
        <h2 className="section-title">Departments</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {departments.map((department) => (
            <Card className="relative overflow-hidden shadow-none" key={department.title}>
              <div className="relative z-0 h-44">
                <Image
                  alt=""
                  className="object-cover"
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  src={department.image}
                />
              </div>
              <CardContent className="relative z-10 p-6 pt-0">
                <div className="relative z-20 -mt-7 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-brand-blue text-white shadow-lg">
                  <department.icon className="h-8 w-8" />
                </div>
                <h3 className="mt-4 text-xl font-black uppercase">
                  {department.title}
                </h3>
                <p className="mt-3 min-h-16 text-sm leading-6 text-brand-ink">
                  {department.text}
                </p>
                <div className="mt-5 h-px bg-brand-gold" />
                <p className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-brand-blue">
                  <Mail className="h-4 w-4" />
                  {department.title.toLowerCase()}-unimed@unima.ac.mw
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </MotionSection>

      <MotionSection className="container py-5">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h2 className="section-title md:flex-1">Announcements</h2>
          <Button className="w-fit">View All Announcements</Button>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {announcements.map((announcement) => (
            <Card className="shadow-none" key={announcement.title}>
              <CardContent>
                <div className="flex gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white">
                    <announcement.icon className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black leading-6">
                      {announcement.title}
                    </h3>
                    <p className="mt-2 inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {announcement.date}
                    </p>
                  </div>
                </div>
                <p className="mt-5 text-sm leading-6 text-brand-ink">
                  Find the attached document for your attention and more
                  details.
                </p>
                <Button className="mt-5 px-0" variant="link">
                  Read More →
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </MotionSection>

      <MotionSection className="container pb-10 pt-5">
        <h2 className="section-title">FAQs</h2>
        <Card className="mt-6 shadow-none">
          <CardContent className="p-0">
            <Accordion type="single" collapsible>
              {faqs.map((faq, index) => (
                <AccordionItem className="px-5" value={`item-${index}`} key={faq}>
                  <AccordionTrigger>{faq}</AccordionTrigger>
                  <AccordionContent>
                    Please contact UNIMED support with your membership details,
                    and the team will guide you through the relevant steps.
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </MotionSection>
    </>
  );
}
