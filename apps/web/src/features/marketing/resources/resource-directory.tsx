"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { RESOURCE_ARTICLES, type ResourceCollection } from "@/content/resources";

export function ResourceDirectory({ initialCollection = "all" }: { initialCollection?: "all" | ResourceCollection }) {
  const [collection, setCollection] = useState<"all" | ResourceCollection>(initialCollection);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return RESOURCE_ARTICLES.filter((art) => {
      if (collection !== "all" && art.collection !== collection) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        if (!`${art.title} ${art.summary} ${art.category}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [collection, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#DFE7E0] bg-white p-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: "All Resources" },
              { id: "guides", label: "Practical Guides" },
              { id: "insights", label: "Insights" },
              { id: "research", label: "Research & Notes" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCollection(tab.id)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                collection === tab.id
                  ? "bg-[#0B302A] text-white"
                  : "border border-[#DFE7E0] bg-[#F2F6F1] text-[#16231E] hover:border-[#245D4D]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64736B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides & research..."
            aria-label="Search resource library"
            className="w-full rounded-lg border border-[#DFE7E0] bg-[#F2F6F1]/50 py-2 pl-9 pr-3 text-xs text-[#16231E]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#DFE7E0] bg-white p-10 text-center text-sm text-[#64736B]">
          No articles matched your active filter. Clear search terms to browse all resources.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((art) => (
            <Link
              key={art.slug}
              href={`/resources/${art.collection}/${art.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-[#DFE7E0] bg-white p-6 transition hover:border-[#245D4D]"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#245D4D]">
                  <span>{art.category}</span>
                  <span className="font-mono text-[#64736B]">{art.publishedAt}</span>
                </div>
                <h2 className="mt-3 font-display text-lg font-bold text-[#0B302A] group-hover:text-[#245D4D]">
                  {art.title}
                </h2>
                <p className="mt-2 text-xs leading-5 text-[#64736B]">{art.summary}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#DFE7E0] pt-3 text-xs">
                <span className="text-[#64736B]">{art.readTime}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#0B302A]">
                  Read article <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
