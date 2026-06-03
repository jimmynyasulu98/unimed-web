"use client";

import { CalendarDays, ChevronDown, Search } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { MediaFilterButton } from "@/components/media-filter-button";
import {
  galleryItems as fallbackGalleryItems,
  type GalleryItem,
  type MediaCategory
} from "@/lib/media-data";

const categories: Array<MediaCategory | "All Photos"> = [
  "All Photos",
  "Member Services",
  "Student Cover",
  "Retirees",
  "Events",
  "Office",
  "Scheme Activities",
  "University Outreach"
];

export function GalleryDirectory({
  items = fallbackGalleryItems
}: {
  items?: GalleryItem[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] =
    useState<MediaCategory | "All Photos">("All Photos");
  const [sort, setSort] = useState<"recent" | "oldest">("recent");

  const filteredItems = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return items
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
  }, [category, items, query, sort]);

  return (
    <section className="container pb-10">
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
            key={`${item.title}-${item.date}`}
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
