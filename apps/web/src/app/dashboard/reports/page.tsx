"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDownToLine, FileSpreadsheet, FileText } from "lucide-react";
import { ResilienceEChart } from "@/components/charts/resilience-echarts";
import { apiFetch, downloadAuthorizedFile } from "@/lib/api";
import type { PropertyOut } from "@/lib/types";

export default function ReportsPage() {
  const [properties, setProperties] = useState<PropertyOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<PropertyOut[]>("/properties")
      .then(setProperties)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load properties."))
      .finally(() => setLoading(false));
  }, []);

  async function download(property: PropertyOut, format: "pdf" | "csv") {
    const key = `${property.id}:${format}`;
    setBusyKey(key);
    setError(null);
    setMessage(null);
    try {
      const name =
        property.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") || "property";
      await downloadAuthorizedFile(
        `/properties/${property.id}/reports/${format}`,
        `kivora-${name}.${format}`
      );
      setMessage(`${format.toUpperCase()} export prepared for ${property.name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Could not download ${format.toUpperCase()} report.`);
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
          Analytics &amp; Records
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#0B302A]">
          Reports &amp; Portfolio Analytics
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-[#64736B]">
          Review portfolio-wide resilience closure progress and export structured PDF and CSV site dossiers for internal review and planning.
        </p>
      </header>

      {error ? (
        <div role="alert" className="rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] px-4 py-3 text-xs font-medium text-[#9E2A2B]">
          {error}
        </div>
      ) : null}
      {message ? (
        <div role="status" className="rounded-lg border border-[#BBD8C4] bg-[#EEF6F1] px-4 py-3 text-xs font-medium text-[#1E5C3D]">
          {message}
        </div>
      ) : null}

      {properties.length > 0 ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <ResilienceEChart
            title="Open vs. Completed Resilience Actions by Property"
            subtitle="Live mitigation execution snapshot generated from organizational records"
            xLabels={properties.map((p) => p.name)}
            yAxisLeftLabel="Action Count"
            series={[
              {
                name: "Open Actions",
                type: "bar",
                color: "#DDA94F",
                data: properties.map((p) => p.open_actions_count),
              },
              {
                name: "Completed Actions",
                type: "bar",
                color: "#27764F",
                data: properties.map((p) => p.completed_actions_count),
              },
            ]}
          />
          <ResilienceEChart
            title="Latest Property Hazard Scores (Flood vs. Heat vs. Overall)"
            subtitle="Normalized 0–100 exposure distribution across portfolio properties"
            xLabels={properties.map((p) => p.name)}
            yAxisLeftLabel="Score (0–100)"
            series={[
              {
                name: "Flood",
                type: "bar",
                color: "#3679A8",
                data: properties.map((p) => Number((p.latest_assessment?.flood_score || 0).toFixed(1))),
              },
              {
                name: "Heat",
                type: "bar",
                color: "#C64D4D",
                data: properties.map((p) => Number((p.latest_assessment?.heat_score || 0).toFixed(1))),
              },
              {
                name: "Overall Risk",
                type: "line",
                color: "#0B302A",
                data: properties.map((p) => Number((p.latest_assessment?.overall_score || 0).toFixed(1))),
              },
            ]}
          />
        </div>
      ) : null}

      <section className="overflow-hidden rounded-xl border border-[#DFE7E0] bg-white">
        <div className="border-b border-[#DFE7E0] px-5 py-4">
          <h2 className="font-display text-sm font-semibold text-[#0B302A]">Property Dossier Exports</h2>
          <p className="mt-1 text-xs text-[#64736B]">
            Each export is generated live from the selected property, its latest environmental assessment, and mitigation action ledger.
          </p>
        </div>
        {loading ? (
          <div className="p-10 text-center text-xs text-[#64736B]">Loading properties…</div>
        ) : properties.length === 0 ? (
          <div className="p-10 text-center">
            <FileText className="mx-auto h-8 w-8 text-[#BBD8C4]" />
            <p className="mt-3 text-sm font-semibold text-[#0B302A]">No properties to report yet</p>
            <Link
              href="/dashboard/properties"
              className="mt-2 inline-block text-xs font-semibold text-[#245D4D] hover:underline"
            >
              Register a property &rarr;
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#DFE7E0]">
            {properties.map((property) => (
              <article
                key={property.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-[220px] flex-1">
                  <Link
                    href={`/dashboard/properties/${property.id}`}
                    className="text-sm font-semibold text-[#0B302A] hover:text-[#245D4D]"
                  >
                    {property.name}
                  </Link>
                  <p className="mt-0.5 text-xs capitalize text-[#64736B]">
                    {[property.city, property.country].filter(Boolean).join(", ") ||
                      property.building_type.replace(/_/g, " ")}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#64736B] tabular-nums">
                    {property.latest_assessment
                      ? `Last assessed ${new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
                          new Date(property.latest_assessment.assessed_at)
                        )} · Score ${property.latest_assessment.overall_score.toFixed(0)}/100`
                      : "No assessment recorded yet"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void download(property, "pdf")}
                    disabled={busyKey === `${property.id}:pdf`}
                    className="inline-flex items-center gap-2 rounded-md border border-[#DFE7E0] bg-white px-3 py-2 text-xs font-semibold text-[#0B302A] hover:bg-[#F2F6F1] disabled:opacity-50"
                  >
                    <FileText className="h-4 w-4 text-[#C64D4D]" />
                    {busyKey === `${property.id}:pdf` ? "Preparing…" : "Export PDF"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void download(property, "csv")}
                    disabled={busyKey === `${property.id}:csv`}
                    className="inline-flex items-center gap-2 rounded-md border border-[#DFE7E0] bg-white px-3 py-2 text-xs font-semibold text-[#0B302A] hover:bg-[#F2F6F1] disabled:opacity-50"
                  >
                    <FileSpreadsheet className="h-4 w-4 text-[#245D4D]" />
                    {busyKey === `${property.id}:csv` ? "Preparing…" : "Export CSV"}
                    <ArrowDownToLine className="h-3.5 w-3.5 text-[#64736B]" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      <p className="max-w-3xl text-xs leading-5 text-[#64736B]">
        These exports summarize records available in Kivora. They are planning documents, not a safety certification, engineering survey, or emergency forecast.
      </p>
    </div>
  );
}
