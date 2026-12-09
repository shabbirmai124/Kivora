"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F2F6F1] px-4 py-12 text-[#16231E]">
      <div className="w-full max-w-lg rounded-xl border border-[#DFE7E0] bg-white p-8">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#C64D4D]">
          <AlertTriangle className="h-4 w-4" /> Application error
        </div>
        <h1 className="mt-3 font-display text-2xl font-bold text-[#0B302A]">
          Something interrupted this view
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#64736B]">
          {error.message || "An unexpected error occurred while rendering this route."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B302A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#245D4D]"
          >
            <RotateCcw className="h-4 w-4" /> Try again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-[#DFE7E0] bg-white px-4 py-2.5 text-sm font-semibold text-[#16231E] hover:bg-[#F2F6F1]"
          >
            Return to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
