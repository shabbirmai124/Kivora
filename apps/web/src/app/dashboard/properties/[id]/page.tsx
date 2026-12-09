"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Play,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { AdvisorDrawer } from "@/components/AdvisorDrawer";
import { ForecastChart } from "@/components/ForecastChart";
import { ProvenancePanel } from "@/components/ProvenancePanel";
import { RiskBadge } from "@/components/RiskBadge";
import { apiFetch, downloadAuthorizedFile } from "@/lib/api";
import type { ActionOut, PropertyOut, RiskAssessmentOut } from "@/lib/types";

export default function PropertyDetailPage() {
  const params = useParams<{ id: string }>();
  const propertyId = params.id;

  const [property, setProperty] = useState<PropertyOut | null>(null);
  const [assessments, setAssessments] = useState<RiskAssessmentOut[]>([]);
  const [actions, setActions] = useState<ActionOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<"critical" | "high" | "medium" | "low">("medium");
  const [evidenceDraft, setEvidenceDraft] = useState<Record<string, string>>({});

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [propData, assessData, actionData] = await Promise.all([
        apiFetch<PropertyOut>(`/properties/${propertyId}`),
        apiFetch<RiskAssessmentOut[]>(`/properties/${propertyId}/assessments`),
        apiFetch<ActionOut[]>(`/actions?property_id=${propertyId}`),
      ]);
      setProperty(propData);
      setAssessments(assessData);
      setActions(actionData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load property details.");
    } finally {
      setLoading(false);
    }
  }, [propertyId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleRunAssessment() {
    setRunning(true);
    setError(null);
    try {
      await apiFetch<RiskAssessmentOut>(`/properties/${propertyId}/assessments`, {
        method: "POST",
      });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run assessment.");
    } finally {
      setRunning(false);
    }
  }

  async function handleAddAction(e: React.FormEvent) {
    e.preventDefault();
    if (newTitle.trim().length < 3) return;
    try {
      await apiFetch<ActionOut>("/actions", {
        method: "POST",
        body: JSON.stringify({
          property_id: propertyId,
          title: newTitle.trim(),
          priority: newPriority,
        }),
      });
      setNewTitle("");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add action.");
    }
  }

  async function handleStatusUpdate(actionId: string, status: string) {
    try {
      await apiFetch<ActionOut>(`/actions/${actionId}`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          evidence_notes: evidenceDraft[actionId],
        }),
      });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update action.");
    }
  }

  if (loading && !property) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading property intelligence...</div>;
  }

  if (!property) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error || "Property not found."}
      </div>
    );
  }

  const latest = assessments[0] || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/dashboard/properties"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-emerald-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Properties
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">{property.name}</h1>
            {latest ? (
              <RiskBadge tier={latest.overall_tier} score={latest.overall_score} />
            ) : (
              <RiskBadge tier="unassessed" />
            )}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {[property.city, property.country].filter(Boolean).join(", ") || "Registered Site"} &middot;{" "}
            <span className="font-mono">
              {property.latitude.toFixed(4)}, {property.longitude.toFixed(4)}
            </span>{" "}
            &middot; {property.building_type.replace("_", " ")} &middot; Elevation{" "}
            {property.ground_floor_elevation_m}m
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRunAssessment}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            {running ? "Fetching Live Telemetry..." : "Run Live Assessment"}
          </button>
          <button
            type="button"
            onClick={() =>
              downloadAuthorizedFile(
                `/properties/${propertyId}/reports/pdf`,
                `kivora-report-${property.name.toLowerCase().replace(/\s+/g, "-")}.pdf`
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <Download className="h-4 w-4" /> PDF Report
          </button>
          <button
            type="button"
            onClick={() =>
              downloadAuthorizedFile(
                `/properties/${propertyId}/reports/csv`,
                `kivora-data-${property.name.toLowerCase().replace(/\s+/g, "-")}.csv`
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <FileSpreadsheet className="h-4 w-4" /> CSV
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>
      ) : null}

      {latest ? (
        <>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                Assessment Summary
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-medium text-slate-700">
                Confidence: <strong className="uppercase">{latest.confidence_level}</strong> &middot;{" "}
                {new Date(latest.assessed_at).toLocaleString()}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-700">{latest.summary}</p>
            {latest.nearby_context?.status === "ok" ? (
              <p className="mt-2 text-xs text-slate-500">
                OpenStreetMap context: {latest.nearby_context.emergency_facilities_2km ?? 0} emergency/health
                facilities within 2 km &middot; {latest.nearby_context.waterways_1500m ?? 0} mapped waterways within
                1.5 km.
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Flood Exposure", score: latest.flood_score, tier: latest.flood_tier },
              { label: "Extreme Heat", score: latest.heat_score, tier: latest.heat_tier },
              { label: "Storm & Wind", score: latest.storm_score, tier: latest.storm_tier },
              { label: "Drought & Water Stress", score: latest.drought_score, tier: latest.drought_tier },
            ].map((card) => (
              <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs font-medium text-slate-500">{card.label}</div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-slate-900">{card.score.toFixed(1)}</span>
                  <RiskBadge tier={card.tier} />
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-600"
                    style={{ width: `${Math.min(100, card.score)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <ForecastChart series={latest.forecast_series} />
        </>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-slate-800">No environmental assessment run yet.</p>
          <p className="mt-1 text-xs text-slate-500">
            Click &ldquo;Run Live Assessment&rdquo; to ingest real Open-Meteo, GloFAS flood, ERA5 baseline, and
            OpenStreetMap context for this property.
          </p>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Property Action Plan</h2>
            <p className="text-xs text-slate-500">
              Complete mitigation tasks and attach verification notes to document resilience improvements.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddAction} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add custom resilience task..."
            className="flex-1 min-w-[220px] rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as "critical" | "high" | "medium" | "low")}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" /> Add Task
          </button>
        </form>

        <div className="space-y-3">
          {actions.map((act) => (
            <div key={act.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900">{act.title}</span>
                    <RiskBadge tier={act.priority} />
                    <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium capitalize text-slate-600 border border-slate-200">
                      {act.hazard_category}
                    </span>
                  </div>
                  {act.description ? <p className="mt-1 text-xs text-slate-600">{act.description}</p> : null}
                  <div className="mt-1 text-[11px] text-slate-500">
                    Est. cost: {act.currency_code} {act.estimated_cost_min.toFixed(0)}&ndash;
                    {act.estimated_cost_max.toFixed(0)} &middot; Source: {act.source_reference || "Internal"}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={act.status}
                    onChange={(e) => handleStatusUpdate(act.id, e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="deferred">Deferred</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  type="text"
                  value={evidenceDraft[act.id] ?? act.evidence_notes}
                  onChange={(e) => setEvidenceDraft((prev) => ({ ...prev, [act.id]: e.target.value }))}
                  placeholder="Document completion evidence or inspection note..."
                  className="flex-1 min-w-[200px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleStatusUpdate(act.id, act.status)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" /> Save Note
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <AdvisorDrawer propertyId={propertyId} />

      {latest ? (
        <ProvenancePanel
          observations={latest.observations}
          uncertaintyNotes={latest.uncertainty_notes}
        />
      ) : null}
    </div>
  );
}
