// Render CMS records from the database attached to this deployment.
export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { SiteShell } from "@/components/site-shell";
import { getFooterDownloads } from "@/lib/footer-downloads";
import { absoluteUrl, siteConfig } from "@/lib/site-config";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  applicationName: siteConfig.name,
  title: `${siteConfig.name} | ${siteConfig.fullName}`,
  description: siteConfig.description,
  keywords: ["UNIMED", "University of Malawi", "medical scheme", "healthcare", "UNIMA", "LUANAR", "MUBAS", "KUHeS", "student health", "staff benefits"],
  authors: [{ name: siteConfig.name }],
  alternates: {
    canonical: "/"
  },
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png"
  },
  openGraph: {
    title: `${siteConfig.name} | ${siteConfig.fullName}`,
    description: siteConfig.description,
    url: siteConfig.siteUrl,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.logoPath,
        width: 800,
        height: 600,
        alt: "UNIMED Logo"
      }
    ],
    locale: "en_US",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | ${siteConfig.fullName}`,
    description: siteConfig.description,
    images: [siteConfig.logoPath]
  }
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const footerDownloads = await getFooterDownloads();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "@id": `${siteConfig.siteUrl}/#organization`,
              "name": siteConfig.name,
              "alternateName": siteConfig.fullName,
              "url": siteConfig.siteUrl,
              "logo": absoluteUrl(siteConfig.logoPath),
              "description": siteConfig.description,
              "parentOrganization": {
                "@type": "CollegeOrUniversity",
                "name": "University of Malawi",
                "url": "https://www.unima.ac.mw/"
              },
              "address": {
                "@type": "PostalAddress",
                ...siteConfig.address
              },
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+265-11-624-666",
                "contactType": "customer service",
                "email": siteConfig.email
              },
              "sameAs": [
                siteConfig.socialLinks.facebook,
                siteConfig.socialLinks.twitter,
                siteConfig.socialLinks.instagram
              ]
            })
          }}
        />
      </head>
      <body id="top" className={inter.className} suppressHydrationWarning>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 bg-brand-blue text-white p-2 z-50">
          Skip to main content
        </a>
        <SiteShell footerDownloads={footerDownloads}>{children}</SiteShell>
        <AnalyticsTracker />
      </body>
    </html>
  );
}
