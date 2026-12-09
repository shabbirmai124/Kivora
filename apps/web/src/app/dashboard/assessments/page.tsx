"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, Play, ShieldCheck } from "lucide-react";
import { RiskBadge } from "@/components/RiskBadge";
import { ResilienceEChart } from "@/components/charts/resilience-echarts";
import { apiFetch } from "@/lib/api";
import type { PropertyOut, RiskAssessmentOut } from "@/lib/types";

export default function AssessmentsWorkspacePage() {
  const [properties, setProperties] = useState<PropertyOut[]>([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState("");
  const [history, setHistory] = useState<RiskAssessmentOut[]>([]);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProperties = useCallback(async () => {
    try {
      const props = await apiFetch<PropertyOut[]>("/properties");
      setProperties(props);
      if (props.length > 0) {
        setSelectedPropertyId((prev) => prev || props[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load properties.");
    }
  }, []);

  const loadAssessments = useCallback(async (propId: string) => {
    if (!propId) return;
    try {
      const rows = await apiFetch<RiskAssessmentOut[]>(`/properties/${propId}/assessments`);
      setHistory(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load assessment history.");
    }
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  useEffect(() => {
    if (selectedPropertyId) {
      loadAssessments(selectedPropertyId);
    }
  }, [selectedPropertyId, loadAssessments]);

  async function handleRunAssessment() {
    if (!selectedPropertyId) return;
    setRunning(true);
    setError(null);
    try {
      await apiFetch(`/properties/${selectedPropertyId}/assessments`, { method: "POST" });
      await Promise.all([loadProperties(), loadAssessments(selectedPropertyId)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assessment execution failed.");
    } finally {
      setRunning(false);
    }
  }

  const activeProp = properties.find((p) => p.id === selectedPropertyId) || null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B302A]">Assessment Console</h1>
        <p className="text-sm text-[#64736B]">
          Execute multi-step environmental assessments, inspect methodology confidence, and review versioned history per property.
        </p>
      </div>

      {error ? (
        <div role="alert" className="rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] p-3 text-xs font-medium text-[#9E2A2B]">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[0.42fr_0.58fr]">
        <div className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0B302A]">
            <Activity className="h-4 w-4 text-[#245D4D]" /> Run New Site Assessment
          </div>

          <div>
            <label htmlFor="assess-prop" className="block text-xs font-semibold text-[#16231E]">
              Step 1: Select Registered Property
            </label>
            <select
              id="assess-prop"
              value={selectedPropertyId}
              onChange={(e) => setSelectedPropertyId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs"
            >
              {properties.length === 0 ? <option value="">No properties registered</option> : null}
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.city || "Site"})
                </option>
              ))}
            </select>
          </div>

          {activeProp ? (
            <div className="rounded-lg border border-[#DFE7E0] bg-[#F2F6F1]/70 p-4 text-xs space-y-1.5">
              <div className="font-semibold text-[#0B302A]">Step 2: Verified Building Vulnerability Inputs</div>
              <div className="text-[#64736B]">
                Elevation: <strong className="text-[#16231E]">{activeProp.ground_floor_elevation_m}m</strong> · Basement:{" "}
                <strong className="text-[#16231E]">{activeProp.has_basement ? "Yes" : "No"}</strong>
              </div>
              <div className="text-[#64736B]">
                Drainage: <strong className="capitalize text-[#16231E]">{activeProp.drainage_condition}</strong> · Backup power:{" "}
                <strong className="text-[#16231E]">{activeProp.backup_power ? "Yes" : "No"}</strong>
              </div>
            </div>
          ) : null}

          <div className="rounded-lg border border-[#DFE7E0] bg-[#F2F6F1]/70 p-4 text-xs">
            <div className="font-semibold text-[#0B302A]">Step 3: Live Data Ingestion</div>
            <p className="mt-1 text-[#64736B]">
              Queries Open-Meteo Forecast, GloFAS River Discharge, ERA5 Baseline, and OpenStreetMap Overpass. Generates structured Findings and Actions automatically.
            </p>
          </div>

          <button
            type="button"
            disabled={!selectedPropertyId || running}
            onClick={handleRunAssessment}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0B302A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#245D4D] disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            {running ? "Retrieving Live Observations..." : "Execute Assessment Run"}
          </button>
        </div>

        <div className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#0B302A]">
              Assessment Version History
            </h2>
            {activeProp ? (
              <Link
                href={`/dashboard/properties/${activeProp.id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#245D4D] hover:underline"
              >
                Full site dossier <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </div>

          {history.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#DFE7E0] bg-[#F2F6F1] p-8 text-center text-xs text-[#64736B]">
              No assessment snapshots recorded for this property yet.
            </div>
          ) : (
            <div className="space-y-4">
              <ResilienceEChart
                title="Multi-Hazard Pillar Comparison (Latest vs. Baseline)"
                subtitle="Visual breakdown of Flood, Extreme Heat, Storm & Drought scores (0–100)"
                xLabels={["Flood", "Extreme Heat", "Storm & Wind", "Drought", "Overall"]}
                yAxisLeftLabel="Score (0–100)"
                heightClass="h-[220px]"
                series={[
                  {
                    name: "Latest Assessment",
                    type: "bar",
                    color: "#245D4D",
                    data: [
                      Number(history[0].flood_score.toFixed(1)),
                      Number(history[0].heat_score.toFixed(1)),
                      Number(history[0].storm_score.toFixed(1)),
                      Number(history[0].drought_score.toFixed(1)),
                      Number(history[0].overall_score.toFixed(1)),
                    ],
                  },
                ]}
              />
              <div className="space-y-3">
              {history.map((item) => (
                <div key={item.id} className="rounded-lg border border-[#DFE7E0] p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-[#245D4D]" />
                      <span className="font-mono text-xs font-semibold text-[#0B302A]">
                        {new Date(item.assessed_at).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <RiskBadge tier={item.overall_tier} score={item.overall_score} />
                      <span className="font-mono text-[11px] uppercase text-[#64736B]">
                        {item.confidence_level} conf.
                      </span>
                    </div>
                  </div>
                  <p className="text-xs leading-5 text-[#16231E]">{item.summary}</p>
                  <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4 font-mono tabular-nums">
                    <div className="rounded border border-[#DFE7E0] px-2.5 py-1.5">
                      Flood: <strong>{item.flood_score.toFixed(1)}</strong>
                    </div>
                    <div className="rounded border border-[#DFE7E0] px-2.5 py-1.5">
                      Heat: <strong>{item.heat_score.toFixed(1)}</strong>
                    </div>
                    <div className="rounded border border-[#DFE7E0] px-2.5 py-1.5">
                      Storm: <strong>{item.storm_score.toFixed(1)}</strong>
                    </div>
                    <div className="rounded border border-[#DFE7E0] px-2.5 py-1.5">
                      Drought: <strong>{item.drought_score.toFixed(1)}</strong>
                    </div>
                  </div>
                </div>
              ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
