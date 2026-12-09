import React from "react";

interface LogoMarkProps {
  className?: string;
  tone?: "light" | "dark" | "pine";
}

/**
 * Original geometric Kivora emblem: forward-ascending architectural ridge and horizon layers
 * symbolizing environmental resilience, protection, and directional progress.
 */
export function LogoMark({ className = "h-9 w-9", tone = "pine" }: LogoMarkProps) {
  const containerBg =
    tone === "dark"
      ? "bg-[#245D4D] text-[#FFFFFF] border border-[#BBD8C4]/30"
      : tone === "light"
      ? "bg-[#0B302A] text-[#FFFFFF] border border-[#0B302A]"
      : "bg-[#0B302A] text-[#FFFFFF] border border-[#245D4D]/40";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-lg ${containerBg} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 28 28" className="h-[62%] w-[62%]" fill="none">
        <path
          d="M5 20V8.5L12.5 5L22 9.5V16.5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5 17.5L11.5 12L15.5 15.5L23 9.5"
          stroke="#BBD8C4"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5 22.5H23"
          stroke="currentColor"
          strokeOpacity="0.6"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
