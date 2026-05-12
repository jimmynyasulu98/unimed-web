"use client";

import {
  CalendarClock,
  ChevronDown,
  Facebook,
  Instagram,
  Mail,
  Menu,
  Phone,
  Twitter
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Logo } from "@/components/logo";
import { siteConfig } from "@/lib/site-config";

const navItems = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Schemes", href: "/schemes" },
  { label: "Service Providers", href: "/service-providers" },
  { label: "Media", href: "/announcements" },
  { label: "Vacancies", href: "/vacancies" },
  { label: "Contact", href: "/contact" },
  { label: "Downloads", href: "/downloads" }
];

const mediaItems = [
  { label: "Announcements", href: "/announcements" },
  { label: "News", href: "/#media" },
  { label: "Gallery", href: "/gallery" }
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [mediaDropdownOpen, setMediaDropdownOpen] = useState(false);
  const mediaActive = mediaItems.some((item) => pathname === item.href);

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="bg-brand-navy text-white">
        <div className="container flex min-h-9 items-center justify-between gap-4 text-xs font-semibold">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2">
              <Phone className="h-3.5 w-3.5" /> +265 (0) 11 62 46 66
            </span>
            <span className="hidden items-center gap-2 sm:inline-flex">
              <Mail className="h-3.5 w-3.5" /> unimed@unima.mw
            </span>
            <span className="hidden items-center gap-2 lg:inline-flex">
              <CalendarClock className="h-3.5 w-3.5" /> Mon - Fri (7:30am -
              04:30pm)
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link target="_blank" href="https://web.facebook.com/people/University-of-Malawi-Medical-Scheme-Unimed/61559998988510/" className="text-white hover:text-brand-gold">
              <Facebook className="h-4 w-4" />
            </Link>
            <Link target="_blank" href="https://twitter.com/unimedmw" className="text-white hover:text-brand-gold">
              <Twitter className="h-4 w-4" />
            </Link>
            <Link target="_blank" href="https://www.instagram.com/unimedmw/" className="text-white hover:text-brand-gold">
              <Instagram className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
      <div className="container flex h-24 items-center justify-between">
        <Link href="/" aria-label="UNIMED home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => (
            <div
              key={item.label}
              className="relative"
              onMouseEnter={item.label === "Media" ? () => setMediaDropdownOpen(true) : undefined}
              onMouseLeave={item.label === "Media" ? () => setMediaDropdownOpen(false) : undefined}
            >
              <Link
                className={`group inline-flex items-center gap-1 text-sm font-bold transition hover:text-brand-gold ${
                  pathname === item.href ||
                  (item.label === "Media" && mediaActive)
                    ? "text-brand-gold"
                    : "text-brand-ink"
                }`}
                href={item.href}
              >
                {item.label}
                {item.label === "Media" ? <ChevronDown className="h-4 w-4" /> : null}
              </Link>
              {item.label === "Media" && mediaDropdownOpen && (
                <div
                  className="absolute left-0 top-full w-48 pt-3"
                  onMouseEnter={() => setMediaDropdownOpen(true)}
                  onMouseLeave={() => setMediaDropdownOpen(false)}
                >
                  <div className="rounded-md bg-white p-1 shadow-lg ring-1 ring-black/5">
                    {mediaItems.map((subItem) => (
                      <Link
                        key={subItem.label}
                        href={subItem.href}
                        className={`block rounded px-4 py-3 text-sm font-bold ${
                          pathname === subItem.href
                            ? "bg-secondary text-brand-blue"
                            : "text-brand-ink hover:bg-secondary"
                        }`}
                        onClick={() => setMediaDropdownOpen(false)}
                      >
                        {subItem.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="hidden sm:block">
          <Button asChild variant="gold">
            <Link
              href={siteConfig.portalUrl}
              aria-label="Portal link to UNIMED-MIS"
              title="UNIMED-MIS portal link will be updated once deployed"
            >
              Portal
            </Link>
          </Button>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button aria-label="Open menu" className="md:hidden mr-4" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle className="sr-only">Mobile navigation</DialogTitle>
            <Logo />
            <div className="mt-8 grid gap-2">
              {navItems.flatMap((item) => {
                if (item.label === "Media") {
                  return [
                    <button
                      key={item.label}
                      className="flex items-center justify-between rounded-md px-3 py-3 text-base font-bold text-brand-ink hover:bg-secondary"
                      onClick={() => setMediaOpen(!mediaOpen)}
                    >
                      {item.label}
                      <ChevronDown className={`h-4 w-4 transition-transform ${mediaOpen ? "rotate-180" : ""}`} />
                    </button>,
                    ...(mediaOpen
                      ? mediaItems.map((subItem) => (
                          <Link
                            key={subItem.label}
                            className="ml-4 rounded-md px-3 py-2 text-sm font-bold text-brand-ink hover:bg-secondary"
                            href={subItem.href}
                            onClick={() => {
                              setOpen(false);
                              setMediaOpen(false);
                            }}
                          >
                            {subItem.label}
                          </Link>
                        ))
                      : [])
                  ];
                }
                return [
                  <Link
                    className="rounded-md px-3 py-3 text-base font-bold text-brand-ink hover:bg-secondary"
                    href={item.href}
                    key={item.label}
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                ];
              })}
            </div>
            <Button asChild className="mt-6 w-full" variant="gold">
              <Link
                href={siteConfig.portalUrl}
                aria-label="Portal link to UNIMED-MIS"
                title="UNIMED-MIS portal link will be updated once deployed"
                onClick={() => setOpen(false)}
              >
                Portal
              </Link>
            </Button>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
