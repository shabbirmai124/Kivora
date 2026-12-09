"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Compass, Database, ExternalLink, Info, Layers, MapPin, RefreshCw, Search, X } from "lucide-react";
import { ResilienceEChart } from "@/components/charts/resilience-echarts";
import type { GeoJsonFeature } from "@/lib/types";
import { DATA_PROVIDERS } from "@/content/methodology";

interface LiveExplorerTelemetry {
  fetched_at: string;
  weather_status: "available" | "unavailable";
  flood_status: "available" | "unavailable";
  metrics: {
    precip_7d_mm: number | null;
    peak_temp_c: number | null;
    peak_wind_gust_kmh: number | null;
    dry_days_7d: number | null;
    river_discharge_m3s: number | null;
  };
  daily_series?: Array<{
    date: string;
    precip_mm: number | null;
    temp_max_c: number | null;
    wind_gust_kmh: number | null;
    river_discharge_m3s: number | null;
  }>;
}

const LazyRiskMapCanvas = dynamic(
  () => import("@/components/RiskMapCanvas").then((mod) => mod.RiskMapCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[380px] items-center justify-center rounded-xl border border-[#DFE7E0] bg-[#F2F6F1] text-xs text-[#64736B]">
        Initializing OpenStreetMap MapLibre canvas...
      </div>
    ),
  }
);

interface ReferenceStation {
  id: string;
  name: string;
  country: string;
  region: string;
  lat: number;
  lon: number;
  dataType: "Forecast" | "Historical" | "Current observations" | "Modelled estimates";
  hazardFocus: "flood" | "heat" | "storm" | "drought";
  provider: string;
  resolution: string;
  coverageNote: string;
  sampleContext: string;
}

const REFERENCE_STATIONS: ReferenceStation[] = [
  {
    id: "ref-dhaka",
    name: "Dhaka River Basin Reference",
    country: "Bangladesh",
    region: "South Asia",
    lat: 23.8103,
    lon: 90.4125,
    dataType: "Forecast",
    hazardFocus: "flood",
    provider: "Open-Meteo Flood (GloFAS) + Forecast",
    resolution: "~5 km hydrological / 1–11 km weather",
    coverageNote: "High monsoon seasonality; municipal storm drain capacity is not modeled by GloFAS.",
    sampleContext: "Illustrative station: demonstrates how river discharge anomalies pair with local drainage inputs.",
  },
  {
    id: "ref-rotterdam",
    name: "Rotterdam Port Corridor",
    country: "Netherlands",
    region: "Europe",
    lat: 51.9244,
    lon: 4.4777,
    dataType: "Current observations",
    hazardFocus: "storm",
    provider: "Open-Meteo Weather + OSM Overpass",
    resolution: "Regional European NWP + Street Vector",
    coverageNote: "High OpenStreetMap emergency and waterway completeness; coastal surge defenses managed locally.",
    sampleContext: "Illustrative station: demonstrates wind gust tracking alongside mapped port logistics infrastructure.",
  },
  {
    id: "ref-houston",
    name: "Houston Industrial Belt",
    country: "United States",
    region: "North America",
    lat: 29.7604,
    lon: -95.3698,
    dataType: "Modelled estimates",
    hazardFocus: "heat",
    provider: "Open-Meteo Forecast + ERA5 Archive",
    resolution: "~11 km forecast / ~25 km reanalysis",
    coverageNote: "Historical heat baseline shows urban heat island smoothing across coarse reanalysis grid cells.",
    sampleContext: "Illustrative station: shows multi-day cooling demand indicators compared against ERA5 multi-year baseline.",
  },
  {
    id: "ref-nairobi",
    name: "Nairobi Highlands Corridor",
    country: "Kenya",
    region: "Africa",
    lat: -1.2921,
    lon: 36.8219,
    dataType: "Historical",
    hazardFocus: "drought",
    provider: "ERA5 Historical Archive + Open-Meteo",
    resolution: "~25 km climate archive",
    coverageNote: "Verify rural drainage and private water infrastructure directly on site due to variable OSM coverage.",
    sampleContext: "Illustrative station: highlights consecutive dry-day indicators for facility water reserve planning.",
  },
];

const HAZARDS = [
  { id: "all", label: "All Hazards" },
  { id: "flood", label: "Flood Context" },
  { id: "heat", label: "Extreme Heat" },
  { id: "storm", label: "Storm & Wind" },
  { id: "drought", label: "Drought" },
] as const;

export function GlobalIntelligenceExplorer() {
  const [hazardFilter, setHazardFilter] = useState<string>("all");
  const [dataTypeFilter, setDataTypeFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStation, setSelectedStation] = useState<ReferenceStation>(REFERENCE_STATIONS[0]);
  const [showInteractiveMap, setShowInteractiveMap] = useState(false);
  const [providerDrawerOpen, setProviderDrawerOpen] = useState(false);
  const [liveTelemetry, setLiveTelemetry] = useState<LiveExplorerTelemetry | null>(null);
  const [loadingTelemetry, setLoadingTelemetry] = useState(false);

  async function syncStationTelemetry(station: ReferenceStation) {
    setLoadingTelemetry(true);
    try {
      const res = await fetch(
        `/api/v1/telemetry/live?lat=${station.lat}&lon=${station.lon}&label=${encodeURIComponent(station.name)}`
      );
      if (res.ok) {
        const data = (await res.json()) as LiveExplorerTelemetry;
        setLiveTelemetry(data);
      }
    } catch {
      // Keep graceful state when offline
    } finally {
      setLoadingTelemetry(false);
    }
  }

  useEffect(() => {
    void syncStationTelemetry(selectedStation);
  }, [selectedStation]);

  const filteredStations = useMemo(() => {
    return REFERENCE_STATIONS.filter((st) => {
      if (hazardFilter !== "all" && st.hazardFocus !== hazardFilter) return false;
      if (dataTypeFilter !== "all" && st.dataType !== dataTypeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!`${st.name} ${st.country} ${st.region}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [hazardFilter, dataTypeFilter, searchQuery]);

  const mapFeatures: GeoJsonFeature[] = useMemo(() => {
    return filteredStations.map((st) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [st.lon, st.lat] },
      properties: {
        property_id: st.id,
        name: st.name,
        building_type: "reference_demonstration",
        city: st.country,
        country: st.region,
        overall_score: null,
        overall_tier: st.hazardFocus === "flood" || st.hazardFocus === "heat" ? "elevated" : "moderate",
        flood_tier: st.hazardFocus === "flood" ? "elevated" : "moderate",
        heat_tier: st.hazardFocus === "heat" ? "elevated" : "moderate",
        storm_tier: st.hazardFocus === "storm" ? "elevated" : "low",
        drought_tier: st.hazardFocus === "drought" ? "elevated" : "low",
        confidence_level: "illustrative",
      },
    }));
  }, [filteredStations]);

  return (
    <section className="border-b border-[#DFE7E0] bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
              Global Intelligence Explorer
            </p>
            <h2 className="mt-2.5 font-display text-[1.75rem] font-bold leading-[1.15] tracking-[-0.025em] text-[#0B302A] sm:text-[2.25rem]">
              Inspect how open climate datasets map to physical locations
            </h2>
            <p className="mt-3 text-[15px] leading-7 text-[#64736B]">
              Filter by hazard focus, data category, or region. Public reference stations below illustrate coverage, resolution, and provider attribution without exposing private customer properties.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setProviderDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DFE7E0] bg-[#F2F6F1] px-4 py-2.5 text-xs font-semibold text-[#0B302A] hover:border-[#245D4D]"
          >
            <Database className="h-4 w-4 text-[#245D4D]" /> Open Data Source Directory ({DATA_PROVIDERS.length})
          </button>
        </div>

        {/* Filter Bar */}
        <div className="mt-8 grid gap-3 rounded-xl border border-[#DFE7E0] bg-[#F2F6F1] p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="explorer-search" className="block text-[11px] font-semibold uppercase tracking-wider text-[#64736B]">
              Location / Region Search
            </label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64736B]" />
              <input
                id="explorer-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Dhaka, Europe, Houston..."
                className="w-full rounded-lg border border-[#DFE7E0] bg-white py-2 pl-9 pr-3 text-xs text-[#16231E]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="explorer-hazard" className="block text-[11px] font-semibold uppercase tracking-wider text-[#64736B]">
              Hazard Layer
            </label>
            <select
              id="explorer-hazard"
              value={hazardFilter}
              onChange={(e) => setHazardFilter(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs text-[#16231E]"
            >
              {HAZARDS.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="explorer-datatype" className="block text-[11px] font-semibold uppercase tracking-wider text-[#64736B]">
              Data Type Distinction
            </label>
            <select
              id="explorer-datatype"
              value={dataTypeFilter}
              onChange={(e) => setDataTypeFilter(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs text-[#16231E]"
            >
              <option value="all">All Data Categories</option>
              <option value="Forecast">Forecast Information</option>
              <option value="Current observations">Current Observations</option>
              <option value="Historical">Historical Information</option>
              <option value="Modelled estimates">Modelled Estimates</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setShowInteractiveMap((prev) => !prev)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B302A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#245D4D]"
            >
              <Compass className="h-4 w-4" />
              {showInteractiveMap ? "Show Station Matrix View" : "Launch MapLibre Map Canvas"}
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="min-w-0">
            {showInteractiveMap ? (
              <LazyRiskMapCanvas
                features={mapFeatures}
                heightClass="h-[380px]"
                initialCenter={[selectedStation.lon, selectedStation.lat]}
                initialZoom={2.1}
                onPropertyClick={(id) => {
                  const found = REFERENCE_STATIONS.find((s) => s.id === id);
                  if (found) setSelectedStation(found);
                }}
              />
            ) : (
              <div className="overflow-hidden rounded-xl border border-[#DFE7E0] bg-[#0B302A] p-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#BBD8C4]">
                    <Layers className="h-4 w-4 shrink-0" />
                    <span>Public Reference Regions (Illustrative Coverage Matrix)</span>
                  </div>
                  <span className="font-mono text-[11px] text-white/70 tabular-nums">
                    Showing {filteredStations.length} of {REFERENCE_STATIONS.length} reference stations
                  </span>
                </div>

                {filteredStations.length === 0 ? (
                  <div className="py-16 text-center text-sm text-white/75">
                    No reference locations match your active filters. Reset filters to view all regions.
                  </div>
                ) : (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {filteredStations.map((st) => {
                      const active = selectedStation.id === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setSelectedStation(st)}
                          className={`min-w-0 rounded-lg border p-4 text-left transition ${
                            active
                              ? "border-[#BBD8C4] bg-[#245D4D]"
                              : "border-white/15 bg-white/5 hover:border-white/35"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="min-w-0 break-words text-sm font-semibold text-white">{st.name}</span>
                            <span className="shrink-0 rounded border border-white/25 px-1.5 py-0.5 text-[10px] font-medium uppercase text-[#BBD8C4]">
                              {st.hazardFocus}
                            </span>
                          </div>
                          <div className="mt-1.5 font-mono text-[11px] text-white/70 tabular-nums">
                            {st.country} · {st.lat.toFixed(2)}, {st.lon.toFixed(2)}
                          </div>
                          <div className="mt-2 text-xs text-white/80">
                            Category: <strong>{st.dataType}</strong>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-[11px] text-white/75">
                  <span>Click any reference card or launch the live OpenStreetMap MapLibre canvas to pan and zoom.</span>
                  <button
                    type="button"
                    onClick={() => setShowInteractiveMap(true)}
                    className="font-semibold text-[#BBD8C4] underline underline-offset-2 hover:text-white"
                  >
                    Open MapLibre view
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Location Detail Drawer Panel */}
          <aside className="min-w-0 rounded-xl border border-[#DFE7E0] bg-[#F2F6F1] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#245D4D]">
                  <MapPin className="h-3.5 w-3.5" /> Selected Reference Station
                </span>
                <button
                  type="button"
                  onClick={() => void syncStationTelemetry(selectedStation)}
                  className="inline-flex items-center gap-1 rounded border border-[#DFE7E0] bg-white px-2 py-0.5 text-[10px] font-medium text-[#0B302A] hover:border-[#245D4D]"
                >
                  <RefreshCw className={`h-2.5 w-2.5 ${loadingTelemetry ? "animate-spin" : ""}`} />
                  <span>{liveTelemetry?.weather_status === "available" ? "Live Sync" : "Refresh"}</span>
                </button>
              </div>

              <h3 className="mt-3 font-display text-lg font-bold text-[#0B302A]">
                {selectedStation.name}
              </h3>
              <p className="mt-1 font-mono text-xs text-[#64736B] tabular-nums">
                {selectedStation.country} ({selectedStation.region}) · {selectedStation.lat.toFixed(4)}, {selectedStation.lon.toFixed(4)}
              </p>

              {/* Live Telemetry Snapshot */}
              <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg border border-[#DFE7E0] bg-white p-3 text-xs">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-[#64736B]">7d Rain Total</span>
                  <span className="mt-0.5 block font-mono font-bold text-[#0B302A] tabular-nums">
                    {loadingTelemetry
                      ? "Loading..."
                      : liveTelemetry?.metrics.precip_7d_mm !== null && liveTelemetry?.metrics.precip_7d_mm !== undefined
                        ? `${liveTelemetry.metrics.precip_7d_mm} mm`
                        : "Unavailable"}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-[#64736B]">River Discharge</span>
                  <span className="mt-0.5 block font-mono font-bold text-[#0B302A] tabular-nums">
                    {loadingTelemetry
                      ? "Loading..."
                      : liveTelemetry?.metrics.river_discharge_m3s !== null && liveTelemetry?.metrics.river_discharge_m3s !== undefined
                        ? `${liveTelemetry.metrics.river_discharge_m3s} m³/s`
                        : "Unavailable"}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-[#64736B]">Peak Temp</span>
                  <span className="mt-0.5 block font-mono font-bold text-[#0B302A] tabular-nums">
                    {loadingTelemetry
                      ? "Loading..."
                      : liveTelemetry?.metrics.peak_temp_c !== null && liveTelemetry?.metrics.peak_temp_c !== undefined
                        ? `${liveTelemetry.metrics.peak_temp_c} °C`
                        : "Unavailable"}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-[#64736B]">Peak Wind Gust</span>
                  <span className="mt-0.5 block font-mono font-bold text-[#0B302A] tabular-nums">
                    {loadingTelemetry
                      ? "Loading..."
                      : liveTelemetry?.metrics.peak_wind_gust_kmh !== null && liveTelemetry?.metrics.peak_wind_gust_kmh !== undefined
                        ? `${liveTelemetry.metrics.peak_wind_gust_kmh} km/h`
                        : "Unavailable"}
                  </span>
                </div>
              </div>

              <dl className="mt-4 space-y-3 border-t border-[#DFE7E0] pt-4 text-xs">
                <div>
                  <dt className="font-semibold text-[#16231E]">Primary Data Providers</dt>
                  <dd className="mt-0.5 text-[#64736B]">{selectedStation.provider}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#16231E]">Spatial Resolution</dt>
                  <dd className="mt-0.5 text-[#64736B]">{selectedStation.resolution}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#16231E]">Coverage &amp; Limitations</dt>
                  <dd className="mt-0.5 text-[#64736B]">{selectedStation.coverageNote}</dd>
                </div>
              </dl>

              <div className="mt-4 rounded-lg border border-[#DFE7E0] bg-white p-3 text-xs leading-5 text-[#16231E]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#245D4D]">
                  <Info className="h-3.5 w-3.5" /> Methodology Note
                </span>
                <p className="mt-1 text-[#64736B]">{selectedStation.sampleContext}</p>
                {liveTelemetry?.fetched_at ? (
                  <p className="mt-2 font-mono text-[10px] text-[#64736B] tabular-nums">
                    Synced: {new Date(liveTelemetry.fetched_at).toLocaleString()}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#DFE7E0] pt-4">
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B302A] hover:underline"
              >
                Open-Meteo <ExternalLink className="h-3 w-3" />
              </a>
              <Link
                href="/register"
                className="ml-auto text-xs font-semibold text-[#245D4D] hover:underline"
              >
                Assess your own site &rarr;
              </Link>
            </div>
          </aside>
        </div>

        {liveTelemetry?.daily_series && liveTelemetry.daily_series.length > 0 ? (
          <div className="mt-6">
            <ResilienceEChart
              title={`7-Day Live Telemetry Forecast — ${selectedStation.name}`}
              subtitle="Live Open-Meteo 7-day precipitation, peak temperature, and 10m wind-gust forecast (UTC)"
              xLabels={liveTelemetry.daily_series.map((d) => d.date.slice(5))}
              yAxisLeftLabel="Rain (mm)"
              yAxisRightLabel="Temp (°C) / Wind (km/h)"
              heightClass="h-[260px]"
              series={[
                {
                  name: "Precipitation (mm)",
                  type: "bar",
                  color: "#3679A8",
                  data: liveTelemetry.daily_series.map((d) => Number((d.precip_mm ?? 0).toFixed(1))),
                  yAxisIndex: 0,
                },
                {
                  name: "Peak Temp (°C)",
                  type: "line",
                  color: "#DDA94F",
                  data: liveTelemetry.daily_series.map((d) => Number((d.temp_max_c ?? 0).toFixed(1))),
                  yAxisIndex: 1,
                },
                {
                  name: "Wind Gust (km/h)",
                  type: "line",
                  color: "#245D4D",
                  data: liveTelemetry.daily_series.map((d) => Number((d.wind_gust_kmh ?? 0).toFixed(1))),
                  yAxisIndex: 1,
                },
              ]}
            />
          </div>
        ) : null}

        {/* Data Source Drawer Modal */}
        {providerDrawerOpen ? (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label="Data sources drawer">
            <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#DFE7E0] pb-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B302A]">Documented Data Providers</h3>
                  <p className="text-xs text-[#64736B]">Licenses, update cycles, and scientific boundaries</p>
                </div>
                <button
                  type="button"
                  onClick={() => setProviderDrawerOpen(false)}
                  aria-label="Close data source drawer"
                  className="rounded-md border border-[#DFE7E0] p-1.5 text-[#16231E]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-4">
                {DATA_PROVIDERS.map((provider) => (
                  <div key={provider.id} className="rounded-lg border border-[#DFE7E0] p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[#0B302A]">{provider.name}</h4>
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          provider.status === "Available"
                            ? "border-[#BBD8C4] bg-[#EEF6F1] text-[#27764F]"
                            : "border-[#DFE7E0] bg-[#F2F6F1] text-[#64736B]"
                        }`}
                      >
                        {provider.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-[#64736B]">{provider.description}</p>
                    <div className="mt-3 space-y-1 text-[11px] text-[#16231E]">
                      <div><strong>Category:</strong> {provider.category}</div>
                      <div><strong>Resolution:</strong> {provider.resolution}</div>
                      <div><strong>License:</strong> {provider.license}</div>
                      <div className="text-[#64736B]"><strong>Limitation:</strong> {provider.limitations}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
