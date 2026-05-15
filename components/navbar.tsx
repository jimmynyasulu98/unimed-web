"use client";

import {
  CalendarClock,
  ChevronDown,
  Facebook,
  Instagram,
  Mail,
  Menu,
  Phone,
  Twitter,
  X
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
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
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const mobileMenuOpen = mobileMenuPath === pathname;
  const mediaActive = mediaItems.some((item) => pathname === item.href);

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [mobileMenuOpen]);

  const closeMobileMenu = () => setMobileMenuPath(null);
  const toggleMobileMenu = () => {
    setMobileMenuPath((openPath) => (openPath === pathname ? null : pathname));
  };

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
              className="group relative"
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
              {item.label === "Media" ? (
                <div className="invisible absolute left-0 top-full w-48 pt-3 opacity-0 transition group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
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
                      >
                        {subItem.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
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
        <div className="md:hidden">
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={toggleMobileMenu}
            className="mr-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
          {mobileMenuOpen ? (
            <>
              <button
                type="button"
                aria-label="Close menu"
                className="fixed inset-0 top-[8.25rem] z-40 bg-brand-navy/25 backdrop-blur-[1px]"
                onClick={closeMobileMenu}
              />
              <nav
                id="mobile-navigation"
                className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] top-[8.75rem] z-50 overflow-y-auto rounded-md border bg-background p-6 shadow-lg"
              >
                <Link href="/" aria-label="UNIMED home" onClick={closeMobileMenu}>
                  <Logo />
                </Link>
                <div className="mt-8 grid gap-2">
                  {navItems.flatMap((item) => {
                    if (item.label === "Media") {
                      return [
                        <details
                          key={item.label}
                          className="group/media"
                        >
                          <summary className="flex cursor-pointer list-none items-center justify-between rounded-md px-3 py-3 text-base font-bold text-brand-ink hover:bg-secondary [&::-webkit-details-marker]:hidden">
                            {item.label}
                            <ChevronDown className="h-4 w-4 transition-transform group-open/media:rotate-180" />
                          </summary>
                          <div className="grid gap-1 pb-2">
                            {mediaItems.map((subItem) => (
                              <Link
                                key={subItem.label}
                                className="ml-4 rounded-md px-3 py-2 text-sm font-bold text-brand-ink hover:bg-secondary"
                                href={subItem.href}
                                onClick={closeMobileMenu}
                              >
                                {subItem.label}
                              </Link>
                            ))}
                          </div>
                        </details>
                      ];
                    }
                    return [
                      <Link
                        className={`rounded-md px-3 py-3 text-base font-bold hover:bg-secondary ${
                          pathname === item.href
                            ? "bg-secondary text-brand-blue"
                            : "text-brand-ink"
                        }`}
                        href={item.href}
                        key={item.label}
                        onClick={closeMobileMenu}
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
                    onClick={closeMobileMenu}
                  >
                    Portal
                  </Link>
                </Button>
              </nav>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
