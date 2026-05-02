import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "UNIMED | University of Malawi Medical Scheme",
  description: "UNIMED provides comprehensive healthcare services to staff, students, and dependents across University of Malawi member institutions including UNIMA, LUANAR, MUBAS, and KUHeS. Access medical schemes, departments, and support.",
  keywords: ["UNIMED", "University of Malawi", "medical scheme", "healthcare", "UNIMA", "LUANAR", "MUBAS", "KUHeS", "student health", "staff benefits"],
  authors: [{ name: "UNIMED" }],
  openGraph: {
    title: "UNIMED | University of Malawi Medical Scheme",
    description: "Comprehensive healthcare for the UNIMA community. Covering staff, students, and dependents across member universities.",
    url: "https://unimed.unima.ac.mw",
    siteName: "UNIMED",
    images: [
      {
        url: "/new_UnimaLogo.png",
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
    title: "UNIMED | University of Malawi Medical Scheme",
    description: "Comprehensive healthcare for the UNIMA community.",
    images: ["/new_UnimaLogo.png"]
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "UNIMED",
              "alternateName": "University of Malawi Medical Scheme",
              "url": "https://unimed.unima.ac.mw",
              "logo": "https://unimed.unima.ac.mw/new_UnimaLogo.png",
              "description": "UNIMED provides comprehensive healthcare services to staff, students, and dependents across University of Malawi member institutions.",
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+265-11-624-666",
                "contactType": "customer service",
                "email": "unimed@unima.mw"
              },
              "sameAs": [
                "https://www.facebook.com/unimed.malawi",
                "https://twitter.com/unimed_malawi"
              ]
            })
          }}
        />
      </head>
      <body className={inter.className}>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 bg-brand-blue text-white p-2 z-50">
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
