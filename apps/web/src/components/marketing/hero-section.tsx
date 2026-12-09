import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroOrbitalTelemetry } from "./hero-orbital-telemetry";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-[#DFE7E0] bg-gradient-to-b from-[#F2F6F1] via-[#F7FAF6] to-white py-10 sm:py-14 lg:py-16">
      <div className="mx-auto grid max-w-[1280px] items-center gap-8 px-4 sm:px-6 md:grid-cols-[0.95fr_1.05fr] lg:gap-12 lg:px-8">
        <div className="max-w-xl animate-kivora-fade-up">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#245D4D]">
            Changing the Future Is Our Mission.
          </p>
          <h1 className="mt-3 font-display text-[2.15rem] font-bold leading-[1.08] tracking-[-0.03em] text-[#0B302A] sm:text-[2.75rem] lg:text-[3.25rem] text-balance">
            Turn environmental intelligence into action that protects the future.
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-6 text-[#64736B] sm:text-base">
            Kivora connects environmental information, property vulnerabilities, operational decisions, and measurable resilience actions across dedicated modules for global teams.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/platform"
              className="kivora-btn-sheen group inline-flex items-center gap-2 rounded-lg bg-[#0B302A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#245D4D] whitespace-nowrap"
            >
              <span>Explore Platform Pages</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/request-demo"
              className="rounded-lg border border-[#DFE7E0] bg-white px-5 py-2.5 text-sm font-semibold text-[#0B302A] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#245D4D] whitespace-nowrap"
            >
              Request a Demo
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-3 gap-3 border-t border-[#DFE7E0] pt-4 text-xs text-[#64736B]">
            <div>
              <span className="block font-semibold text-[#0B302A]">Source Provenance</span>
              <span className="mt-0.5 block text-[11px]">Provider, license &amp; timestamp</span>
            </div>
            <div>
              <span className="block font-semibold text-[#0B302A]">Action Tracking</span>
              <span className="mt-0.5 block text-[11px]">Budgets, dates &amp; proof</span>
            </div>
            <div>
              <span className="block font-semibold text-[#0B302A]">Clear Limits</span>
              <span className="mt-0.5 block text-[11px]">Explicit uncertainty notes</span>
            </div>
          </div>
        </div>

        <HeroOrbitalTelemetry />
      </div>
    </section>
  );
}
