"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Pencil,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { AdvisorDrawer } from "@/components/AdvisorDrawer";
import { ForecastChart } from "@/components/ForecastChart";
import { ProvenancePanel } from "@/components/ProvenancePanel";
import { RiskBadge } from "@/components/RiskBadge";
import { ResilienceEChart } from "@/components/charts/resilience-echarts";
import { apiFetch, downloadAuthorizedFile } from "@/lib/api";
import type {
  ActionOut,
  AssetOut,
  FindingOut,
  InspectionOut,
  MaintenanceOut,
  PropertyOut,
  RiskAssessmentOut,
} from "@/lib/types";

type TabId = "overview" | "assets" | "findings" | "actions" | "maintenance" | "provenance";

export default function PropertyDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const propertyId = params.id;

  const [tab, setTab] = useState<TabId>("overview");
  const [property, setProperty] = useState<PropertyOut | null>(null);
  const [assessments, setAssessments] = useState<RiskAssessmentOut[]>([]);
  const [actions, setActions] = useState<ActionOut[]>([]);
  const [assets, setAssets] = useState<AssetOut[]>([]);
  const [findings, setFindings] = useState<FindingOut[]>([]);
  const [inspections, setInspections] = useState<InspectionOut[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceOut[]>([]);

  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editName, setEditName] = useState("");
  const [editElevation, setEditElevation] = useState("0");
  const [editDrainage, setEditDrainage] = useState("fair");
  const [editRoof, setEditRoof] = useState("concrete");
  const [editHasBasement, setEditHasBasement] = useState(false);
  const [editBackupPower, setEditBackupPower] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<"critical" | "high" | "medium" | "low">("medium");
  const [evidenceDraft, setEvidenceDraft] = useState<Record<string, string>>({});

  const [assetName, setAssetName] = useState("");
  const [assetCategory, setAssetCategory] = useState("hvac_cooling");
  const [assetCriticality, setAssetCriticality] = useState<"critical" | "high" | "medium" | "low">("high");

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [propData, assessData, actionData, assetData, findingData, inspData, maintData] =
        await Promise.all([
          apiFetch<PropertyOut>(`/properties/${propertyId}`),
          apiFetch<RiskAssessmentOut[]>(`/properties/${propertyId}/assessments`),
          apiFetch<ActionOut[]>(`/actions?property_id=${propertyId}`),
          apiFetch<AssetOut[]>(`/assets?property_id=${propertyId}`),
          apiFetch<FindingOut[]>(`/findings?property_id=${propertyId}`),
          apiFetch<InspectionOut[]>(`/inspections?property_id=${propertyId}`),
          apiFetch<MaintenanceOut[]>(`/maintenance?property_id=${propertyId}`),
        ]);
      setProperty(propData);
      setEditName(propData.name);
      setEditElevation(String(propData.ground_floor_elevation_m));
      setEditDrainage(propData.drainage_condition);
      setEditRoof(propData.roof_type);
      setEditHasBasement(propData.has_basement);
      setEditBackupPower(propData.backup_power);
      setAssessments(assessData);
      setActions(actionData);
      setAssets(assetData);
      setFindings(findingData);
      setInspections(inspData);
      setMaintenance(maintData);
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
      await apiFetch<RiskAssessmentOut>(`/properties/${propertyId}/assessments`, { method: "POST" });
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
        body: JSON.stringify({ status, evidence_notes: evidenceDraft[actionId] }),
      });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update action.");
    }
  }

  async function handleAddAsset(e: React.FormEvent) {
    e.preventDefault();
    if (assetName.trim().length < 2) return;
    try {
      await apiFetch<AssetOut>("/assets", {
        method: "POST",
        body: JSON.stringify({
          property_id: propertyId,
          name: assetName.trim(),
          category: assetCategory,
          criticality: assetCriticality,
        }),
      });
      setAssetName("");
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add asset.");
    }
  }

  async function handleConvertFinding(findingId: string) {
    try {
      await apiFetch(`/findings/${findingId}`, {
        method: "PATCH",
        body: JSON.stringify({ convert_to_action: true }),
      });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to convert finding.");
    }
  }

  async function handleSavePropertyEdit(e: React.FormEvent) {
    e.preventDefault();
    if (editName.trim().length < 2) return;
    setSavingEdit(true);
    setError(null);
    try {
      await apiFetch(`/properties/${propertyId}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: editName.trim(),
          ground_floor_elevation_m: Number(editElevation) || 0,
          drainage_condition: editDrainage,
          roof_type: editRoof,
          has_basement: editHasBasement,
          backup_power: editBackupPower,
        }),
      });
      setEditOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update property.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDeleteProperty() {
    setError(null);
    try {
      await apiFetch(`/properties/${propertyId}`, { method: "DELETE" });
      router.push("/dashboard/properties");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Deleting properties requires owner or admin permissions.");
      setConfirmDelete(false);
    }
  }

  if (loading && !property) {
    return <div className="py-12 text-center text-sm text-[#64736B]">Loading property intelligence...</div>;
  }

  if (!property) {
    return (
      <div className="rounded-xl border border-[#F3C6C6] bg-[#FDF2F2] p-6 text-sm text-[#9E2A2B]">
        {error || "Property not found."}
      </div>
    );
  }

  const latest = assessments[0] || null;

  const tabs: Array<{ id: TabId; label: string; count?: number }> = [
    { id: "overview", label: "Overview & Risk" },
    { id: "assets", label: "Assets", count: assets.length },
    { id: "findings", label: "Findings", count: findings.length },
    { id: "actions", label: "Action Plan", count: actions.length },
    { id: "maintenance", label: "Inspections & Maintenance", count: inspections.length + maintenance.length },
    { id: "provenance", label: "Provenance & AI" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/dashboard/properties"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#245D4D] hover:text-[#0B302A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Properties
          </Link>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold text-[#0B302A]">{property.name}</h1>
            {latest ? (
              <RiskBadge tier={latest.overall_tier} score={latest.overall_score} />
            ) : (
              <RiskBadge tier="unassessed" />
            )}
          </div>
          <p className="mt-1 text-xs text-[#64736B]">
            {[property.city, property.country].filter(Boolean).join(", ") || "Registered Site"} ·{" "}
            <span className="font-mono tabular-nums">
              {property.latitude.toFixed(4)}, {property.longitude.toFixed(4)}
            </span>{" "}
            · {property.building_type.replace(/_/g, " ")} · Elevation {property.ground_floor_elevation_m}m
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRunAssessment}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B302A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#245D4D] disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            {running ? "Fetching Live Telemetry..." : "Run Live Assessment"}
          </button>
          <button
            type="button"
            onClick={() => setTab("provenance")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#BBD8C4] bg-[#EEF6F1] px-3.5 py-2 text-xs font-semibold text-[#0B302A] hover:bg-[#BBD8C4]/40"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#245D4D]" /> AI Advisor
          </button>
          <button
            type="button"
            onClick={() =>
              void downloadAuthorizedFile(
                `/properties/${propertyId}/reports/pdf`,
                `kivora-report-${property.name.toLowerCase().replace(/\s+/g, "-")}.pdf`
              ).catch((err) =>
                setError(err instanceof Error ? err.message : "Failed to download PDF report.")
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFE7E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#16231E] hover:bg-[#F2F6F1]"
          >
            <Download className="h-3.5 w-3.5" /> PDF Report
          </button>
          <button
            type="button"
            onClick={() =>
              void downloadAuthorizedFile(
                `/properties/${propertyId}/reports/csv`,
                `kivora-data-${property.name.toLowerCase().replace(/\s+/g, "-")}.csv`
              ).catch((err) =>
                setError(err instanceof Error ? err.message : "Failed to download CSV export.")
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFE7E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#16231E] hover:bg-[#F2F6F1]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" /> CSV
          </button>
          <button
            type="button"
            onClick={() => setEditOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFE7E0] bg-white px-3.5 py-2 text-xs font-semibold text-[#16231E] hover:bg-[#F2F6F1]"
          >
            <Pencil className="h-3.5 w-3.5" /> {editOpen ? "Cancel Edit" : "Edit"}
          </button>
          {confirmDelete ? (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] px-2.5 py-1.5 text-xs">
              <span className="font-semibold text-[#9E2A2B]">Delete site?</span>
              <button
                type="button"
                onClick={() => void handleDeleteProperty()}
                className="rounded bg-[#9E2A2B] px-2 py-0.5 font-semibold text-white hover:bg-[#7F1D1D]"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded border border-[#DFE7E0] bg-white px-2 py-0.5 text-[#16231E]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label="Delete property"
              className="inline-flex items-center gap-1 rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs font-semibold text-[#9E2A2B] hover:border-[#F3C6C6] hover:bg-[#FDF2F2]"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          )}
        </div>
      </div>

      {editOpen ? (
        <form onSubmit={handleSavePropertyEdit} className="rounded-xl border border-[#BBD8C4] bg-white p-5 space-y-4">
          <div className="text-sm font-semibold text-[#0B302A]">Update Facility Profile</div>
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#16231E]">Property Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#16231E]">Elevation (m)</label>
              <input
                type="number"
                step="0.1"
                value={editElevation}
                onChange={(e) => setEditElevation(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#16231E]">Drainage</label>
              <select
                value={editDrainage}
                onChange={(e) => setEditDrainage(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs"
              >
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#16231E]">
              <select
                value={editRoof}
                onChange={(e) => setEditRoof(e.target.value)}
                aria-label="Roof type"
                className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-1.5 text-xs"
              >
                <option value="concrete">Concrete</option>
                <option value="metal_uninsulated">Metal (Uninsulated)</option>
                <option value="metal_insulated">Metal (Insulated)</option>
                <option value="flat_membrane">Flat Membrane</option>
                <option value="shingle">Shingle</option>
                <option value="tile">Tile</option>
              </select>
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={editHasBasement} onChange={(e) => setEditHasBasement(e.target.checked)} />
                Basement
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={editBackupPower} onChange={(e) => setEditBackupPower(e.target.checked)} />
                Backup Power
              </label>
            </div>
            <button
              type="submit"
              disabled={savingEdit}
              className="rounded-lg bg-[#0B302A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#245D4D] disabled:opacity-50"
            >
              {savingEdit ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      ) : null}

      {error ? (
        <div role="alert" className="rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] p-3 text-xs font-medium text-[#9E2A2B]">
          {error}
        </div>
      ) : null}

      {/* Property Profile Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#DFE7E0] pb-3" role="tablist">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#0B302A] text-white"
                  : "border border-[#DFE7E0] bg-white text-[#16231E] hover:border-[#245D4D]"
              }`}
            >
              {t.label}
              {typeof t.count === "number" ? (
                <span className={`ml-1.5 font-mono tabular-nums ${active ? "text-[#BBD8C4]" : "text-[#64736B]"}`}>
                  ({t.count})
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {tab === "overview" ? (
        <div className="space-y-6">
          <div className="grid gap-4 rounded-xl border border-[#DFE7E0] bg-white p-5 sm:grid-cols-4 text-xs">
            <div>
              <div className="text-[#64736B]">Basement</div>
              <div className="mt-1 font-semibold text-[#0B302A]">{property.has_basement ? "Yes" : "No"}</div>
            </div>
            <div>
              <div className="text-[#64736B]">Drainage Condition</div>
              <div className="mt-1 font-semibold capitalize text-[#0B302A]">{property.drainage_condition}</div>
            </div>
            <div>
              <div className="text-[#64736B]">Roof Material</div>
              <div className="mt-1 font-semibold capitalize text-[#0B302A]">{property.roof_type.replace(/_/g, " ")}</div>
            </div>
            <div>
              <div className="text-[#64736B]">Backup Power</div>
              <div className="mt-1 font-semibold text-[#0B302A]">{property.backup_power ? "Installed" : "None recorded"}</div>
            </div>
          </div>

          {latest ? (
            <>
              <div className="rounded-xl border border-[#DFE7E0] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0B302A]">
                    <ShieldCheck className="h-4 w-4 text-[#245D4D]" />
                    Latest Assessment Summary
                  </div>
                  <span className="rounded border border-[#DFE7E0] bg-[#F2F6F1] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#16231E]">
                    Confidence: {latest.confidence_level.toUpperCase()} · {new Date(latest.assessed_at).toLocaleString()}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-6 text-[#16231E]">{latest.summary}</p>
                {latest.nearby_context?.status === "ok" ? (
                  <p className="mt-2 text-xs text-[#64736B]">
                    OpenStreetMap context: {latest.nearby_context.emergency_facilities_2km ?? 0} emergency/health facilities within 2 km ·{" "}
                    {latest.nearby_context.waterways_1500m ?? 0} mapped waterways within 1.5 km.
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
                  <div key={card.label} className="rounded-xl border border-[#DFE7E0] bg-white p-4">
                    <div className="text-xs font-medium text-[#64736B]">{card.label}</div>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="font-mono text-2xl font-bold text-[#0B302A] tabular-nums">
                        {card.score.toFixed(1)}
                      </span>
                      <RiskBadge tier={card.tier} />
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F2F6F1]">
                      <div
                        className="h-full rounded-full bg-[#245D4D]"
                        style={{ width: `${Math.min(100, card.score)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <ForecastChart series={latest.forecast_series} />
                <ResilienceEChart
                  title="Multi-Hazard Pillar Profile"
                  subtitle="Normalized 0–100 exposure scores combining environmental telemetry & site modifiers"
                  xLabels={["Flood", "Extreme Heat", "Storm & Wind", "Drought"]}
                  yAxisLeftLabel="Score (0–100)"
                  heightClass="h-[260px]"
                  series={[
                    {
                      name: "Exposure Score",
                      type: "bar",
                      color: "#245D4D",
                      data: [
                        Number(latest.flood_score.toFixed(1)),
                        Number(latest.heat_score.toFixed(1)),
                        Number(latest.storm_score.toFixed(1)),
                        Number(latest.drought_score.toFixed(1)),
                      ],
                    },
                  ]}
                />
              </div>

              {assessments.length > 1 ? (
                <ResilienceEChart
                  title="Assessment Exposure Trend Over Time"
                  subtitle="Chronological comparison across recorded property assessments"
                  xLabels={[...assessments]
                    .reverse()
                    .map((a) => new Date(a.assessed_at).toLocaleDateString())}
                  yAxisLeftLabel="Score (0–100)"
                  heightClass="h-[240px]"
                  series={[
                    {
                      name: "Overall Risk",
                      type: "line",
                      color: "#0B302A",
                      data: [...assessments].reverse().map((a) => Number(a.overall_score.toFixed(1))),
                    },
                    {
                      name: "Flood",
                      type: "line",
                      color: "#3679A8",
                      data: [...assessments].reverse().map((a) => Number(a.flood_score.toFixed(1))),
                    },
                    {
                      name: "Heat",
                      type: "line",
                      color: "#DDA94F",
                      data: [...assessments].reverse().map((a) => Number(a.heat_score.toFixed(1))),
                    },
                  ]}
                />
              ) : null}
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-[#DFE7E0] bg-white p-8 text-center">
              <p className="text-sm font-semibold text-[#0B302A]">No environmental assessment run yet.</p>
              <p className="mt-1 text-xs text-[#64736B]">
                Click &ldquo;Run Live Assessment&rdquo; to ingest real Open-Meteo, GloFAS flood, ERA5 baseline, and OpenStreetMap context for this property.
              </p>
            </div>
          )}
        </div>
      ) : null}

      {tab === "assets" ? (
        <div className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-5">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0B302A]">Facility Asset Inventory</h2>
            <p className="text-xs text-[#64736B]">
              Track critical equipment (chillers, switchgear, generators, pumps) exposed to environmental hazards.
            </p>
          </div>
          <form onSubmit={handleAddAsset} className="grid gap-2.5 sm:grid-cols-4">
            <input
              type="text"
              required
              minLength={2}
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
              placeholder="Asset name (e.g., Dock Sump Pump)"
              className="rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs sm:col-span-2"
            />
            <select
              value={assetCategory}
              onChange={(e) => setAssetCategory(e.target.value)}
              className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs"
            >
              <option value="hvac_cooling">HVAC / Cold Chain</option>
              <option value="power_backup">Backup Power / Electrical</option>
              <option value="drainage_pump">Drainage / Sump Pump</option>
              <option value="inventory_storage">Inventory / Storage Rack</option>
            </select>
            <div className="flex gap-2">
              <select
                value={assetCriticality}
                onChange={(e) => setAssetCriticality(e.target.value as typeof assetCriticality)}
                className="flex-1 rounded-lg border border-[#DFE7E0] bg-white px-2.5 py-2 text-xs"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <button
                type="submit"
                className="rounded-lg bg-[#0B302A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#245D4D]"
              >
                Add
              </button>
            </div>
          </form>

          {assets.length === 0 ? (
            <p className="text-xs text-[#64736B]">No facility assets recorded for this property yet.</p>
          ) : (
            <div className="divide-y divide-[#DFE7E0]">
              {assets.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs">
                  <div>
                    <div className="font-semibold text-[#0B302A]">{a.name}</div>
                    <div className="text-[11px] text-[#64736B] capitalize">
                      {a.category.replace(/_/g, " ")} {a.location_zone ? `· ${a.location_zone}` : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <RiskBadge tier={a.criticality} />
                    <span className="rounded border border-[#DFE7E0] bg-[#F2F6F1] px-2 py-0.5 text-[11px] capitalize text-[#16231E]">
                      {a.status.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {tab === "findings" ? (
        <div className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#0B302A]">Assessment Findings</h2>
          {findings.length === 0 ? (
            <p className="text-xs text-[#64736B]">
              No open findings recorded. Running an assessment automatically flags Elevated and High hazard indicators.
            </p>
          ) : (
            <div className="space-y-3">
              {findings.map((f) => (
                <div key={f.id} className="rounded-lg border border-[#DFE7E0] bg-[#F2F6F1]/50 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#0B302A]">{f.title}</span>
                      <RiskBadge tier={f.severity} />
                    </div>
                    <p className="mt-1 text-xs text-[#64736B]">{f.description}</p>
                    <p className="mt-1 text-[11px] text-[#64736B]">Source: {f.evidence_source}</p>
                  </div>
                  <div>
                    {f.linked_action_id ? (
                      <span className="text-xs font-semibold text-[#27764F]">Converted to Action</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleConvertFinding(f.id)}
                        className="rounded-md bg-[#0B302A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#245D4D]"
                      >
                        Convert to Action
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {tab === "actions" ? (
        <div className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0B302A]">Property Action Plan</h2>
            <p className="text-xs text-[#64736B]">
              Complete mitigation tasks and attach verification notes to document resilience improvements.
            </p>
          </div>

          <form onSubmit={handleAddAction} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Add custom resilience task..."
              className="flex-1 min-w-[220px] rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs"
            />
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as typeof newPriority)}
              className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs"
            >
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-[#0B302A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#245D4D]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Task
            </button>
          </form>

          <div className="space-y-3">
            {actions.map((act) => (
              <div key={act.id} className="rounded-lg border border-[#DFE7E0] bg-[#F2F6F1]/50 p-4 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#0B302A]">{act.title}</span>
                      <RiskBadge tier={act.priority} />
                      <span className="rounded border border-[#DFE7E0] bg-white px-2 py-0.5 text-[11px] font-medium capitalize text-[#64736B]">
                        {act.hazard_category}
                      </span>
                    </div>
                    {act.description ? <p className="mt-1 text-xs text-[#64736B]">{act.description}</p> : null}
                    <div className="mt-1 font-mono text-[11px] text-[#64736B] tabular-nums">
                      Est. cost: {act.currency_code} {act.estimated_cost_min.toFixed(0)}–{act.estimated_cost_max.toFixed(0)} · Source: {act.source_reference || "Internal"}
                    </div>
                  </div>
                  <select
                    value={act.status}
                    onChange={(e) => handleStatusUpdate(act.id, e.target.value)}
                    className="rounded-lg border border-[#DFE7E0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#16231E]"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="deferred">Deferred</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={evidenceDraft[act.id] ?? act.evidence_notes}
                    onChange={(e) => setEvidenceDraft((prev) => ({ ...prev, [act.id]: e.target.value }))}
                    placeholder="Document completion evidence or inspection note..."
                    className="flex-1 min-w-[200px] rounded-lg border border-[#DFE7E0] bg-white px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleStatusUpdate(act.id, act.status)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DFE7E0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#16231E] hover:bg-[#F2F6F1]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#27764F]" /> Save Note
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "maintenance" ? (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#0B302A]">Site Inspections</h2>
              <Link href="/dashboard/inspections" className="text-xs font-semibold text-[#245D4D] hover:underline">
                Manage all
              </Link>
            </div>
            {inspections.length === 0 ? (
              <p className="text-xs text-[#64736B]">No inspections scheduled for this property.</p>
            ) : (
              inspections.map((insp) => (
                <div key={insp.id} className="rounded-lg border border-[#DFE7E0] p-3 text-xs">
                  <div className="font-semibold capitalize text-[#0B302A]">{insp.status.replace(/_/g, " ")}</div>
                  <p className="mt-1 text-[#64736B]">{insp.findings || "No findings logged yet."}</p>
                </div>
              ))
            )}
          </div>

          <div className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#0B302A]">Preventative Maintenance</h2>
              <Link href="/dashboard/maintenance" className="text-xs font-semibold text-[#245D4D] hover:underline">
                Schedule task
              </Link>
            </div>
            {maintenance.length === 0 ? (
              <p className="text-xs text-[#64736B]">No recurring maintenance schedules logged.</p>
            ) : (
              maintenance.map((m) => (
                <div key={m.id} className="rounded-lg border border-[#DFE7E0] p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#0B302A]">{m.title}</span>
                    <span className="font-mono text-[11px] uppercase text-[#245D4D]">{m.status}</span>
                  </div>
                  <div className="mt-1 text-[#64736B]">
                    Due: {new Date(m.due_at).toLocaleDateString()} · Every {m.interval_days} days
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}

      {tab === "provenance" ? (
        <div className="space-y-6">
          <AdvisorDrawer propertyId={propertyId} />
          {latest ? (
            <ProvenancePanel
              observations={latest.observations}
              uncertaintyNotes={latest.uncertainty_notes}
            />
          ) : (
            <div className="rounded-xl border border-dashed border-[#DFE7E0] bg-white p-6 text-xs text-[#64736B]">
              Run an assessment first to inspect retrieved environmental observations and source attribution.
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
