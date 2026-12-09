"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FileSearch, Plus } from "lucide-react";
import { RiskBadge } from "@/components/RiskBadge";
import { apiFetch } from "@/lib/api";
import type { FindingOut, PropertyOut } from "@/lib/types";

export default function FindingsCenterPage() {
  const [findings, setFindings] = useState<FindingOut[]>([]);
  const [properties, setProperties] = useState<PropertyOut[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [title, setTitle] = useState("");
  const [hazard, setHazard] = useState("flood");
  const [severity, setSeverity] = useState<FindingOut["severity"]>("high");
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [rows, props] = await Promise.all([
        apiFetch<FindingOut[]>("/findings"),
        apiFetch<PropertyOut[]>("/properties"),
      ]);
      setFindings(rows);
      setProperties(props);
      if (props.length > 0) setPropertyId((prev) => prev || props[0].id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load findings.");
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!propertyId || title.trim().length < 3) return;
    try {
      await apiFetch("/findings", {
        method: "POST",
        body: JSON.stringify({
          property_id: propertyId,
          title: title.trim(),
          hazard_category: hazard,
          severity,
        }),
      });
      setTitle("");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to log finding.");
    }
  }

  async function convertToAction(findingId: string) {
    try {
      await apiFetch(`/findings/${findingId}`, {
        method: "PATCH",
        body: JSON.stringify({ convert_to_action: true }),
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to convert finding.");
    }
  }

  async function updateStatus(findingId: string, status: FindingOut["status"]) {
    try {
      await apiFetch(`/findings/${findingId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status update failed.");
    }
  }

  const visible = findings.filter((f) => (!statusFilter ? true : f.status === statusFilter));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B302A]">Findings Register</h1>
          <p className="text-sm text-[#64736B]">
            Review elevated assessment findings and site observations, then promote them into accountable mitigation actions.
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-1.5 text-xs font-medium"
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="reviewed">Reviewed</option>
          <option value="mitigated">Mitigated</option>
          <option value="accepted">Accepted</option>
        </select>
      </div>

      {error ? (
        <div role="alert" className="rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] p-3 text-xs font-medium text-[#9E2A2B]">
          {error}
        </div>
      ) : null}

      <form onSubmit={handleCreate} className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0B302A]">
          <FileSearch className="h-4 w-4 text-[#245D4D]" /> Log Custom Site Finding
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            required
            className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs"
          >
            {properties.length === 0 ? <option value="">Register a property first</option> : null}
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            minLength={3}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Finding summary (e.g., Loading dock grate cracked)"
            className="rounded-lg border border-[#DFE7E0] px-3 py-2 text-xs lg:col-span-2"
          />
          <select
            value={hazard}
            onChange={(e) => setHazard(e.target.value)}
            className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-2 text-xs"
          >
            <option value="flood">Flood</option>
            <option value="heat">Extreme Heat</option>
            <option value="storm">Storm &amp; Wind</option>
            <option value="drought">Drought</option>
          </select>
          <div className="flex gap-2">
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as FindingOut["severity"])}
              className="flex-1 rounded-lg border border-[#DFE7E0] bg-white px-2.5 py-2 text-xs"
            >
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <button
              type="submit"
              disabled={!propertyId}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0B302A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#245D4D] disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" /> Log
            </button>
          </div>
        </div>
      </form>

      <div className="space-y-3">
        {visible.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DFE7E0] bg-white p-8 text-center text-xs text-[#64736B]">
            No findings recorded yet. Run an assessment on any property to automatically log elevated hazard findings.
          </div>
        ) : (
          visible.map((f) => (
            <div
              key={f.id}
              className="rounded-xl border border-[#DFE7E0] bg-white p-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-[#0B302A]">{f.title}</span>
                  <RiskBadge tier={f.severity} />
                  <span className="rounded border border-[#DFE7E0] bg-[#F2F6F1] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#245D4D]">
                    {f.hazard_category}
                  </span>
                </div>
                <p className="text-xs text-[#64736B]">{f.description}</p>
                <div className="text-[11px] text-[#64736B]">
                  Site:{" "}
                  <Link href={`/dashboard/properties/${f.property_id}`} className="font-semibold text-[#245D4D] hover:underline">
                    {f.property_name}
                  </Link>{" "}
                  · {f.evidence_source}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={f.status}
                  onChange={(e) => updateStatus(f.id, e.target.value as FindingOut["status"])}
                  className="rounded-md border border-[#DFE7E0] bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="open">Open</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="mitigated">Mitigated</option>
                  <option value="accepted">Accepted</option>
                </select>
                {f.linked_action_id ? (
                  <Link href="/dashboard/actions" className="text-xs font-semibold text-[#27764F] hover:underline">
                    Action Linked &rarr;
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => convertToAction(f.id)}
                    className="rounded-md bg-[#0B302A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#245D4D]"
                  >
                    Convert to Action
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
