"use client";

import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Download,
  Megaphone,
  Search,
  Star
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { MediaFilterButton } from "@/components/media-filter-button";
import {
  announcementItems,
  type AnnouncementItem,
  type AnnouncementCategory
} from "@/lib/media-data";

const categories: Array<AnnouncementCategory | "All Announcements"> = [
  "All Announcements",
  "Notices",
  "Service Providers",
  "Member Updates",
  "Downloads"
];

export function AnnouncementsDirectory({
  items = announcementItems
}: {
  items?: AnnouncementItem[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] =
    useState<AnnouncementCategory | "All Announcements">("All Announcements");
  const [sort, setSort] = useState<"recent" | "oldest">("recent");

  const filteredItems = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return items
      .filter((item) => {
        const searchable = [item.title, item.category, item.excerpt, item.date]
          .join(" ")
          .toLowerCase();

        return (
          (category === "All Announcements" || item.category === category) &&
          (!searchTerm || searchable.includes(searchTerm))
        );
      })
      .sort((a, b) => {
        const first = new Date(a.date).getTime();
        const second = new Date(b.date).getTime();

        return sort === "recent" ? second - first : first - second;
      });
  }, [category, items, query, sort]);

  const featured = filteredItems.find((item) => item.featured);
  const regularItems = filteredItems.filter((item) => item !== featured);

  return (
    <section className="container pb-10">
      <div className="grid gap-4 lg:grid-cols-[1fr_220px] lg:items-center">
        <label className="relative">
          <span className="sr-only">Search announcements</span>
          <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input
            className="h-14 w-full rounded-full border border-input bg-white pl-14 pr-5 text-sm outline-none ring-offset-background transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search announcements by title or keyword..."
            type="search"
            value={query}
          />
        </label>
        <label className="relative">
          <span className="sr-only">Sort announcements</span>
          <CalendarDays className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-blue" />
          <select
            className="h-12 w-full appearance-none rounded-full border border-input bg-white pl-12 pr-10 text-sm font-bold text-brand-navy outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onChange={(event) => setSort(event.target.value as "recent" | "oldest")}
            value={sort}
          >
            <option value="recent">Most Recent</option>
            <option value="oldest">Oldest First</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-navy" />
        </label>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        {categories.map((item) => (
          <MediaFilterButton
            active={category === item}
            key={item}
            onClick={() => setCategory(item)}
          >
            {item}
          </MediaFilterButton>
        ))}
      </div>

      {featured ? (
        <article
          className="mt-6 grid gap-5 rounded-md border bg-secondary/70 p-5 shadow-none md:grid-cols-[280px_1fr] md:items-center"
          id={getAnnouncementId(featured)}
        >
          <div className="relative aspect-[16/9] overflow-hidden rounded-md md:aspect-[4/3]">
            {featured.image ? (
              <Image
                alt={featured.title}
                className="object-cover"
                fill
                sizes="(min-width: 768px) 280px, 100vw"
                src={featured.image}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-brand-blue via-brand-navy to-brand-blue p-6 text-center text-white">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/25 bg-white/12">
                  <Megaphone className="h-10 w-10" />
                </div>
                <p className="mt-4 text-xs font-black uppercase tracking-[0.18em] text-brand-gold">
                  UNIMED Notice
                </p>
                <p className="mt-2 max-w-44 text-sm font-bold leading-5 text-white/82">
                  Official announcement and member update
                </p>
              </div>
            )}
            <span className="absolute right-0 top-0 inline-flex items-center gap-1 rounded-bl-md bg-brand-blue px-3 py-2 text-xs font-black text-white">
              <Star className="h-3.5 w-3.5 fill-current" />
              Featured
            </span>
          </div>
          <AnnouncementCopy featured item={featured} />
        </article>
      ) : null}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {regularItems.map((item) => (
          <article
            className="rounded-md border bg-white p-5 shadow-none"
            id={getAnnouncementId(item)}
            key={item.title}
          >
            <AnnouncementCopy item={item} />
          </article>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <div className="mt-8 rounded-md border bg-white p-8 text-center text-sm text-muted-foreground">
          No announcements match your search.
        </div>
      ) : null}
    </section>
  );
}

function getAnnouncementId(item: AnnouncementItem) {
  return (
    item.slug ||
    item.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  );
}

function AnnouncementCopy({
  featured,
  item
}: {
  featured?: boolean;
  item: AnnouncementItem;
}) {
  const href = `/announcements/${getAnnouncementId(item)}`;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded bg-secondary px-3 py-1 text-xs font-black text-brand-blue">
          {item.category}
        </span>
        <span className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground">
          <CalendarDays className="h-3.5 w-3.5" />
          {formatDate(item.date)}
        </span>
      </div>
      <h3
        className={`mt-3 font-black leading-7 text-brand-navy ${
          featured ? "text-2xl" : "text-xl"
        }`}
      >
        {item.title}
      </h3>
      <p className="mt-3 text-sm leading-6 text-brand-ink">{item.excerpt}</p>
      {featured ? (
        <div className="mt-4 flex flex-wrap gap-3">
          <Button asChild variant="gold">
            <Link href={href}>
              Read More
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          {item.documentUrl ? (
            <Button asChild variant="outline">
              <Link href={item.documentUrl}>
                <Download className="h-4 w-4" />
                Download Attachment
              </Link>
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-4">
          <Link
            className="inline-flex items-center gap-2 text-sm font-black text-brand-blue hover:text-brand-gold"
            href={href}
          >
            Read More
            <ArrowRight className="h-4 w-4" />
          </Link>
          {item.documentUrl ? (
            <Link
              className="inline-flex items-center gap-2 text-sm font-black text-brand-blue hover:text-brand-gold"
              href={item.documentUrl}
            >
              <Download className="h-4 w-4" />
              Download Attachment
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(date));
}
