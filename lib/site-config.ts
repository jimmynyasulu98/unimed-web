const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000" //"https://unimed.unima.ac.mw" // "https://localhost:3000"
).replace(/\/$/, "");

export const siteConfig = {
  name: "UNIMED",
  fullName: "University of Malawi Medical Scheme",
  siteUrl,
  logoPath: "/new_UnimaLogo.png",
  email: "unimed@unima.mw",
  phone: "+265 (0) 11 62 46 66",
  portalUrl: process.env.NEXT_PUBLIC_UNIMED_MIS_URL || "#",
  socialLinks: {
    facebook: "https://www.facebook.com/unimed.malawi",
    twitter: "https://twitter.com/unimed_malawi"
  }
};

export function absoluteUrl(path = "/") {
  return `${siteConfig.siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}
