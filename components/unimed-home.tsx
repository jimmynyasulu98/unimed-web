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
import Link from "next/link";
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
    slug: "unima",
    logo: "/new_UnimaLogo.png"
  },
  {
    abbr: "LUANAR",
    name: "Lilongwe University of Agriculture and Natural Resources",
    slug: "luanar",
    logo: "/logos/Bunda.jpg"
  },
  {
    abbr: "MUBAS",
    name: "Malawi University of Business and Applied Sciences",
    slug: "mubas",
    logo: "/logos/mubas.jpg"
  },
  {
    abbr: "KUHeS",
    name: "Kamuzu University of Health Sciences",
    slug: "kuhes",
    logo: "/logos/kuhes.jpg"
  }
];

type HomeUniversity = {
  abbr: string;
  name: string;
  slug: string;
  logo: string | null;
};

type HomeScheme = {
  title: string;
  slug: string;
  text: string;
};

type HomeAnnouncement = {
  title: string;
  slug: string;
  excerpt: string;
  date: string;
};

const defaultSchemes: HomeScheme[] = [
  {
    title: "Comprehensive Cover",
    slug: "comprehensive-cover",
    text: "Senior members of staff and their dependents of UNIMA, LUANAR, MUBAS and KUHeS."
  },
  {
    title: "Standard Cover",
    slug: "standard-cover",
    text: "Junior members of staff and their dependents across participating universities."
  },
  {
    title: "Student Cover",
    slug: "student-cover",
    text: "All bonafide UNIMA, LUANAR, MUBAS, and KUHeS undergraduate students."
  },
  {
    title: "Comprehensive Ex Cover",
    slug: "comprehensive-ex-cover",
    text: "A cover option for foreign students at member universities."
  },
  {
    title: "Zikomo Cover",
    slug: "zikomo-cover",
    text: "New members joining UNIMA, LUANAR, MUBAS, and KUHeS."
  },
  
];

const departments = [
  {
    icon: MedicalDepartmentIcon,
    title: "Medical",
    image: "/med.jpg",
    text: "Oversees all medical operations including benefits, claims approvals and more."
  },
  {
    icon: AccountsDepartmentIcon,
    title: "Accounts",
    image: "/financial-accounting-1.webp",
    text: "Ensures smooth operation of the scheme through receivables and payables."
  },
  {
    icon: InformationDepartmentIcon,
    title: "Information",
    image: "/ICT.jpg",
    text: "Drives digital operations and information management through ICT systems, registrations and amendments to support efficient and reliable services."
  }
];

const defaultAnnouncements: HomeAnnouncement[] = [
  {
    title: "Suspension of MASM Clinics and notice of new Service Providers",
    slug: "suspension-of-masm-clinics-and-notice-of-new-service-providers",
    excerpt: "Find the attached document for your attention and more details.",
    date: "2025-06-13"
  },
  {
    title: "Notice for new service providers",
    slug: "notice-for-new-service-providers",
    excerpt: "Find the attached document for your attention and more details.",
    date: "2024-01-15"
  },
  {
    title: "Adjustments of UNIMED card replacement fees",
    slug: "adjustments-of-unimed-card-replacement-fees",
    excerpt: "Find the attached document for your attention and more details.",
    date: "2024-01-13"
  }
];

const faqs = [
  {
    title: "How do I register for UNIMED?",
    content: [
      "To register, fill in the appropriate (Staff or Student) membership registration form which can be obtained from the downloads section or our offices.",
      "For all staff members, you are required to attach two color passport-size photographs with a white background for you, and each dependent in cases of staff members, to the registration forms. Please clearly indicate the name of the person at the back of each photograph.",
      "For Students, the UNIMED team visits Universities during the first semester of the academic year for registrations. All students who miss registration can visit our offices with a student identification card."
    ]
  },
  {
    title: "Where do I access medical services?",
    content: [
      "Visit an authorized Service Provider: Depending on your cover, you can visit any Service Provider of your choice. The list of all authorized service providers can be found on the Service Providers page.",
      "You will be required to produce your UNIMED membership Identification card for verification."
    ]
  },
  {
    title: "How can I access medical services?",
    content: [
      "Access treatment: You will be requested to complete the UNIMED claims forms which are already placed at the hospitals. Please ensure that you have included all information on the claim form: all names and relationships, dates, membership number, cover and University.",
      "Please sign the Claim forms after they have indicated all the items and total cost of treatment. Before signing, please verify that you have received all the medication indicated on the claim form.",
      "The claim forms are in triplicate and you are supposed to collect and keep the blue copy for your records. The hospital will send your bill to UNIMED for settlement. Don’t leave the hospital without knowing how much they have charged you for the medication and procedures."
    ]
  },
  {
    title: "How do I get or replace new glasses?",
    content: [
      "Visit any approved optical service provider for eye test and quotations of glasses.",
      "Bring the quotation to UNIMED medical office for approval. The approved quotation can therefore be used to get eyeglasses."
    ]
  },
  {
    title: "How do I replace my lost card?",
    content: [
      "Fill in the Card replacement form which can be downloaded from the Downloads page.",
      "You are required to attach a bank receipt of the amount specified on the form to be processed. Payment details are specified on the form."
    ]
  }
];

const schemeIcons = [Users, ShieldCheck, GraduationCap, Network, WalletCards];
const announcementIcons = [Megaphone, FileText, WalletCards];

export function UnimedHome({
  announcements = defaultAnnouncements,
  schemes = defaultSchemes,
  universities: memberUniversities = universities
}: {
  announcements?: HomeAnnouncement[];
  schemes?: HomeScheme[];
  universities?: HomeUniversity[];
}) {
  return (
    <>
      <HeroCarousel />
      <MotionSection
        className="container py-10"
        delay={0.05}
        id="member-universities"
      >
        <h2 className="section-title">Member Universities</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-4">
          {memberUniversities.map(({ abbr, name, slug, logo }) => (
            <Link
              className="group border-border/80 text-center outline-none transition md:border-r md:last:border-r-0"
              href={`/universities/${slug}`}
              key={abbr}
            >
              <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-full border border-brand-gold/25 transition group-hover:-translate-y-1 group-hover:border-brand-gold group-hover:shadow-soft group-focus-visible:ring-2 group-focus-visible:ring-brand-blue">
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
            </Link>
          ))}
        </div>
        <div className="mt-8 rounded-md bg-secondary px-5 py-4 text-center text-xs font-black uppercase tracking-normal text-brand-blue">
          Since our establishment in 2009, we are proud that our dedication and
          efforts have been recognized by our universities along the way
        </div>
      </MotionSection>

      <MotionSection className="container pb-5" delay={0.08} id="schemes">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h2 className="section-title md:flex-1">Schemes / Covers</h2>
          <Button asChild className="w-fit" variant="outline">
            <Link href="/schemes">More Covers</Link>
          </Button>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {schemes.map((scheme, index) => {
            const SchemeIcon = schemeIcons[index % schemeIcons.length];

            return (
            <Card className="h-full shadow-none transition hover:-translate-y-1 hover:shadow-soft" key={scheme.title}>
              <CardContent className="flex h-full flex-col items-center text-center">
                <SchemeIcon className="h-14 w-14 text-brand-blue" />
                <h3 className="mt-5 min-h-12 text-base font-black uppercase leading-5 text-brand-blue">
                  {scheme.title}
                </h3>
                <p className="mt-4 flex-1 text-sm leading-6 text-brand-ink">
                  {scheme.text}
                </p>
                <Button asChild className="mt-5 px-0" variant="link" aria-label={`Read more about ${scheme.title}`}>
                  <Link href={`/schemes/${scheme.slug}`}>Read More -&gt;</Link>
                </Button>
              </CardContent>
            </Card>
            );
          })}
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
                src="/professional-businesswoman.png"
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
            <Button className="mt-5 w-fit" size="sm" variant="gold" aria-label="Read more about the director's remark">
              Read More
            </Button>
          </div>
          <div className="hidden items-center justify-center text-brand-blue/10 md:flex">
            <ShieldCheck className="h-40 w-40" />
          </div>
        </div>
      </MotionSection>

      <MotionSection className="container py-5" id="media">
        <h2 className="section-title">Departments</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {departments.map((department) => (
            <Card className="relative overflow-hidden shadow-none" key={department.title}>
              <div className="relative z-0 h-44">
                <Image
                  alt={`${department.title} department image`}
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
          <Button asChild className="w-fit" variant="outline">
            <Link href="/announcements">View All Announcements</Link>
          </Button>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {announcements.map((announcement, index) => {
            const AnnouncementIcon =
              announcementIcons[index % announcementIcons.length];

            return (
            <Card className="shadow-none" key={announcement.title}>
              <CardContent>
                <div className="flex gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white">
                    <AnnouncementIcon className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black leading-6">
                      {announcement.title}
                    </h3>
                    <p className="mt-2 inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {formatDate(announcement.date)}
                    </p>
                  </div>
                </div>
                <p className="mt-5 text-sm leading-6 text-brand-ink">
                  {announcement.excerpt}
                </p>
                <Button asChild className="mt-5 px-0" variant="link" aria-label={`Read more about ${announcement.title}`}>
                  <Link href={`/announcements/${announcement.slug}`}>Read More -&gt;</Link>
                </Button>
              </CardContent>
            </Card>
            );
          })}
        </div>
      </MotionSection>

      <MotionSection className="container pb-10 pt-5">
        <h2 className="section-title">FAQs</h2>
        <Card className="mt-6 shadow-none">
          <CardContent className="p-0">
            <Accordion type="single" collapsible defaultValue="item-0">
              {faqs.map((faq, index) => (
                <AccordionItem className="px-5" value={`item-${index}`} key={faq.title}>
                  <AccordionTrigger>{faq.title}</AccordionTrigger>
                  <AccordionContent>
                    {faq.content.map((paragraph, paragraphIndex) => (
                      <p className="mt-2 text-sm leading-6 text-brand-ink" key={paragraphIndex}>
                        {paragraph}
                      </p>
                    ))}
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

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(date));
}
