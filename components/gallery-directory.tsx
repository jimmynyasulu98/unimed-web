"use client";

import { CalendarDays, ChevronDown, Search } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { MediaFilterButton } from "@/components/media-filter-button";
import { galleryItems, type MediaCategory } from "@/lib/media-data";

const categories: Array<MediaCategory | "All Photos"> = [
  "All Photos",
  "Member Services",
  "Student Cover",
  "Retirees",
  "Events",
  "Office"
];

export function GalleryDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] =
    useState<MediaCategory | "All Photos">("All Photos");
  const [sort, setSort] = useState<"recent" | "oldest">("recent");

  const filteredItems = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return galleryItems
      .filter((item) => {
        const searchable = [item.title, item.category, item.date]
          .join(" ")
          .toLowerCase();

        return (
          (category === "All Photos" || item.category === category) &&
          (!searchTerm || searchable.includes(searchTerm))
        );
      })
      .sort((a, b) => {
        const first = new Date(a.date).getTime();
        const second = new Date(b.date).getTime();

        return sort === "recent" ? second - first : first - second;
      });
  }, [category, query, sort]);

  return (
    <section className="container pb-10">
      <div className="grid gap-4 lg:grid-cols-[1fr_220px] lg:items-center">
        <label className="relative">
          <span className="sr-only">Search gallery photos</span>
          <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input
            className="h-14 w-full rounded-full border border-input bg-white pl-14 pr-5 text-sm outline-none ring-offset-background transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search gallery photos by title or keyword..."
            type="search"
            value={query}
          />
        </label>
        <label className="relative">
          <span className="sr-only">Sort gallery photos</span>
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

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {filteredItems.map((item) => (
          <article
            className="overflow-hidden rounded-md border bg-white shadow-none transition hover:-translate-y-1 hover:shadow-soft"
            key={item.title}
          >
            <div className="relative aspect-[4/3]">
              <Image
                alt={item.alt}
                className="object-cover"
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                src={item.image}
              />
            </div>
            <div className="p-4">
              <span className="rounded bg-secondary px-2 py-1 text-[10px] font-black text-brand-blue">
                {item.category}
              </span>
              <h3 className="mt-3 min-h-12 text-sm font-black leading-6 text-brand-navy">
                {item.title}
              </h3>
              <p className="mt-3 flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <CalendarDays className="h-3.5 w-3.5" />
                {formatDate(item.date)}
              </p>
            </div>
          </article>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <div className="mt-8 rounded-md border bg-white p-8 text-center text-sm text-muted-foreground">
          No gallery photos match your search.
        </div>
      ) : null}
    </section>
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
