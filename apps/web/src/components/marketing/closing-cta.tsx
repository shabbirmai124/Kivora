import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function ClosingCta({
  title = "Bring measurable environmental resilience into daily facility operations",
  description = "Schedule a guided walkthrough for your portfolio or launch a workspace directly to evaluate live site data.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-[#18483E] bg-[#0B302A] p-8 text-white sm:p-12 lg:flex lg:items-center lg:justify-between lg:gap-10 kivora-grid-surface">
          {/* Rotating Ambient Orbital Watermark */}
          <svg
            viewBox="0 0 260 260"
            aria-hidden="true"
            className="animate-kivora-orbit-cw pointer-events-none absolute -right-14 -top-14 h-72 w-72 opacity-20"
          >
            <circle cx="130" cy="130" r="118" fill="none" stroke="#BBD8C4" strokeWidth="1" strokeDasharray="6 8" />
            <circle cx="130" cy="130" r="88" fill="none" stroke="#BBD8C4" strokeWidth="1" strokeDasharray="16 12" />
            <circle cx="130" cy="12" r="4" fill="#BBD8C4" />
          </svg>

          <div className="relative z-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
              Changing the Future Is Our Mission.
            </p>
            <h2 className="mt-2.5 font-display text-2xl font-bold tracking-tight sm:text-3xl text-balance">
              {title}
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/80">{description}</p>
          </div>
          <div className="relative z-10 mt-6 flex shrink-0 flex-wrap items-center gap-3 lg:mt-0">
            <Link
              href="/request-demo"
              className="kivora-btn-sheen inline-flex items-center gap-2 rounded-lg bg-[#BBD8C4] px-5 py-3 text-sm font-semibold text-[#0B302A] transition hover:-translate-y-0.5 hover:bg-white whitespace-nowrap"
            >
              Request a Demo <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className="rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10 whitespace-nowrap"
            >
              Launch Workspace
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
