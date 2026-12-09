import React from "react";

const TIER_STYLES: Record<string, string> = {
  high: "bg-red-100 text-red-800 border-red-200",
  elevated: "bg-amber-100 text-amber-800 border-amber-200",
  moderate: "bg-sky-100 text-sky-800 border-sky-200",
  low: "bg-emerald-100 text-emerald-800 border-emerald-200",
  unassessed: "bg-slate-100 text-slate-600 border-slate-200",
  critical: "bg-red-100 text-red-800 border-red-200",
  medium: "bg-sky-100 text-sky-800 border-sky-200",
};

export function tierColorHex(tier: string): string {
  switch (tier) {
    case "high":
      return "#dc2626";
    case "elevated":
      return "#d97706";
    case "moderate":
      return "#0284c7";
    case "low":
      return "#059669";
    default:
      return "#64748b";
  }
}

export function RiskBadge({
  tier,
  score,
}: {
  tier: string;
  score?: number | null;
}) {
  const key = tier.toLowerCase();
  const classes = TIER_STYLES[key] || TIER_STYLES.unassessed;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${classes}`}
    >
      {tier.replace("_", " ")}
      {typeof score === "number" ? <span className="opacity-75">({score.toFixed(0)})</span> : null}
    </span>
  );
}
