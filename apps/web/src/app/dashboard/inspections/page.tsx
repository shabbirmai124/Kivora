"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck, ClipboardList, Plus } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { InspectionOut, PropertyOut } from "@/lib/types";

const STATUS_LABELS: Record<InspectionOut["status"], string> = {
  scheduled: "Scheduled",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

function localDate(value: string | null): string {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
}

export default function InspectionsPage() {
  const [properties, setProperties] = useState<PropertyOut[]>([]);
  const [inspections, setInspections] = useState<InspectionOut[]>([]);
  const [propertyId, setPropertyId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [findings, setFindings] = useState("");
  const [findingDrafts, setFindingDrafts] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const [propertyRows, inspectionRows] = await Promise.all([
        apiFetch<PropertyOut[]>("/properties"),
        apiFetch<InspectionOut[]>("/inspections"),
      ]);
      setProperties(propertyRows);
      setInspections(inspectionRows);
      setFindingDrafts((drafts) => {
        const next = { ...drafts };
        for (const item of inspectionRows) if (!(item.id in next)) next[item.id] = item.findings;
        return next;
      });
      setPropertyId((current) => current || propertyRows[0]?.id || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load inspections.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  async function scheduleInspection(event: React.FormEvent) {
    event.preventDefault();
    if (!propertyId) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await apiFetch<InspectionOut>("/inspections", {
        method: "POST",
        body: JSON.stringify({
          property_id: propertyId,
          findings: findings.trim(),
          next_due_at: dueDate ? new Date(`${dueDate}T09:00:00`).toISOString() : null,
        }),
      });
      setFindings("");
      setDueDate("");
      setMessage("Inspection added to the schedule.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not schedule inspection.");
    } finally {
      setSaving(false);
    }
  }

  async function updateInspection(inspection: InspectionOut, status: InspectionOut["status"]) {
    setError(null);
    setMessage(null);
    try {
      await apiFetch<InspectionOut>(`/inspections/${inspection.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setMessage(status === "completed" ? "Inspection marked complete." : "Inspection updated.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update inspection.");
    }
  }

  async function saveFindings(inspection: InspectionOut) {
    setError(null);
    setMessage(null);
    try {
      await apiFetch<InspectionOut>(`/inspections/${inspection.id}`, {
        method: "PATCH",
        body: JSON.stringify({ findings: findingDrafts[inspection.id] ?? "" }),
      });
      setMessage("Inspection notes saved.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save inspection notes.");
    }
  }

  const visibleInspections = inspections.filter((item) => statusFilter === "all" || item.status === statusFilter);
  const outstanding = inspections.filter((item) => item.status === "scheduled" || item.status === "in_progress").length;
  const completed = inspections.filter((item) => item.status === "completed").length;

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">Operations</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Inspections</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Schedule site checks, record findings, and keep a dated history for each property.</p>
        </div>
        <div className="flex gap-3 text-sm">
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-600"><strong className="mr-1 text-slate-950">{outstanding}</strong> upcoming</span>
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-600"><strong className="mr-1 text-slate-950">{completed}</strong> completed</span>
        </div>
      </header>

      {error ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div> : null}
      {message ? <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{message}</div> : null}

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900">Inspection register</h2>
            <label className="text-sm text-slate-600">Show <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="ml-2 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-800"><option value="all">All statuses</option><option value="scheduled">Scheduled</option><option value="in_progress">In progress</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></label>
          </div>
          {loading ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Loading inspection register…</div> : visibleInspections.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <ClipboardList className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-800">No inspections in this view</p>
              <p className="mt-1 text-sm text-slate-500">Schedule a site check to start keeping a record.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="divide-y divide-slate-100">
                {visibleInspections.map((inspection) => (
                  <article key={inspection.id} className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-5">
                    <div className="min-w-[220px] flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/dashboard/properties/${inspection.property_id}`} className="font-semibold text-[#0B302A] hover:text-[#245D4D]">{inspection.property_name}</Link>
                        <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${inspection.status === "completed" ? "border-[#BBD8C4] bg-[#EEF6F1] text-[#1E5C3D]" : inspection.status === "cancelled" ? "border-[#DFE7E0] bg-[#F2F6F1] text-[#64736B]" : "border-[#EED39B] bg-[#FEF8EC] text-[#8A5A00]"}`}>{STATUS_LABELS[inspection.status]}</span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-slate-500">{inspection.status === "completed" ? "Findings and notes" : "Check plan and notes"}</p>
                      <textarea aria-label={`Findings and notes for ${inspection.property_name}`} value={findingDrafts[inspection.id] ?? inspection.findings} onChange={(event) => setFindingDrafts((drafts) => ({ ...drafts, [inspection.id]: event.target.value }))} rows={2} maxLength={4000} className="mt-1 w-full max-w-2xl resize-y rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm leading-5 text-slate-700 focus:border-emerald-700 focus:bg-white" placeholder="Record the inspection plan or what you observed." />
                      <p className="mt-2 text-xs text-slate-500">{inspection.status === "completed" ? `Inspected ${localDate(inspection.inspected_at)}` : `Due ${localDate(inspection.next_due_at)}`}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => void saveFindings(inspection)} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Save notes</button>
                    {inspection.status !== "completed" && inspection.status !== "cancelled" ? (
                      <div className="flex items-center gap-2">
                        <select aria-label={`Update status for ${inspection.property_name}`} value={inspection.status} onChange={(event) => void updateInspection(inspection, event.target.value as InspectionOut["status"])} className="rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-700"><option value="scheduled">Scheduled</option><option value="in_progress">In progress</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select>
                      </div>
                    ) : null}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><CalendarCheck className="h-4 w-4 text-emerald-800" /> Schedule a site check</div>
          {properties.length === 0 ? <p className="mt-3 text-sm text-slate-600">Register a property before scheduling its first inspection.</p> : (
            <form onSubmit={scheduleInspection} className="mt-4 space-y-4">
              <label className="block text-sm font-medium text-slate-700">Property<select required value={propertyId} onChange={(event) => setPropertyId(event.target.value)} className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm"><option value="" disabled>Select a property</option>{properties.map((property) => <option key={property.id} value={property.id}>{property.name}</option>)}</select></label>
              <label className="block text-sm font-medium text-slate-700">Due date <span className="font-normal text-slate-500">(optional)</span><input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm" /></label>
              <label className="block text-sm font-medium text-slate-700">Check plan and notes<textarea value={findings} onChange={(event) => setFindings(event.target.value)} rows={4} maxLength={4000} placeholder="For example: inspect roof drainage and check the generator test log." className="mt-1.5 w-full resize-y rounded-md border border-slate-300 px-3 py-2.5 text-sm leading-5 placeholder:text-slate-400" /></label>
              <button type="submit" disabled={saving || !propertyId} className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"><Plus className="h-4 w-4" />{saving ? "Scheduling…" : "Add inspection"}</button>
            </form>
          )}
        </aside>
      </section>
    </div>
  );
}
