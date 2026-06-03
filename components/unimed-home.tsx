import {
  ArrowRight,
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
import {
  defaultHomeAnnouncements,
  defaultHomeContent,
  defaultHomeSchemes,
  defaultHomeUniversities,
  type HomeAnnouncement,
  type HomeContentSettings,
  type HomeDepartment,
  type HomeScheme,
  type HomeUniversity
} from "@/lib/home-content";

const schemeIcons = [Users, ShieldCheck, GraduationCap, Network, WalletCards];
const announcementIcons = [Megaphone, FileText, WalletCards];

export function UnimedHome({
  announcements = defaultHomeAnnouncements,
  content = defaultHomeContent,
  schemes = defaultHomeSchemes,
  universities: memberUniversities = defaultHomeUniversities
}: {
  announcements?: HomeAnnouncement[];
  content?: HomeContentSettings;
  schemes?: HomeScheme[];
  universities?: HomeUniversity[];
}) {
  const director = content.director;
  const departments = content.departments;
  const faqs = content.faqs;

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
                    sizes="112px"
                  />
                ) : (
                  <ShieldCheck className="h-12 w-12" />
                )}
              </div>
              <h3 className="mt-4 text-lg font-black text-brand-blue">{abbr}</h3>
              <p className="mx-auto mt-1 max-w-[210px] text-sm leading-5 text-brand-ink">
                {name}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-black uppercase text-brand-blue transition group-hover:text-brand-gold group-focus-visible:text-brand-gold">
                Visit
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
              </span>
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
              <Card
                className="h-full border-t-4 border-t-brand-gold shadow-none transition hover:-translate-y-1 hover:shadow-soft"
                key={scheme.title}
              >
                <CardContent className="flex h-full flex-col items-center text-center">
                  <SchemeIcon className="h-14 w-14 text-brand-blue" />
                  <h3 className="mt-5 min-h-12 text-base font-black uppercase leading-5 text-brand-blue">
                    {scheme.title}
                  </h3>
                  <p className="mt-4 flex-1 text-sm leading-6 text-brand-ink">
                    {scheme.text}
                  </p>
                  <Button
                    asChild
                    className="mt-5 px-0"
                    variant="link"
                    aria-label={`Read more about ${scheme.title}`}
                  >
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
                alt={`${director.name} portrait`}
                className="object-cover"
                fill
                sizes="224px"
                src={director.imageUrl}
              />
            </div>
          </div>
          <div className="flex flex-col justify-center px-8 py-8">
            <h2 className="text-2xl font-black uppercase text-brand-blue">
              {director.title}
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-7 text-brand-ink">
              {director.remark}
            </p>
            <p className="mt-5 font-black">{director.name}</p>
            <p className="font-semibold text-muted-foreground">{director.role}</p>
            <Button
              className="mt-5 w-fit"
              size="sm"
              variant="gold"
              aria-label="Read more about the director's remark"
            >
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
          {departments.map((department) => {
            const DepartmentIcon = getDepartmentIcon(department);

            return (
              <Card
                className="relative overflow-hidden shadow-none"
                key={department.title}
              >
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
                    <DepartmentIcon className="h-8 w-8" />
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
                    {department.email}
                  </p>
                </CardContent>
              </Card>
            );
          })}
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
                  <Button
                    asChild
                    className="mt-5 px-0"
                    variant="link"
                    aria-label={`Read more about ${announcement.title}`}
                  >
                    <Link href={`/announcements/${announcement.slug}`}>
                      Read More -&gt;
                    </Link>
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
                <AccordionItem
                  className="px-5"
                  value={`item-${index}`}
                  key={faq.title}
                >
                  <AccordionTrigger>{faq.title}</AccordionTrigger>
                  <AccordionContent>
                    {faq.content.map((paragraph, paragraphIndex) => (
                      <p
                        className="mt-2 text-sm leading-6 text-brand-ink"
                        key={paragraphIndex}
                      >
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

function getDepartmentIcon(department: HomeDepartment) {
  const icons = {
    accounts: AccountsDepartmentIcon,
    information: InformationDepartmentIcon,
    medical: MedicalDepartmentIcon
  };

  return icons[department.iconKey] || MedicalDepartmentIcon;
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(date));
}
