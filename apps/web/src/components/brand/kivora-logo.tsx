import React from "react";
import { LogoMark } from "./logo-mark";

interface KivoraLogoProps {
  dark?: boolean;
  compact?: boolean;
  showTagline?: boolean;
}

export function KivoraLogo({ dark = false, compact = false, showTagline = false }: KivoraLogoProps) {
  const textColor = dark ? "text-white" : "text-[#0B302A]";
  const taglineColor = dark ? "text-[#BBD8C4]" : "text-[#245D4D]";

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
      <LogoMark tone={dark ? "dark" : "pine"} className="h-8 w-8" />
      {!compact ? (
        <span className="inline-flex flex-col leading-none">
          <span className={`font-display text-[17px] font-bold tracking-[0.06em] ${textColor}`}>
            KIVORA
          </span>
          {showTagline ? (
            <span className={`mt-1 text-[10px] font-medium tracking-[0.12em] uppercase ${taglineColor}`}>
              Climate Resilience
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
