"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { NavGroup } from "@/design-system/navigation";

interface NavigationDropdownProps {
  group: NavGroup;
  pathname: string;
  onClose: () => void;
}

export function NavigationDropdown({ group, pathname, onClose }: NavigationDropdownProps) {
  return (
    <div
      role="region"
      aria-label={`${group.label} navigation`}
      className="absolute left-0 top-full z-40 mt-2 w-[560px] rounded-xl border border-[#DFE7E0] bg-white p-5 shadow-[0_24px_48px_-16px_rgba(11,48,42,0.18)]"
    >
      <div className="mb-3 flex items-center justify-between border-b border-[#DFE7E0] pb-2.5">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#64736B]">
          {group.label}
        </span>
        <Link
          href={group.href}
          onClick={onClose}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#245D4D] hover:text-[#0B302A]"
        >
          Explore {group.label} <ArrowRight className="h-3.5 w-3.5" />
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
              className={`rounded-lg border p-3 transition ${
                active
                  ? "border-[#245D4D] bg-[#F2F6F1]"
                  : "border-transparent hover:border-[#DFE7E0] hover:bg-[#F2F6F1]/70"
              }`}
            >
              <div className="text-xs font-semibold text-[#0B302A]">{item.label}</div>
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
