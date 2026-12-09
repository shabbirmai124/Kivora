"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { MARKETING_NAV_GROUPS } from "@/design-system/navigation";
import { BrandLockup } from "@/components/brand/brand-lockup";

export function MobileNavigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>("platform");

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={open}
        className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#DFE7E0] bg-white text-[#16231E] hover:bg-[#F2F6F1]"
      >
        <Menu className="h-5 w-5" />
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-white" role="dialog" aria-modal="true" aria-label="Mobile menu">
          <div className="flex items-center justify-between border-b border-[#DFE7E0] px-4 py-3.5">
            <BrandLockup href="/" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#DFE7E0] text-[#16231E]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            <div className="space-y-2">
              {MARKETING_NAV_GROUPS.map((group) => {
                const expanded = expandedGroup === group.id;
                return (
                  <div key={group.id} className="rounded-lg border border-[#DFE7E0]">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setExpandedGroup(expanded ? null : group.id)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-[#0B302A]"
                    >
                      <span>{group.label}</span>
                      <ChevronDown className={`h-4 w-4 text-[#64736B] transition ${expanded ? "rotate-180" : ""}`} />
                    </button>
                    {expanded ? (
                      <div className="border-t border-[#DFE7E0] bg-[#F2F6F1]/50 px-3 py-2 space-y-1">
                        {group.items.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className="block rounded-md px-2.5 py-2 text-sm text-[#16231E] hover:bg-white"
                          >
                            <div className="font-medium text-[#0B302A]">{item.label}</div>
                            {item.description ? (
                              <div className="mt-0.5 text-xs text-[#64736B]">{item.description}</div>
                            ) : null}
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[#DFE7E0] bg-[#F2F6F1] p-4 space-y-2.5">
            <Link
              href="/request-demo"
              onClick={() => setOpen(false)}
              className="block w-full rounded-lg bg-[#0B302A] px-4 py-3 text-center text-sm font-semibold text-white"
            >
              Request a Demo
            </Link>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-[#DFE7E0] bg-white px-3 py-2.5 text-center text-sm font-medium text-[#16231E]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-[#245D4D] bg-white px-3 py-2.5 text-center text-sm font-semibold text-[#0B302A]"
              >
                Launch Workspace
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
