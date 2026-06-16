const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://unimed.unima.ac.mw" // "https://localhost:3000"
).replace(/\/$/, "");

export const siteConfig = {
  name: "UNIMED",
  fullName: "University of Malawi Medical Scheme",
  description:
    "UNIMED is the University of Malawi Medical Scheme, providing healthcare cover and support for eligible staff, students, dependants and member institutions in Malawi.",
  siteUrl,
  logoPath: "/new_UnimaLogo.png",
  email: "unimed@unima.mw",
  phone: "+265 (0) 11 62 46 66",
  address: {
    streetAddress: "EX-UNIMA Central Office Ground Floor",
    addressLocality: "Lilongwe",
    addressCountry: "MW"
  },
  portalUrl: process.env.NEXT_PUBLIC_UNIMED_MIS_URL || "#",
  socialLinks: {
    facebook:
      "https://web.facebook.com/people/University-of-Malawi-Medical-Scheme-Unimed/61559998988510/",
    instagram: "https://www.instagram.com/unimedmw/",
    twitter: "https://twitter.com/unimedmw"
  }
};

export function absoluteUrl(path = "/") {
  return `${siteConfig.siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}
