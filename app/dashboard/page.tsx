import type { Metadata } from "next";
import {
  Archive,
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  Clock,
  Download,
  FileImage,
  FileText,
  Headphones,
  Home,
  ImageIcon,
  LayoutDashboard,
  Megaphone,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  Upload,
  Users
} from "lucide-react";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { DashboardAnalyticsPanel } from "@/components/dashboard-analytics-panel";
import { DashboardProfileMenu } from "@/components/dashboard-profile-menu";
import { DashboardSidebarToggle } from "@/components/dashboard-sidebar-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getAnalyticsSummary, type AnalyticsSummary } from "@/lib/analytics";
import { requireDashboardUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { closeExpiredVacancies } from "@/lib/vacancies";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Dashboard | UNIMED CMS",
  description: "UNIMED CMS dashboard overview for website content management.",
  robots: {
    index: false,
    follow: false
  }
};

type DashboardData = {
  schemes: number;
  providers: number;
  announcements: number;
  downloads: number;
  galleryPhotos: number;
  vacancies: number;
  contactMessages: number;
  recentUpdates: Array<{
    type: string;
    title: string;
    author: string;
    date: string;
    tone: "blue" | "green" | "purple" | "gold";
  }>;
  analytics: AnalyticsSummary;
};

const sidebarItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, active: true },
  { label: "Home Content", href: "/dashboard/home-content", icon: Home },
  { label: "About Benefits", href: "/dashboard/about-benefits", icon: FileText },
  { label: "Schemes / Covers", href: "/dashboard/schemes", icon: ShieldCheck },
  { label: "Financial Years", href: "/dashboard/financial-years", icon: CalendarDays },
  { label: "Service Providers", href: "/dashboard/service-providers", icon: Stethoscope },
  { label: "Announcements", href: "/dashboard/announcements", icon: Megaphone },
  { label: "Media", href: "/dashboard/gallery", icon: ImageIcon },
  { label: "Vacancies", href: "/dashboard/vacancies", icon: BriefcaseBusiness },
  { label: "Downloads", href: "/dashboard/downloads", icon: Download },
  { label: "File Storage", href: "/dashboard/storage", icon: Archive },
  { label: "Contacts", href: "/dashboard/contacts", icon: Headphones },
  { label: "Users", href: "/dashboard/users", icon: Users },
  { label: "Audit Log", href: "/dashboard/audit", icon: Clock },
  { label: "Settings", href: "/dashboard", icon: Settings }
];

const quickActions = [
  { label: "Add About Benefit", icon: FileText, tone: "blue", href: "/dashboard/about-benefits/new" },
  { label: "Create Announcement", icon: Megaphone, tone: "blue", href: "/dashboard/announcements/new" },
  { label: "Upload Download", icon: Upload, tone: "green", href: "/dashboard/downloads/new" },
  { label: "Add Provider", icon: Stethoscope, tone: "purple", href: "/dashboard/service-providers/new" },
  { label: "Add Gallery Photo", icon: FileImage, tone: "gold", href: "/dashboard/gallery/new" },
  { label: "Add Vacancy", icon: BriefcaseBusiness, tone: "green", href: "/dashboard/vacancies/new" },
  { label: "File Storage", icon: Archive, tone: "blue", href: "/dashboard/storage" }
];

const months = [
  ["Jan", 16],
  ["Feb", 23],
  ["Mar", 15],
  ["Apr", 26],
  ["May", 34],
  ["Jun", 22],
  ["Jul", 28],
  ["Aug", 10],
  ["Sep", 16],
  ["Oct", 23],
  ["Nov", 31],
  ["Dec", 18]
];

const pendingApprovals = [
  ["New Provider Submission", "Blantyre Specialist Clinic", 2, Stethoscope],
  ["Download Upload", "Provider List - July 2025", 1, Upload],
  ["Gallery Photo", "5 photos awaiting approval", 5, ImageIcon],
  ["New User Registration", "3 users awaiting approval", 3, Users]
] as const;

const calendarItems = [
  ["JUN", "18", "Holiday Service Hours Notice", "Announcement", "Published"],
  ["JUN", "20", "Provider Accreditation Update", "Service Provider Update", "Scheduled"],
  ["JUN", "25", "Wellness Week Highlights", "Gallery Update", "Scheduled"],
  ["JUL", "01", "July Newsletter", "Announcement", "Draft"]
] as const;

export default async function DashboardPage() {
  const user = await requireDashboardUser();
  const data = await getDashboardData();
  const displayName = user.name || user.email.split("@")[0] || "Admin";
  const stats = [
    {
      label: "Schemes",
      value: data.schemes,
      suffix: "",
      href: "/dashboard/schemes",
      icon: ShieldCheck
    },
    {
      label: "Providers",
      value: data.providers,
      suffix: data.providers >= 100 ? "+" : "",
      href: "/dashboard/service-providers",
      icon: Stethoscope
    },
    {
      label: "Announcements",
      value: data.announcements,
      suffix: "",
      href: "/dashboard/announcements",
      icon: Megaphone
    },
    {
      label: "Downloads",
      value: data.downloads,
      suffix: "",
      href: "/dashboard/downloads",
      icon: Download
    },
    {
      label: "Gallery Photos",
      value: data.galleryPhotos,
      suffix: "",
      href: "/dashboard/gallery",
      icon: ImageIcon
    },
    {
      label: "Vacancies",
      value: data.vacancies,
      suffix: "",
      href: "/dashboard/vacancies",
      icon: BriefcaseBusiness
    },
    {
      label: "New Messages",
      value: data.contactMessages,
      suffix: "",
      href: "/dashboard/contacts",
      icon: Headphones
    }
  ];
  return (
    <div className="min-h-screen bg-[#f6f9fd] text-brand-navy">
      <aside className="dashboard-sidebar fixed inset-y-0 left-0 z-30 hidden w-72 bg-brand-navy text-white transition-all duration-300 xl:block">
        <div className="flex h-full flex-col p-4">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <Image
              alt="UNIMED logo"
              className="h-16 w-auto shrink-0"
              height={80}
              priority
              src="/new_UnimaLogo.png"
              width={80}
            />
            <div className="dashboard-sidebar-copy overflow-hidden">
              <p className="text-xl font-black tracking-normal">UNIMED</p>
              <p className="mt-1 max-w-36 text-[10px] font-bold uppercase leading-tight text-white/80">
                University of Malawi Medical Scheme
              </p>
            </div>
          </div>

          <p className="dashboard-sidebar-copy px-3 py-4 text-xs font-black uppercase text-brand-gold">
            UNIMED CMS
          </p>
          <nav className="grid min-h-0 gap-1 overflow-y-auto pr-1">
            {sidebarItems.map(({ active, href, icon: Icon, label }) => (
              <Link
                className={`dashboard-sidebar-link flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-bold transition ${
                  active
                    ? "bg-white text-brand-blue shadow-soft"
                    : "text-white/86 hover:bg-white/10 hover:text-white"
                }`}
                href={href}
                key={label}
                title={label}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="dashboard-sidebar-copy whitespace-nowrap">
                  {label}
                </span>
              </Link>
            ))}
          </nav>

          {/* <div className="dashboard-help mt-auto rounded-md bg-brand-blue/45 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-brand-gold text-brand-gold">
              <Headphones className="h-6 w-6" />
            </div>
            <p className="dashboard-sidebar-copy mt-3 text-sm font-black">Need Help?</p>
            <p className="dashboard-sidebar-copy mt-1 text-xs leading-5 text-white/80">
              Contact the system administrator.
            </p>
            <Button asChild className="dashboard-sidebar-copy mt-4 w-full" size="sm" variant="gold">
              <Link href="/contact">Contact Support</Link>
            </Button>
          </div> */}
        </div>
      </aside>

      <div className="dashboard-main transition-all duration-300 xl:pl-72">
        <header className="sticky top-0 z-20 border-b bg-white/90 backdrop-blur">
          <div className="flex min-h-16 flex-wrap items-center gap-3 px-4 py-3 lg:px-5">
            <DashboardSidebarToggle />
            <div className="min-w-52 flex-1">
              <h1 className="text-xl font-black leading-tight md:text-2xl">
                Dashboard Overview
              </h1>
              <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                Welcome back, {displayName}. Here&apos;s what&apos;s happening today.
              </p>
            </div>

            <label className="relative hidden w-full max-w-sm md:block">
              <span className="sr-only">Search dashboard content</span>
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                className="h-10 w-full rounded-full border bg-white pl-10 pr-10 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Search content, pages, providers..."
                type="search"
              />
              <Search className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-navy" />
            </label>
            <button
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border bg-white"
              type="button"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-brand-gold text-[10px] font-black text-white">
                3
              </span>
            </button>
            <Button asChild size="sm" variant="gold">
              <Link href="/dashboard/announcements/new">
                <Plus className="h-4 w-4" />
                Add New
                <ChevronDown className="h-4 w-4" />
              </Link>
            </Button>
            <DashboardProfileMenu user={user} />
          </div>
        </header>

        <main className="grid gap-4 p-4 lg:p-5">
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
            {stats.map(({ href, icon: Icon, label, suffix, value }) => (
              <Card className="shadow-none" key={label}>
                <CardContent className="p-3.5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-blue text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-brand-ink">{label}</p>
                      <p className="mt-0.5 text-2xl font-black">
                        {value}
                        {suffix}
                      </p>
                    </div>
                  </div>
                  <Link
                    className="mt-3 inline-flex items-center gap-2 text-[11px] font-black text-brand-blue hover:text-brand-gold"
                    href={href}
                  >
                    View all
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </section>

          <section className="grid gap-4 xl:grid-cols-[1.08fr_0.86fr_1.15fr]">
            <DashboardPanel
              action="View All Updates"
              actionHref="/dashboard/announcements"
              title="Recent Updates"
            >
              <div className="grid gap-2.5">
                {data.recentUpdates.map((item) => (
                  <div
                    className="grid grid-cols-[34px_1fr_auto] gap-2.5 border-b pb-2.5 last:border-b-0 last:pb-0"
                    key={`${item.type}-${item.title}`}
                  >
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-md ${toneClass(item.tone)}`}
                    >
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-black ${tonePillClass(item.tone)}`}
                      >
                        {item.type}
                      </span>
                      <p className="mt-1 text-xs font-black leading-4">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        By {item.author}
                      </p>
                    </div>
                    <p className="text-right text-[11px] font-semibold text-muted-foreground">
                      {formatDashboardDate(item.date)}
                    </p>
                  </div>
                ))}
              </div>
            </DashboardPanel>

            <DashboardPanel title="Quick Actions">
              <div className="grid gap-3 sm:grid-cols-2">
                {quickActions.map(({ href, icon: Icon, label, tone }) => (
                  <Link
                    className="group rounded-md border bg-white p-3.5 transition hover:-translate-y-0.5 hover:border-brand-gold hover:shadow-soft"
                    href={href}
                    key={label}
                  >
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-md ${toneClass(tone as DashboardData["recentUpdates"][number]["tone"])}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-black leading-5">{label}</p>
                    <ArrowRight className="ml-auto mt-2 h-4 w-4 text-brand-blue transition group-hover:translate-x-1" />
                  </Link>
                ))}
              </div>
            </DashboardPanel>

            <DashboardPanel action="Last 30 Days" title="Website Analytics">
              <DashboardAnalyticsPanel initialSummary={data.analytics} />
            </DashboardPanel>
          </section>

          <section className="grid gap-4 xl:grid-cols-[1.05fr_0.85fr_1.15fr]">
            <DashboardPanel
              action="This Year"
              title="Website Updates"
            >
              <div className="flex h-44 items-end gap-2 border-l border-b px-3 pb-2">
                {months.map(([month, value]) => (
                  <div className="flex flex-1 flex-col items-center gap-2" key={month}>
                    <div
                      className="w-full max-w-8 rounded-t bg-gradient-to-t from-brand-blue to-blue-400"
                      style={{ height: `${Number(value) * 3.4}px` }}
                    />
                    <span className="text-xs font-semibold text-muted-foreground">
                      {month}
                    </span>
                  </div>
                ))}
              </div>
            </DashboardPanel>

            <DashboardPanel action="View All" title="Pending Approvals">
              <div className="grid gap-2.5">
                {pendingApprovals.map(([title, text, count, Icon]) => (
                  <div
                    className="grid grid-cols-[36px_1fr_auto] items-center gap-2.5 rounded-md border bg-white p-2.5"
                    key={title}
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-brand-blue">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-black">{title}</p>
                      <p className="text-[11px] text-muted-foreground">{text}</p>
                    </div>
                    <span className="rounded-md bg-brand-gold/15 px-2.5 py-1 text-sm font-black text-brand-gold">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </DashboardPanel>

            <DashboardPanel action="View Calendar" title="Content Calendar">
              <div className="grid gap-2.5">
                {calendarItems.map(([month, day, title, type, status]) => (
                  <div
                    className="grid grid-cols-[46px_1fr_auto] items-center gap-3 rounded-md border bg-white p-2.5"
                    key={`${month}-${day}-${title}`}
                  >
                    <div className="overflow-hidden rounded-md border text-center">
                      <p className="bg-brand-blue py-1 text-xs font-black text-white">
                        {month}
                      </p>
                      <p className="py-1.5 text-sm font-black">{day}</p>
                    </div>
                    <div>
                      <p className="text-xs font-black">{title}</p>
                      <p className="text-[11px] text-muted-foreground">{type}</p>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-black ${statusClass(status)}`}>
                      {status}
                    </span>
                  </div>
                ))}
              </div>
            </DashboardPanel>
          </section>

          <DashboardPanel action="View All Activity" title="Recent Activity">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
              {data.recentUpdates.slice(0, 5).map((item, index) => (
                <div
                  className="flex gap-3 border-r last:border-r-0 xl:pr-3"
                  key={`${item.title}-${index}`}
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-blue text-xs font-black text-white">
                    {index % 2 === 0 ? "AU" : "EU"}
                  </div>
                  <div>
                    <p className="text-xs font-black">
                      {index % 2 === 0 ? "Admin User" : "Editor User"}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-4 text-brand-ink">
                      Updated {item.type.toLowerCase()} &quot;{item.title.slice(0, 32)}&quot;
                    </p>
                    <p className="mt-1 text-xs font-semibold text-muted-foreground">
                      {formatDashboardDate(item.date)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </DashboardPanel>

          <footer className="flex flex-wrap justify-between gap-3 pb-2 text-xs text-muted-foreground">
            <p>(c) 2026 University of Malawi Medical Scheme. All Rights Reserved.</p>
            <div className="flex gap-5">
              <Link href="/privacy">Privacy Policy</Link>
              <Link href="/terms">Terms & Conditions</Link>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

function DashboardPanel({
  action,
  actionHref,
  children,
  title
}: {
  action?: string;
  actionHref?: string;
  children: ReactNode;
  title: string;
}) {
  return (
    <Card className="shadow-none">
      <CardContent className="p-4">
        <div className="mb-3 flex items-center justify-between gap-4 border-b pb-3">
          <h2 className="text-base font-black">{title}</h2>
          {action && actionHref ? (
            <Link
              className="inline-flex items-center gap-2 text-xs font-black text-brand-blue hover:text-brand-gold"
              href={actionHref}
            >
              {action}
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : action ? (
            <button
              className="inline-flex items-center gap-2 text-xs font-black text-brand-blue hover:text-brand-gold"
              type="button"
            >
              {action}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : null}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

async function getDashboardData(): Promise<DashboardData> {
  try {
    await closeExpiredVacancies();

    const [
      schemes,
      providers,
      announcements,
      downloads,
      galleryPhotos,
      vacancies,
      contactMessages,
      recentAnnouncements,
      recentDownloads,
      recentGallery,
      analytics
    ] = await Promise.all([
      prisma.cover.count({ where: { published: true } }),
      prisma.serviceProvider.count({ where: { published: true } }),
      prisma.announcement.count({ where: { published: true } }),
      prisma.download.count({ where: { published: true } }),
      prisma.event.count({ where: { published: true } }),
      prisma.vacancy.count({ where: { status: "OPEN" } }),
      prisma.contactSubmission.count({ where: { status: "NEW" } }),
      prisma.announcement.findMany({
        where: { published: true },
        orderBy: { publishedAt: "desc" },
        take: 3,
        select: { title: true, category: true, publishedAt: true }
      }),
      prisma.download.findMany({
        where: { published: true },
        orderBy: { updatedAt: "desc" },
        take: 1,
        select: { title: true, updatedAt: true }
      }),
      prisma.event.findMany({
        where: { published: true },
        orderBy: { startsAt: "desc" },
        take: 1,
        select: { title: true, startsAt: true }
      }),
      getAnalyticsSummary()
    ]);

    return {
      schemes,
      providers,
      announcements,
      downloads,
      galleryPhotos,
      vacancies,
      contactMessages,
      analytics,
      recentUpdates: [
        ...recentAnnouncements.map((item) => ({
          type: mapAnnouncementCategory(item.category),
          title: item.title,
          author: "Admin User",
          date: item.publishedAt.toISOString(),
          tone: "blue" as const
        })),
        ...recentDownloads.map((item) => ({
          type: "Download",
          title: item.title,
          author: "Editor User",
          date: item.updatedAt.toISOString(),
          tone: "purple" as const
        })),
        ...recentGallery.map((item) => ({
          type: "Media",
          title: item.title,
          author: "Editor User",
          date: item.startsAt.toISOString(),
          tone: "gold" as const
        }))
      ].slice(0, 5)
    };
  } catch {
    return {
      schemes: 7,
      providers: 350,
      announcements: 12,
      downloads: 25,
      galleryPhotos: 48,
      vacancies: 0,
      contactMessages: 0,
      analytics: {
        todayPageViews: 0,
        weekPageViews: 0,
        monthPageViews: 0,
        downloadClicks: 0,
        topCountries: [],
        topPages: [],
        selectedMonth: new Date().toISOString().slice(0, 7),
        selectedYear: new Date().getUTCFullYear(),
        dailyPageViews: [],
        monthlyPageViews: []
      },
      recentUpdates: [
        {
          type: "Announcement",
          title: "Suspension of MASM Clinics and notice of new Service Providers",
          author: "Admin User",
          date: "2025-06-13T10:30:00.000Z",
          tone: "blue"
        },
        {
          type: "Service Provider",
          title: "Added 12 new accredited providers",
          author: "Admin User",
          date: "2025-06-12T15:45:00.000Z",
          tone: "green"
        },
        {
          type: "Download",
          title: "Updated Provider List - June 2025",
          author: "Admin User",
          date: "2025-06-10T11:20:00.000Z",
          tone: "purple"
        },
        {
          type: "Page",
          title: "Updated Home Page Content",
          author: "Editor User",
          date: "2025-06-09T09:15:00.000Z",
          tone: "gold"
        },
        {
          type: "Media",
          title: "Added 8 new gallery photos",
          author: "Editor User",
          date: "2025-06-08T14:40:00.000Z",
          tone: "blue"
        }
      ]
    };
  }
}

function mapAnnouncementCategory(value: string) {
  const categories: Record<string, string> = {
    NOTICES: "Announcement",
    SERVICE_PROVIDERS: "Service Provider",
    MEMBER_UPDATES: "Member Update",
    DOWNLOADS: "Download"
  };

  return categories[value] || "Announcement";
}

function toneClass(tone: DashboardData["recentUpdates"][number]["tone"]) {
  const tones = {
    blue: "bg-blue-100 text-brand-blue",
    green: "bg-green-100 text-green-700",
    purple: "bg-violet-100 text-violet-700",
    gold: "bg-brand-gold/15 text-brand-gold"
  };

  return tones[tone];
}

function tonePillClass(tone: DashboardData["recentUpdates"][number]["tone"]) {
  const tones = {
    blue: "bg-blue-100 text-brand-blue",
    green: "bg-green-100 text-green-700",
    purple: "bg-violet-100 text-violet-700",
    gold: "bg-brand-gold/15 text-brand-gold"
  };

  return tones[tone];
}

function statusClass(status: string) {
  const statuses: Record<string, string> = {
    Published: "bg-green-100 text-green-700",
    Scheduled: "bg-blue-100 text-brand-blue",
    Draft: "bg-muted text-muted-foreground"
  };

  return statuses[status] || "bg-muted text-muted-foreground";
}

function formatDashboardDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(date));
}
