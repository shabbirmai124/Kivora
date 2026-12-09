"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { MARKETING_NAV_GROUPS } from "@/design-system/navigation";
import { NavigationDropdown } from "./navigation-dropdown";

export function DesktopNavigation() {
  const pathname = usePathname();
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setOpenGroupId(null);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenGroupId(null);
      }
    }
    function onPointerDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenGroupId(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  function openMenu(id: string) {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpenGroupId(id);
  }

  function scheduleClose() {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setOpenGroupId(null);
    }, 140);
  }

  return (
    <nav
      ref={containerRef}
      aria-label="Primary corporate navigation"
      className="hidden items-center gap-0.5 md:flex"
    >
      {MARKETING_NAV_GROUPS.map((group) => {
        const isOpen = openGroupId === group.id;
        const isCurrentSection =
          pathname === group.href ||
          group.items.some((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
        const alignRight = group.id === "resources" || group.id === "company";

        return (
          <div
            key={group.id}
            className="relative"
            onMouseEnter={() => openMenu(group.id)}
            onMouseLeave={scheduleClose}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenGroupId((prev) => (prev === group.id ? null : group.id))}
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-all duration-150 ${
                isOpen || isCurrentSection
                  ? "bg-[#F2F6F1] text-[#0B302A] font-semibold"
                  : "text-[#16231E] hover:bg-[#F2F6F1] hover:text-[#0B302A]"
              }`}
            >
              <span>{group.label}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#64736B] transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-[#0B302A]" : ""
                }`}
              />
            </button>

            {isOpen ? (
              <NavigationDropdown
                group={group}
                pathname={pathname}
                alignRight={alignRight}
                onClose={() => setOpenGroupId(null)}
              />
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}
