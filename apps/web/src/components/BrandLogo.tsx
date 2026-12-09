import React from "react";

export function BrandLogo({ dark = false }: { dark?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.1">
          <path d="M12 3L4 7v6c0 5 3.4 8.5 8 9.8 4.6-1.3 8-4.8 8-9.8V7l-8-4z" />
          <path d="M8 13l2.5-2.5 2.5 2.5L16 9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="leading-tight">
        <span className={`block text-base font-bold tracking-wider ${dark ? "text-white" : "text-slate-900"}`}>
          KIVORA
        </span>
        <span className={`block text-[10px] font-medium tracking-wide ${dark ? "text-emerald-300" : "text-emerald-700"}`}>
          CLIMATE INTELLIGENCE
        </span>
      </div>
    </div>
  );
}
