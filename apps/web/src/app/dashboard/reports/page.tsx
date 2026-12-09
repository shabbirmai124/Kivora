"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDownToLine, FileSpreadsheet, FileText } from "lucide-react";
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
      const name = property.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "property";
      await downloadAuthorizedFile(`/properties/${property.id}/reports/${format}`, `kivora-${name}.${format}`);
      setMessage(`${format.toUpperCase()} export prepared for ${property.name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Could not download ${format.toUpperCase()} report.`);
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className="space-y-7">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">Records</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Reports</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Export property-level assessment and action records for internal review and planning.</p>
      </header>

      {error ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div> : null}
      {message ? <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{message}</div> : null}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">Property exports</h2>
          <p className="mt-1 text-xs text-slate-500">Each export is generated from the selected property and its available records.</p>
        </div>
        {loading ? <div className="p-10 text-center text-sm text-slate-500">Loading properties…</div> : properties.length === 0 ? (
          <div className="p-10 text-center">
            <FileText className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-800">No properties to report yet</p>
            <Link href="/dashboard/properties" className="mt-2 inline-block text-sm font-medium text-emerald-800 hover:underline">Register a property</Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {properties.map((property) => (
              <article key={property.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-[220px] flex-1">
                  <Link href={`/dashboard/properties/${property.id}`} className="text-sm font-semibold text-slate-900 hover:text-emerald-800">{property.name}</Link>
                  <p className="mt-1 text-xs capitalize text-slate-500">{[property.city, property.country].filter(Boolean).join(", ") || property.building_type.replace(/_/g, " ")}</p>
                  <p className="mt-1 text-xs text-slate-500">{property.latest_assessment ? `Last assessed ${new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(property.latest_assessment.assessed_at))}` : "No assessment yet"}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => void download(property, "pdf")} disabled={busyKey === `${property.id}:pdf`} className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"><FileText className="h-4 w-4 text-rose-700" />{busyKey === `${property.id}:pdf` ? "Preparing…" : "PDF"}</button>
                  <button type="button" onClick={() => void download(property, "csv")} disabled={busyKey === `${property.id}:csv`} className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"><FileSpreadsheet className="h-4 w-4 text-emerald-800" />{busyKey === `${property.id}:csv` ? "Preparing…" : "CSV"}<ArrowDownToLine className="h-3.5 w-3.5 text-slate-400" /></button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      <p className="max-w-3xl text-xs leading-5 text-slate-500">These exports summarize records available in Kivora. They are planning documents, not a safety certification, engineering survey, or emergency forecast.</p>
    </div>
  );
}
