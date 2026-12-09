import React from "react";
import { AlertTriangle, CheckCircle2, Database } from "lucide-react";
import type { ObservationOut } from "@/lib/types";

export function ProvenancePanel({
  observations,
  uncertaintyNotes,
}: {
  observations: ObservationOut[];
  uncertaintyNotes: string[];
}) {
  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2">
        <Database className="h-4 w-4 text-emerald-700" />
        <h3 className="text-sm font-semibold text-slate-900">
          Data Provenance, Source Attribution & Uncertainty
        </h3>
      </div>

      {uncertaintyNotes.length > 0 ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 space-y-1">
          <div className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-3.5 w-3.5" />
            Uncertainty & Coverage Notes
          </div>
          <ul className="list-disc pl-4 space-y-0.5">
            {uncertaintyNotes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-3 font-medium">Provider</th>
              <th className="py-2 pr-3 font-medium">Category</th>
              <th className="py-2 pr-3 font-medium">Metric</th>
              <th className="py-2 pr-3 font-medium">Value</th>
              <th className="py-2 pr-3 font-medium">Observed</th>
              <th className="py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {observations.map((obs) => (
              <tr key={obs.id} className="text-slate-700">
                <td className="py-2 pr-3 font-medium">
                  <a href={obs.provider_url} target="_blank" rel="noopener noreferrer" className="underline decoration-slate-300 underline-offset-2 hover:text-emerald-800">
                    {obs.provider_name}
                  </a>
                  <div className="text-[10px] text-slate-400">{obs.license}</div>
                </td>
                <td className="py-2 pr-3">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                    {obs.data_category}
                  </span>
                </td>
                <td className="py-2 pr-3 font-mono text-[11px]">{obs.metric_name}</td>
                <td className="py-2 pr-3 font-semibold">
                  {obs.metric_value !== null ? `${obs.metric_value} ${obs.metric_unit}` : "—"}
                </td>
                <td className="py-2 pr-3 text-slate-500">
                  {new Date(obs.observed_at).toISOString().slice(0, 10)}
                </td>
                <td className="py-2">
                  {obs.quality_status === "ok" ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" /> ok
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                      <AlertTriangle className="h-3.5 w-3.5" /> {obs.quality_status}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
