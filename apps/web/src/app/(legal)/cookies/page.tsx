import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { buildMarketingMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMarketingMetadata({
  title: "Cookie & Browser Storage Policy — Kivora Legal & Trust Center",
  description:
    "Exact inventory of essential browser storage used by Kivora with zero advertising or third-party behavioral tracking.",
  path: "/cookies",
});

const STORAGE_KEYS = [
  {
    key: "kivora_session",
    type: "Essential Authentication",
    storage: "HttpOnly; Secure; SameSite=None Cookie",
    purpose: "Maintains your authenticated workspace session via a cryptographic server-side session record without exposing tokens to page scripts.",
    retention: "Cleared immediately upon Sign Out or session expiration",
  },
  {
    key: "In-Memory Session Context",
    type: "Essential Session Context",
    storage: "Browser Memory (RAM)",
    purpose: "Holds active organization name, user profile, and RBAC role during navigation without storing raw session tokens in localStorage.",
    retention: "Cleared on tab close or Sign Out",
  },
  {
    key: "kivora_cookie_notice_v1",
    type: "UI Preference",
    storage: "localStorage",
    purpose: "Remembers whether you acknowledged or dismissed the bottom essential-storage notice banner.",
    retention: "Persistent until cleared in browser settings",
  },
  {
    key: "kivora_announcement_dismissed_v1",
    type: "UI Preference",
    storage: "localStorage",
    purpose: "Remembers dismissal of the non-critical top release announcement banner.",
    retention: "Persistent until cleared in browser settings",
  },
];

export default function CookiesPage() {
  return (
    <article className="rounded-xl border border-[#DFE7E0] bg-white p-6 sm:p-10 space-y-8">
      <header className="border-b border-[#DFE7E0] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#245D4D]">
            Browser Storage Transparency
          </span>
          <span className="font-mono text-xs text-[#64736B]">Updated Dec 9, 2026</span>
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B302A] sm:text-4xl">
          Cookie &amp; Browser Storage Policy
        </h1>
        <p className="mt-3 text-sm leading-7 text-[#64736B]">
          Kivora operates without cross-site advertising cookies, behavioral fingerprinting, or third-party marketing pixels. Browser storage is restricted strictly to essential workspace authentication and basic interface preference memory.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#0B302A]">1. Exact Browser Storage Inventory</h2>
        <div className="overflow-x-auto rounded-lg border border-[#DFE7E0]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#DFE7E0] bg-[#F2F6F1] text-[#0B302A]">
              <tr>
                <th className="px-4 py-3 font-semibold">Storage Key</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Mechanism</th>
                <th className="px-4 py-3 font-semibold">Purpose</th>
                <th className="px-4 py-3 font-semibold">Lifecycle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE7E0] text-[#64736B]">
              {STORAGE_KEYS.map((item) => (
                <tr key={item.key}>
                  <td className="px-4 py-3 font-mono font-semibold text-[#0B302A]">{item.key}</td>
                  <td className="px-4 py-3">{item.type}</td>
                  <td className="px-4 py-3 font-mono">{item.storage}</td>
                  <td className="px-4 py-3">{item.purpose}</td>
                  <td className="px-4 py-3">{item.retention}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3 text-sm leading-7 text-[#64736B]">
        <h2 className="font-display text-xl font-bold text-[#0B302A]">2. Managing or Clearing Browser Storage</h2>
        <p>
          You can inspect or clear browser storage anytime through your browser developer tools or privacy settings, or by clicking <strong>Sign Out</strong> inside the workspace sidebar to purge session credentials immediately. Clearing UI preference keys simply restores initial notice banners.
        </p>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#BBD8C4] bg-[#F2F6F1] p-5 text-xs">
        <div className="flex items-center gap-2 font-semibold text-[#0B302A]">
          <ShieldCheck className="h-4 w-4 text-[#245D4D]" />
          <span>Full privacy and data-handling practices are documented in our Privacy Policy.</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/privacy" className="font-semibold text-[#245D4D] underline">
            Privacy Policy
          </Link>
          <Link href="/terms" className="font-semibold text-[#245D4D] underline">
            Terms &amp; Conditions
          </Link>
        </div>
      </div>
    </article>
  );
}
