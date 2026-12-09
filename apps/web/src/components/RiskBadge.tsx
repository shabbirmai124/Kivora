import React from "react";

const TIER_STYLES: Record<string, string> = {
  high: "bg-[#FDF2F2] text-[#9E2A2B] border-[#F3C6C6]",
  elevated: "bg-[#FEF8EC] text-[#8A5A00] border-[#EED39B]",
  moderate: "bg-[#EFF6FB] text-[#22567A] border-[#BFD9EB]",
  low: "bg-[#EEF6F1] text-[#1E5C3D] border-[#BBD8C4]",
  unassessed: "bg-[#F2F6F1] text-[#4E5C54] border-[#DFE7E0]",
  critical: "bg-[#FDF2F2] text-[#9E2A2B] border-[#F3C6C6]",
  medium: "bg-[#EFF6FB] text-[#22567A] border-[#BFD9EB]",
};

export function tierColorHex(tier: string): string {
  switch (tier) {
    case "high":
    case "critical":
      return "#C64D4D";
    case "elevated":
      return "#DDA94F";
    case "moderate":
    case "medium":
      return "#3679A8";
    case "low":
      return "#27764F";
    default:
      return "#64736B";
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
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.04em] tabular-nums ${classes}`}
    >
      {tier.replace(/_/g, " ")}
      {typeof score === "number" ? <span className="font-mono font-medium opacity-85">{score.toFixed(0)}</span> : null}
    </span>
  );
}
