"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import type { FooterDownloadLink } from "@/lib/footer-download-defaults";

export function SiteShell({
  children,
  footerDownloads
}: {
  children: ReactNode;
  footerDownloads?: FooterDownloadLink[];
}) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith("/dashboard") ?? false;
  const isAuthPage =
    pathname === "/login" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  if (isDashboard || isAuthPage) {
    return <main id="main-content">{children}</main>;
  }

  return (
    <>
      <Navbar />
      <main id="main-content">{children}</main>
      <Footer downloads={footerDownloads} />
    </>
  );
}
