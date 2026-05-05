"use client";

import {
  Download,
  FileText,
  FileType,
  Search
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  downloadItems,
  providerListDownloads,
  type DownloadCategory
} from "@/lib/downloads-data";
import { MediaFilterButton } from "@/components/media-filter-button";

const categories: Array<DownloadCategory | "All Documents"> = [
  "All Documents",
  "Registration",
  "Claims",
  "Provider Lists",
  "Member Guides",
  "Reports"
];

export function DownloadsDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] =
    useState<DownloadCategory | "All Documents">("All Documents");

  const filteredItems = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return downloadItems.filter((item) => {
      const searchable = [item.title, item.description, item.category]
        .join(" ")
        .toLowerCase();

      return (
        (category === "All Documents" || item.category === category) &&
        (!searchTerm || searchable.includes(searchTerm))
      );
    });
  }, [category, query]);

  return (
    <section className="container pb-10" id="documents">
      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <label className="relative">
          <span className="sr-only">Search downloads</span>
          <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <input
            className="h-14 w-full rounded-full border border-input bg-white pl-14 pr-5 text-sm outline-none ring-offset-background transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search documents by title or keyword..."
            type="search"
            value={query}
          />
        </label>
        <Button asChild className="h-12" variant="gold">
          <Link href="/service-providers">
            <Download className="h-4 w-4" />
            Download All Provider Lists
          </Link>
        </Button>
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

      <div className="mt-6 overflow-hidden rounded-md border bg-white shadow-none">
        <div className="grid grid-cols-[64px_1fr_170px_130px_140px] bg-brand-blue px-4 py-4 text-sm font-black text-white max-lg:hidden">
          <span>#</span>
          <span>Document</span>
          <span>Category</span>
          <span>File Type</span>
          <span className="text-right">Action</span>
        </div>
        <div className="divide-y">
          {filteredItems.map((item, index) => (
            <article
              className="grid gap-4 px-4 py-4 lg:grid-cols-[64px_1fr_170px_130px_140px] lg:items-center"
              id={slugify(item.title)}
              key={item.title}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-xs font-black text-brand-blue">
                {index + 1}
              </div>
              <div className="flex gap-4">
                <FileText className="mt-1 h-7 w-7 shrink-0 text-brand-navy" />
                <div>
                  <h3 className="text-sm font-black text-brand-navy">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
              <span className="w-fit rounded bg-secondary px-3 py-1 text-xs font-black text-brand-blue">
                {item.category}
              </span>
              <span className="inline-flex w-fit items-center gap-2 rounded-md border px-3 py-2 text-xs font-black text-brand-navy">
                <FileType className="h-4 w-4 text-red-500" />
                {item.fileType}
              </span>
              <Button asChild className="lg:justify-self-end" variant="outline">
                <Link href={item.href}>
                  <Download className="h-4 w-4 text-brand-gold" />
                  Download
                </Link>
              </Button>
            </article>
          ))}
        </div>
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No documents match your search.
          </div>
        ) : null}
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        Provider list downloads available: {providerListDownloads.length}.
      </p>
    </section>
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
