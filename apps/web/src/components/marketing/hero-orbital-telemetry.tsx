"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Droplets,
  ExternalLink,
  Flame,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Wind,
} from "lucide-react";

interface LiveTelemetryPayload {
  label: string;
  latitude: number;
  longitude: number;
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
}

const REFERENCE_PINS = [
  { label: "Dhaka Basin", lat: 23.8103, lon: 90.4125 },
  { label: "Rotterdam Port", lat: 51.9244, lon: 4.4777 },
  { label: "Houston Belt", lat: 29.7604, lon: -95.3698 },
  { label: "Nairobi Corridor", lat: -1.2921, lon: 36.8219 },
] as const;

type HazardId = "flood" | "heat" | "storm" | "drought";

export function HeroOrbitalTelemetry() {
  const [selectedId, setSelectedId] = useState<HazardId>("flood");
  const [pinIndex, setPinIndex] = useState(0);
  const [live, setLive] = useState<LiveTelemetryPayload | null>(null);
  const [loadingLive, setLoadingLive] = useState(true);

  const activePin = REFERENCE_PINS[pinIndex];

  async function pullTelemetry(pin = activePin) {
    setLoadingLive(true);
    try {
      const res = await fetch(
        `/api/v1/telemetry/live?lat=${pin.lat}&lon=${pin.lon}&label=${encodeURIComponent(pin.label)}`
      );
      if (res.ok) {
        const data = (await res.json()) as LiveTelemetryPayload;
        setLive(data);
      }
    } catch {
      // Preserve clean fallback state if offline
    } finally {
      setLoadingLive(false);
    }
  }

  useEffect(() => {
    void pullTelemetry(activePin);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinIndex]);

  const floodVal =
    live?.metrics.river_discharge_m3s !== null && live?.metrics.river_discharge_m3s !== undefined
      ? `${live.metrics.river_discharge_m3s} m³/s · ${live.metrics.precip_7d_mm ?? 0} mm`
      : live?.metrics.precip_7d_mm !== null && live?.metrics.precip_7d_mm !== undefined
        ? `${live.metrics.precip_7d_mm} mm (7d)`
        : "Unavailable";

  const heatVal =
    live?.metrics.peak_temp_c !== null && live?.metrics.peak_temp_c !== undefined
      ? `${live.metrics.peak_temp_c} °C Peak`
      : "Unavailable";

  const stormVal =
    live?.metrics.peak_wind_gust_kmh !== null && live?.metrics.peak_wind_gust_kmh !== undefined
      ? `${live.metrics.peak_wind_gust_kmh} km/h Gusts`
      : "Unavailable";

  const droughtVal =
    live?.metrics.dry_days_7d !== null && live?.metrics.dry_days_7d !== undefined
      ? `${live.metrics.dry_days_7d}/7 Dry Days`
      : "Unavailable";

  function computeTier(id: HazardId): string {
    if (!live) return "Syncing";
    if (id === "flood") {
      const rain = live.metrics.precip_7d_mm ?? 0;
      const q = live.metrics.river_discharge_m3s ?? 0;
      if (rain > 80 || q > 500) return "High";
      if (rain > 35 || q > 200) return "Elevated";
      if (rain > 10 || q > 40) return "Moderate";
      return "Low";
    }
    if (id === "heat") {
      const t = live.metrics.peak_temp_c ?? 0;
      if (t >= 38) return "High";
      if (t >= 33) return "Elevated";
      if (t >= 26) return "Moderate";
      return "Low";
    }
    if (id === "storm") {
      const g = live.metrics.peak_wind_gust_kmh ?? 0;
      if (g >= 75) return "High";
      if (g >= 55) return "Elevated";
      if (g >= 35) return "Moderate";
      return "Low";
    }
    const d = live.metrics.dry_days_7d ?? 0;
    if (d >= 7) return "Elevated";
    if (d >= 5) return "Moderate";
    return "Low";
  }

  const hazardNodes = [
    {
      id: "flood" as const,
      label: "Flood & Hydrology",
      provider: "GloFAS + Open-Meteo",
      providerUrl: "https://www.globalfloods.eu/",
      metric: loadingLive ? "Loading..." : floodVal,
      tier: computeTier("flood"),
      href: "/platform/risk-map",
      icon: Droplets,
      summary:
        "Combines live 7-day precipitation and GloFAS river discharge telemetry with facility elevation and drainage profile.",
    },
    {
      id: "heat" as const,
      label: "Extreme Heat Stress",
      provider: "Open-Meteo Forecast",
      providerUrl: "https://open-meteo.com/",
      metric: loadingLive ? "Loading..." : heatVal,
      tier: computeTier("heat"),
      href: "/platform/intelligence",
      icon: Flame,
      summary:
        "Evaluates forecast peak daily temperatures alongside roof insulation and cold-chain cooling asset criticality.",
    },
    {
      id: "storm" as const,
      label: "Storm & Wind Gusts",
      provider: "Open-Meteo Wind",
      providerUrl: "https://open-meteo.com/",
      metric: loadingLive ? "Loading..." : stormVal,
      tier: computeTier("storm"),
      href: "/platform/assessments",
      icon: Wind,
      summary:
        "Tracks surface wind gust peaks paired with structural roof profile and standby power backup readiness.",
    },
    {
      id: "drought" as const,
      label: "Drought & Dry Days",
      provider: "Open-Meteo Moisture",
      providerUrl: "https://open-meteo.com/",
      metric: loadingLive ? "Loading..." : droughtVal,
      tier: computeTier("drought"),
      href: "/data-and-methodology",
      icon: Activity,
      summary:
        "Measures consecutive dry-day persistence (<1 mm/day) to guide water storage and cooling resilience planning.",
    },
  ];

  const active = hazardNodes.find((n) => n.id === selectedId) || hazardNodes[0];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#18483E] bg-[#0B302A] p-5 text-white shadow-[0_32px_80px_-28px_rgba(11,48,42,0.58)] kivora-grid-surface sm:p-6">
      {/* Top status bar with live station switcher */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#F2F6F1]">
          <MapPin className="h-4 w-4 text-[#BBD8C4]" />
          <span>Kivora Global Telemetry Engine</span>
        </div>
        <button
          type="button"
          onClick={() => void pullTelemetry(activePin)}
          aria-label="Refresh live environmental telemetry"
          className="inline-flex items-center gap-1.5 rounded border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#BBD8C4] transition hover:border-[#BBD8C4] hover:bg-white/20 hover:text-white"
        >
          {live?.weather_status === "available" ? (
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
          ) : (
            <RefreshCw className={`h-2.5 w-2.5 ${loadingLive ? "animate-spin" : ""}`} />
          )}
          <span>{live?.weather_status === "available" ? "Live Feed · Sync" : "Refresh Feed"}</span>
        </button>
      </div>

      {/* Reference location quick selector */}
      <div className="relative z-10 mt-3 flex flex-wrap items-center gap-1.5">
        {REFERENCE_PINS.map((pin, idx) => (
          <button
            key={pin.label}
            type="button"
            onClick={() => setPinIndex(idx)}
            className={`rounded border px-2.5 py-1 text-[11px] font-medium transition-all duration-150 ${
              idx === pinIndex
                ? "border-[#BBD8C4] bg-[#245D4D] text-white shadow-sm"
                : "border-white/15 bg-white/5 text-white/75 hover:border-white/35 hover:text-white"
            }`}
          >
            {pin.label}
          </button>
        ))}
      </div>

      {/* Central Rotating Orbital Globe + Interactive Layer Grid */}
      <div className="relative my-4 flex flex-col items-center gap-5 lg:flex-row lg:items-center">
        {/* Explicit w-56 h-56 (224x224) container guarantees full circular ring geometry */}
        <div
          className="relative flex h-56 w-56 shrink-0 items-center justify-center"
          style={{ width: 224, height: 224 }}
        >
          {/* Ambient radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(187,216,196,0.22) 0%, rgba(36,93,77,0.12) 48%, rgba(11,48,42,0) 74%)",
            }}
          />

          {/* Outer Azimuth Degree Orbit Ring (Clockwise 14s) */}
          <svg
            viewBox="0 0 224 224"
            aria-hidden="true"
            className="animate-kivora-orbit-cw pointer-events-none absolute inset-0 h-56 w-56"
            style={{ width: 224, height: 224 }}
          >
            <circle
              cx="112"
              cy="112"
              r="104"
              fill="none"
              stroke="rgba(187,216,196,0.42)"
              strokeWidth="1.25"
              strokeDasharray="4 6"
            />
            <circle cx="112" cy="8" r="4.5" fill="#BBD8C4" />
            <circle cx="216" cy="112" r="4" fill="#DDA94F" />
            <circle cx="112" cy="216" r="3.5" fill="#3679A8" />
            <circle cx="8" cy="112" r="3" fill="#BBD8C4" opacity="0.7" />
          </svg>

          {/* Counter-Rotating Precision Gimbal Ring (CCW 9s) */}
          <svg
            viewBox="0 0 224 224"
            aria-hidden="true"
            className="animate-kivora-orbit-ccw pointer-events-none absolute inset-0 h-56 w-56"
            style={{ width: 224, height: 224 }}
          >
            <circle
              cx="112"
              cy="112"
              r="82"
              fill="none"
              stroke="rgba(187,216,196,0.58)"
              strokeWidth="1.5"
              strokeDasharray="24 12 6 12"
            />
            <circle cx="30" cy="112" r="3.5" fill="#BBD8C4" />
            <circle cx="194" cy="112" r="3.5" fill="#DDA94F" />
          </svg>

          {/* Rotating Conic Radar Scan Sweep (4.5s) */}
          <div
            aria-hidden="true"
            className="animate-kivora-radar-sweep pointer-events-none absolute inset-0 m-auto h-40 w-40 rounded-full opacity-75"
            style={{
              width: 164,
              height: 164,
              background:
                "conic-gradient(from 0deg, rgba(187,216,196,0.48) 0deg, rgba(187,216,196,0.12) 40deg, rgba(187,216,196,0) 92deg, rgba(187,216,196,0) 360deg)",
            }}
          />

          {/* Centered Rotating Globe Wireframe Core */}
          <div
            className="animate-kivora-float relative z-10 flex h-32 w-32 items-center justify-center rounded-full border border-[#BBD8C4]/70 bg-[#103A33]/95 shadow-[inset_0_0_24px_rgba(187,216,196,0.18)]"
            style={{ width: 128, height: 128 }}
          >
            <svg
              viewBox="0 0 128 128"
              aria-hidden="true"
              className="animate-kivora-orbit-cw pointer-events-none absolute inset-0 h-32 w-32 opacity-80"
              style={{ animationDuration: "24s" }}
            >
              <ellipse cx="64" cy="64" rx="24" ry="56" fill="none" stroke="rgba(187,216,196,0.45)" strokeWidth="1" />
              <ellipse cx="64" cy="64" rx="46" ry="56" fill="none" stroke="rgba(187,216,196,0.28)" strokeWidth="1" />
              <line x1="8" y1="64" x2="120" y2="64" stroke="rgba(187,216,196,0.4)" strokeWidth="1" />
              <line x1="16" y1="40" x2="112" y2="40" stroke="rgba(187,216,196,0.28)" strokeWidth="1" />
              <line x1="16" y1="88" x2="112" y2="88" stroke="rgba(187,216,196,0.28)" strokeWidth="1" />
              <line x1="64" y1="8" x2="64" y2="120" stroke="rgba(187,216,196,0.4)" strokeWidth="1" />
            </svg>

            {/* Stationary Centered Readout Badge */}
            <div className="relative z-20 flex flex-col items-center justify-center rounded-lg border border-white/15 bg-[#0B302A]/85 px-3 py-1.5 text-center backdrop-blur-sm">
              <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-[#BBD8C4]">
                {active.id}
              </span>
              <span className="mt-0.5 font-mono text-base font-bold leading-none text-white tabular-nums">
                {active.tier}
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Hazard Layer Selector */}
        <div className="relative z-10 w-full flex-1 space-y-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold uppercase tracking-[0.14em] text-[#BBD8C4]">
              Environmental Layers
            </span>
            <span className="font-mono text-[10px] text-white/70 tabular-nums">
              {activePin.lat.toFixed(2)}, {activePin.lon.toFixed(2)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {hazardNodes.map((node) => {
              const Icon = node.icon;
              const isSelected = node.id === active.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  className={`rounded-lg border p-2.5 text-left transition-all duration-200 ${
                    isSelected
                      ? "border-[#BBD8C4] bg-white/15 shadow-sm"
                      : "border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <Icon className="h-3.5 w-3.5 text-[#BBD8C4]" />
                    <span className="font-mono text-[10px] text-[#BBD8C4] tabular-nums">
                      {node.tier}
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs font-semibold text-white">{node.label}</div>
                </button>
              );
            })}
          </div>

          <div
            key={`${active.id}-${pinIndex}`}
            className="animate-kivora-fade-up rounded-lg border border-white/15 bg-[#103A33]/95 p-3.5 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <a
                href={active.providerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#BBD8C4] hover:text-white"
              >
                <span>{active.provider}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <span className="font-mono font-bold text-white tabular-nums">{active.metric}</span>
            </div>
            <p className="text-[11px] leading-4 text-white/80">{active.summary}</p>
            <div className="flex items-center justify-between pt-0.5">
              <Link
                href={active.href}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#BBD8C4] hover:text-white"
              >
                Open {active.label} page <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              {live?.fetched_at ? (
                <span className="font-mono text-[10px] text-white/55 tabular-nums">
                  {new Date(live.fetched_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  UTC
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Data Provenance Bar */}
      <div className="relative z-10 grid grid-cols-3 gap-2 border-t border-white/10 pt-3.5 text-[11px]">
        <Link
          href="/data-and-methodology/data-sources"
          className="rounded border border-white/10 bg-white/5 px-2.5 py-2 transition hover:border-[#BBD8C4]/50 hover:bg-white/10"
        >
          <span className="block text-white/60">Data Links</span>
          <span className="font-semibold text-white">Open-Meteo · GloFAS</span>
        </Link>
        <Link
          href="/platform/inspections"
          className="rounded border border-white/10 bg-white/5 px-2.5 py-2 transition hover:border-[#BBD8C4]/50 hover:bg-white/10"
        >
          <span className="block text-white/60">Exports</span>
          <span className="font-semibold text-white">PDF · CSV · GeoJSON</span>
        </Link>
        <Link
          href="/security"
          className="rounded border border-white/10 bg-white/5 px-2.5 py-2 transition hover:border-[#BBD8C4]/50 hover:bg-white/10"
        >
          <span className="flex items-center gap-1 text-white/60">
            <ShieldCheck className="h-3 w-3 text-[#BBD8C4]" /> Workspace
          </span>
          <span className="font-semibold text-white">Tenant Isolated</span>
        </Link>
      </div>
    </div>
  );
}
