import type { MetadataRoute } from "next";
import {
  defaultHomeAnnouncements,
  defaultHomeSchemes,
  defaultHomeUniversities
} from "@/lib/home-content";
import { absoluteUrl } from "@/lib/site-config";

const staticRoutes = [
  "",
  "/about",
  "/announcements",
  "/contact",
  "/downloads",
  "/gallery",
  "/schemes",
  "/service-providers",
  "/vacancies"
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    ...staticRoutes.map((route) => ({
      url: absoluteUrl(route || "/"),
      lastModified: now,
      changeFrequency: route === "" ? ("weekly" as const) : ("monthly" as const),
      priority: route === "" ? 1 : 0.8
    })),
    ...defaultHomeSchemes.map((scheme) => ({
      url: absoluteUrl(`/schemes/${scheme.slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7
    })),
    ...defaultHomeUniversities.map((university) => ({
      url: absoluteUrl(`/universities/${university.slug}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6
    })),
    ...defaultHomeAnnouncements.map((announcement) => ({
      url: absoluteUrl(`/announcements/${announcement.slug}`),
      lastModified: new Date(announcement.date),
      changeFrequency: "yearly" as const,
      priority: 0.5
    }))
  ];
}
