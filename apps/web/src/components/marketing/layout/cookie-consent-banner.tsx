"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

const CONSENT_KEY = "kivora_cookie_notice_v1";

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(false);
    }
  }, []);

  function saveChoice(choice: "essential" | "acknowledged") {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // Ignore storage error
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Privacy and cookie notice"
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-2xl rounded-xl border border-[#DFE7E0] bg-white p-4 shadow-[0_18px_40px_-16px_rgba(11,48,42,0.22)]"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-[#16231E]">
          Kivora uses essential browser storage strictly for workspace authentication and UI preferences—no invasive third-party advertising trackers.{" "}
          <Link href="/cookies" className="font-semibold text-[#245D4D] underline">
            Cookie Notice
          </Link>
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => saveChoice("essential")}
            className="rounded-md border border-[#DFE7E0] bg-white px-3 py-1.5 text-xs font-medium text-[#16231E] hover:bg-[#F2F6F1]"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => saveChoice("acknowledged")}
            className="rounded-md bg-[#0B302A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#245D4D]"
          >
            Acknowledge
          </button>
        </div>
      </div>
    </div>
  );
}
