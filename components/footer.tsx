import {
  ArrowRight,
  ArrowUp,
  Download,
  Facebook,
  Headphones,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Twitter
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

const quickLinks = [
  { label: "About", href: "/about" },
  { label: "Schemes", href: "/schemes" },
  { label: "Service Providers", href: "/service-providers" },
  { label: "Media", href: "/announcements" },
  { label: "Vacancies", href: "/vacancies" },
  { label: "Contact", href: "/contact" }
];
const downloads = [
  { label: "Covers, Benefits & Exclusions", href: "/documents/covers-benefits-exclusions.pdf" },
  { label: "Staff Registration Forms", href: "/documents/staff-registration-forms.pdf" },
  { label: "Student Registration Forms", href: "/documents/student-registration-forms.pdf" },
  { label: "Southern Region Service Providers", href: "/documents/southern-region-service-providers.pdf" },
  { label: "Central Region Service Providers", href: "/documents/central-region-service-providers.pdf" },
  { label: "Northern Region Service Providers", href: "/documents/northern-region-service-providers.pdf" },
];

export function Footer() {
  return (
    <footer id="contact" className="bg-brand-navy text-white">
      <div className="border-b border-white/10 bg-brand-blue/40">
        <div className="container flex flex-col gap-5 py-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/30">
              <Headphones className="h-8 w-8" />
            </div>
            <div>
              <p className="text-lg font-black uppercase">Let&apos;s Get In Touch</p>
              <p className="mt-1 max-w-xl text-sm text-white/80">
                EX-UNIMA Central Office, Ground Floor, Monday - Friday, 7:30 am -
                4:30 pm
              </p>
            </div>
          </div>
          <Button asChild variant="gold">
            <Link href="/contact">Contact Us</Link>
          </Button>
        </div>
      </div>
      <div className="container grid gap-10 py-10 md:grid-cols-[1.25fr_0.75fr_1fr_1fr]">
        <div>
          <div className="[&_*]:text-white">
            <Logo />
          </div>
          <p className="mt-5 max-w-xs text-sm leading-6 text-white/75">
            Quality healthcare for the UNIMA Community. We are dedicated to the
            health and well-being of staff, their dependents.
          </p>
          <div className="mt-6 flex gap-4">
            <Link target="_blank" href="https://web.facebook.com/people/University-of-Malawi-Medical-Scheme-Unimed/61559998988510/" className="text-white hover:text-brand-gold">
              <Facebook className="h-5 w-5" />
            </Link>
            <Link target="_blank" href="https://twitter.com/unimedmw" className="text-white hover:text-brand-gold">
              <Twitter className="h-5 w-5" />
            </Link>
            <Link target="_blank" href="https://www.instagram.com/unimedmw/" className="text-white hover:text-brand-gold">
              <Instagram className="h-5 w-5" />
            </Link>
          </div>
        </div>
        <FooterList title="Quick Links" items={quickLinks} />
        <FooterList title="Downloads" items={downloads} download />
        <div>
          <h3 className="text-sm font-black uppercase">Contact Us</h3>
          <div className="mt-5 grid gap-3 text-sm text-white/75">
            <p className="flex gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
              EX-UNIMA Central Office Ground Floor, P.O Box 303 CCAP, 349 Area,
              Lilongwe - Malawi
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-brand-gold" /> +265 (0) 11 62 46 66
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-brand-gold" /> unimed@unima.mw
            </p>
          </div>
        </div>
      </div>
      <div className="bg-brand-blue">
        <div className="container flex items-center justify-between py-4 text-xs text-white/80">
          <p>(c) 2026 University Of Malawi Medical Scheme</p>
          <Link
            className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gold text-white"
            href="#"
            aria-label="Back to top"
          >
            <ArrowUp className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </footer>
  );
}

function FooterList({
  title,
  items,
  download
}: {
  title: string;
  items: { label: string; href: string }[];
  download?: boolean;
}) {
  return (
    <div>
      <h3 className="text-sm font-black uppercase">{title}</h3>
      <ul className="mt-5 grid gap-3 text-sm text-white/75">
        {items.map((item) => (
          <li key={item.label}>
            <Link className="inline-flex items-center gap-2 hover:text-white" href={item.href}>
              {download ? (
                <Download className="h-3.5 w-3.5 text-brand-gold" />
              ) : (
                <ArrowRight className="h-3.5 w-3.5 text-brand-gold" />
              )}
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
