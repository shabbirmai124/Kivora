"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";

const STORAGE_KEY = "kivora_announcement_dismissed_v1";

export function AnnouncementBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const dismissed = window.localStorage.getItem(STORAGE_KEY);
      if (!dismissed) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  function dismiss() {
    setVisible(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage failures
    }
  }

  if (!visible) return null;

  return (
    <div className="border-b border-[#18483E] bg-[#0B302A] text-white">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-2 text-xs sm:px-6 lg:px-8">
        <p className="min-w-0 leading-5 text-[#F2F6F1]">
          <span className="font-semibold text-[#BBD8C4]">Platform Update:</span>{" "}
          Source-linked Open-Meteo, GloFAS flood, ERA5 baseline, and OpenStreetMap context are now available in the workspace.{" "}
          <Link href="/data-and-methodology/data-sources" className="font-semibold text-white underline underline-offset-2 hover:text-[#BBD8C4]">
            Review data sources
          </Link>
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss announcement"
          className="shrink-0 rounded p-1 text-[#BBD8C4] hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
