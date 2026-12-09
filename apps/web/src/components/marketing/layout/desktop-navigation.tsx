"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { MARKETING_NAV_GROUPS } from "@/design-system/navigation";
import { NavigationDropdown } from "./navigation-dropdown";

type OpenMode = "hover" | "click" | null;

export function DesktopNavigation() {
  const pathname = usePathname();
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);
  const [openMode, setOpenMode] = useState<OpenMode>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setOpenGroupId(null);
    setOpenMode(null);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenGroupId(null);
        setOpenMode(null);
      }
    }
    function onPointerDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenGroupId(null);
        setOpenMode(null);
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

  function clearTimer() {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function handleMouseEnter(id: string) {
    clearTimer();
    setOpenGroupId(id);
    setOpenMode((prevMode) => (prevMode === "click" && openGroupId === id ? "click" : "hover"));
  }

  function handleMouseLeave() {
    if (openMode === "click") return;
    clearTimer();
    closeTimerRef.current = setTimeout(() => {
      setOpenGroupId(null);
      setOpenMode(null);
    }, 180);
  }

  function handleButtonClick(id: string) {
    clearTimer();
    if (openGroupId === id && openMode === "click") {
      setOpenGroupId(null);
      setOpenMode(null);
      return;
    }
    setOpenGroupId(id);
    setOpenMode("click");
  }

  function closeMenu() {
    clearTimer();
    setOpenGroupId(null);
    setOpenMode(null);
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
        const alignRight = group.id === "company" || group.id === "resources" || group.id === "data";

        return (
          <div
            key={group.id}
            className="relative"
            onMouseEnter={() => handleMouseEnter(group.id)}
            onMouseLeave={handleMouseLeave}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-haspopup="true"
              onClick={() => handleButtonClick(group.id)}
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-all duration-150 ${
                isOpen
                  ? "bg-[#0B302A] text-white shadow-sm"
                  : isCurrentSection
                    ? "bg-[#F2F6F1] text-[#0B302A] font-semibold"
                    : "text-[#16231E] hover:bg-[#F2F6F1] hover:text-[#0B302A]"
              }`}
            >
              <span>{group.label}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-[#BBD8C4]" : "text-[#64736B]"
                }`}
              />
            </button>

            {isOpen ? (
              <NavigationDropdown
                group={group}
                pathname={pathname}
                alignRight={alignRight}
                onClose={closeMenu}
              />
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}
