"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { RiskBadge } from "@/components/RiskBadge";
import { RiskMapCanvas } from "@/components/RiskMapCanvas";
import { apiFetch } from "@/lib/api";
import type { GeoJsonFeatureCollection } from "@/lib/types";

export default function RiskMapPage() {
  const router = useRouter();
  const [collection, setCollection] = useState<GeoJsonFeatureCollection>({
    type: "FeatureCollection",
    features: [],
  });
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<GeoJsonFeatureCollection>("/assessments/map-geojson")
      .then(setCollection)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load RiskMap."));
  }, []);

  const filteredFeatures = useMemo(() => {
    if (tierFilter === "all") return collection.features;
    return collection.features.filter((f) => f.properties.overall_tier === tierFilter);
  }, [collection.features, tierFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
            Intelligence
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B302A]">Kivora RiskMap</h1>
          <p className="text-sm text-[#64736B]">
            Explore geographic distribution and multi-hazard exposure across all registered sites.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="riskmap-tier-filter" className="text-xs font-semibold text-[#64736B]">
            Filter tier:
          </label>
          <select
            id="riskmap-tier-filter"
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-1.5 text-xs font-medium text-[#16231E]"
          >
            <option value="all">All sites ({collection.features.length})</option>
            <option value="high">High</option>
            <option value="elevated">Elevated</option>
            <option value="moderate">Moderate</option>
            <option value="low">Low</option>
            <option value="unassessed">Unassessed</option>
          </select>
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] p-3 text-xs text-[#9E2A2B]">
          {error}
        </div>
      ) : null}

      <RiskMapCanvas
        features={filteredFeatures}
        heightClass="h-[520px]"
        onPropertyClick={(id) => router.push(`/dashboard/properties/${id}`)}
      />

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#DFE7E0] bg-white px-4 py-3 text-xs text-[#16231E]">
        <span className="font-semibold text-[#0B302A]">Legend:</span>
        <RiskBadge tier="high" />
        <RiskBadge tier="elevated" />
        <RiskBadge tier="moderate" />
        <RiskBadge tier="low" />
        <RiskBadge tier="unassessed" />
      </div>
    </div>
  );
}
