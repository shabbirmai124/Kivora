"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { NavGroup } from "@/design-system/navigation";

interface NavigationDropdownProps {
  group: NavGroup;
  pathname: string;
  alignRight?: boolean;
  onClose: () => void;
}

export function NavigationDropdown({
  group,
  pathname,
  alignRight = false,
  onClose,
}: NavigationDropdownProps) {
  return (
    <div
      role="region"
      aria-label={`${group.label} navigation`}
      className={`animate-kivora-dropdown absolute top-full z-50 mt-2 w-[520px] max-w-[calc(100vw-2rem)] rounded-xl border border-[#DFE7E0] bg-white p-5 shadow-[0_24px_56px_-16px_rgba(11,48,42,0.24)] ${
        alignRight ? "right-0" : "left-0"
      }`}
    >
      <div className="mb-3 flex items-center justify-between border-b border-[#DFE7E0] pb-2.5">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#64736B]">
          {group.label}
        </span>
        <Link
          href={group.href}
          onClick={onClose}
          className="group inline-flex items-center gap-1 text-xs font-semibold text-[#245D4D] hover:text-[#0B302A]"
        >
          <span>Explore {group.label}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {group.items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`group rounded-lg border p-3 transition-all duration-150 ${
                active
                  ? "border-[#245D4D] bg-[#F2F6F1]"
                  : "border-transparent hover:border-[#DFE7E0] hover:bg-[#F2F6F1]/80"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0B302A]">
                <span>{item.label}</span>
                <ArrowRight className="h-3 w-3 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100 text-[#245D4D]" />
              </div>
              {item.description ? (
                <p className="mt-1 text-[11px] leading-4 text-[#64736B]">{item.description}</p>
              ) : null}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
