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
    <div className="space-y-4 rounded-xl border border-[#DFE7E0] bg-white p-5">
      <div className="flex items-center gap-2">
        <Database className="h-4 w-4 text-[#245D4D]" />
        <h3 className="font-display text-sm font-semibold text-[#0B302A]">
          Data Provenance, Source Attribution &amp; Uncertainty
        </h3>
      </div>

      {uncertaintyNotes.length > 0 ? (
        <div className="rounded-lg border border-[#EED39B] bg-[#FEF8EC] p-3 text-xs text-[#6B4A08] space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-[#8A5A00]">
            <AlertTriangle className="h-3.5 w-3.5" />
            Uncertainty &amp; Coverage Notes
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
            <tr className="border-b border-[#DFE7E0] text-[#64736B]">
              <th className="py-2 pr-3 font-semibold">Provider</th>
              <th className="py-2 pr-3 font-semibold">Category</th>
              <th className="py-2 pr-3 font-semibold">Metric</th>
              <th className="py-2 pr-3 font-semibold">Value</th>
              <th className="py-2 pr-3 font-semibold">Observed</th>
              <th className="py-2 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DFE7E0]">
            {observations.map((obs) => (
              <tr key={obs.id} className="text-[#16231E]">
                <td className="py-2 pr-3 font-medium">
                  <a
                    href={obs.provider_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-[#BBD8C4] underline-offset-2 hover:text-[#245D4D]"
                  >
                    {obs.provider_name}
                  </a>
                  <div className="text-[10px] text-[#64736B]">{obs.license}</div>
                </td>
                <td className="py-2 pr-3">
                  <span className="rounded border border-[#DFE7E0] bg-[#F2F6F1] px-2 py-0.5 text-[11px] font-medium text-[#16231E]">
                    {obs.data_category}
                  </span>
                </td>
                <td className="py-2 pr-3 font-mono text-[11px]">{obs.metric_name}</td>
                <td className="py-2 pr-3 font-mono font-semibold text-[#0B302A] tabular-nums">
                  {obs.metric_value !== null ? `${obs.metric_value} ${obs.metric_unit}` : "—"}
                </td>
                <td className="py-2 pr-3 font-mono text-[#64736B]">
                  {new Date(obs.observed_at).toISOString().slice(0, 10)}
                </td>
                <td className="py-2">
                  {obs.quality_status === "ok" ? (
                    <span className="inline-flex items-center gap-1 font-medium text-[#27764F]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> ok
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-medium text-[#8A5A00]">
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
