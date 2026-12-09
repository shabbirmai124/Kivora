import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { BrandLockup } from "@/components/brand/brand-lockup";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F2F6F1] px-4 py-12 text-[#16231E]">
      <div className="mx-auto w-full max-w-2xl">
        <BrandLockup href="/" />
      </div>

      <main className="mx-auto my-12 w-full max-w-2xl rounded-xl border border-[#DFE7E0] bg-white p-8 sm:p-10">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#245D4D]">
          <Compass className="h-4 w-4" /> Page not found (404)
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0B302A]">
          This route is not part of the Kivora directory
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#64736B]">
          The page you requested may have moved or does not exist. Explore our platform documentation or return to the homepage.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B302A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#245D4D]"
          >
            <ArrowLeft className="h-4 w-4" /> Return to Homepage
          </Link>
          <Link
            href="/platform"
            className="rounded-lg border border-[#DFE7E0] bg-white px-4 py-2.5 text-sm font-semibold text-[#16231E] hover:bg-[#F2F6F1]"
          >
            Explore Platform
          </Link>
          <Link
            href="/contact"
            className="rounded-lg border border-[#DFE7E0] bg-white px-4 py-2.5 text-sm font-semibold text-[#16231E] hover:bg-[#F2F6F1]"
          >
            Contact Support
          </Link>
        </div>
      </main>

      <div className="mx-auto w-full max-w-2xl text-xs text-[#64736B]">
        Kivora — Changing the Future Is Our Mission.
      </div>
    </div>
  );
}
