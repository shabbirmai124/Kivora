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
          <h1 className="text-2xl font-bold text-slate-900">Kivora RiskMap</h1>
          <p className="text-sm text-slate-600">
            Explore geographic distribution and multi-hazard exposure across all registered sites.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-600">Filter tier:</label>
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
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
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>
      ) : null}

      <RiskMapCanvas
        features={filteredFeatures}
        heightClass="h-[520px]"
        onPropertyClick={(id) => router.push(`/dashboard/properties/${id}`)}
      />

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-700">
        <span className="font-semibold text-slate-900">Legend:</span>
        <RiskBadge tier="high" />
        <RiskBadge tier="elevated" />
        <RiskBadge tier="moderate" />
        <RiskBadge tier="low" />
        <RiskBadge tier="unassessed" />
      </div>
    </div>
  );
}
