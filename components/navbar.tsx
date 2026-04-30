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
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Logo } from "@/components/logo";

const navItems = [
  "Home",
  "About",
  "Schemes",
  "Service Providers",
  "Media",
  "Vacancies",
  "Contact",
  "Downloads"
];

const mediaItems = ["Announcements", "News", "Gallery"];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [mediaDropdownOpen, setMediaDropdownOpen] = useState(false);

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
            <Facebook className="h-4 w-4" />
            <Twitter className="h-4 w-4" />
            <Instagram className="h-4 w-4" />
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
              key={item}
              className="relative"
              onMouseEnter={item === "Media" ? () => setMediaDropdownOpen(true) : undefined}
              onMouseLeave={item === "Media" ? () => setMediaDropdownOpen(false) : undefined}
            >
              <Link
                className={`group inline-flex items-center gap-1 text-sm font-bold transition hover:text-brand-gold ${
                  item === "Home" ? "text-brand-gold" : "text-brand-ink"
                }`}
                href={item === "Home" ? "/" : `#${item.toLowerCase().replaceAll(" ", "-")}`}
              >
                {item}
                {item === "Media" ? <ChevronDown className="h-4 w-4" /> : null}
              </Link>
              {item === "Media" && mediaDropdownOpen && (
                <div
                  className="absolute top-full mt-2 w-48 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5"
                  onMouseEnter={() => setMediaDropdownOpen(true)}
                  onMouseLeave={() => setMediaDropdownOpen(false)}
                >
                  <div className="py-1">
                    {mediaItems.map((subItem) => (
                      <Link
                        key={subItem}
                        href={`#${subItem.toLowerCase()}`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setMediaDropdownOpen(false)}
                      >
                        {subItem}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="hidden sm:block">
          <Button variant="gold">My MSC Portal</Button>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button aria-label="Open menu" className="md:hidden" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle className="sr-only">Mobile navigation</DialogTitle>
            <Logo />
            <div className="mt-8 grid gap-2">
              {navItems.flatMap((item) => {
                if (item === "Media") {
                  return [
                    <button
                      key={item}
                      className="flex items-center justify-between rounded-md px-3 py-3 text-base font-bold text-brand-ink hover:bg-secondary"
                      onClick={() => setMediaOpen(!mediaOpen)}
                    >
                      {item}
                      <ChevronDown className={`h-4 w-4 transition-transform ${mediaOpen ? "rotate-180" : ""}`} />
                    </button>,
                    ...(mediaOpen
                      ? mediaItems.map((subItem) => (
                          <Link
                            key={subItem}
                            className="ml-4 rounded-md px-3 py-2 text-sm font-bold text-brand-ink hover:bg-secondary"
                            href={`#${subItem.toLowerCase()}`}
                            onClick={() => {
                              setOpen(false);
                              setMediaOpen(false);
                            }}
                          >
                            {subItem}
                          </Link>
                        ))
                      : [])
                  ];
                }
                return [
                  <Link
                    className="rounded-md px-3 py-3 text-base font-bold text-brand-ink hover:bg-secondary"
                    href={item === "Home" ? "/" : `#${item.toLowerCase().replaceAll(" ", "-")}`}
                    key={item}
                    onClick={() => setOpen(false)}
                  >
                    {item}
                  </Link>
                ];
              })}
            </div>
            <Button className="mt-6 w-full" variant="gold">
              My MSC Portal
            </Button>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
