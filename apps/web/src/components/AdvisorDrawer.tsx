"use client";

import React, { useState } from "react";
import { BookOpen, Send, Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { AdvisorAnswerResponse } from "@/lib/types";

const SAMPLE_QUESTIONS = [
  "How should we protect ground inventory and electrical systems against flooding?",
  "What heat and power continuity steps have the strongest evidence for this building?",
  "What should our team prioritize this week?",
];

export function AdvisorDrawer({ propertyId }: { propertyId: string }) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AdvisorAnswerResponse | null>(null);

  async function submitQuestion(text: string) {
    const clean = text.trim();
    if (clean.length < 3) return;
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch<AdvisorAnswerResponse>(
        `/properties/${propertyId}/advisor/ask`,
        {
          method: "POST",
          body: JSON.stringify({ question: clean }),
        }
      );
      setResult(response);
      setQuestion("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Advisor request failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Kivora AI Advisor (Source-Grounded)</h3>
            <p className="text-xs text-slate-500">
              Cites measured property assessments and verified UNDRR, WHO, FEMA, and IPCC guidance.
            </p>
          </div>
        </div>
        {result ? (
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
            Mode: {result.synthesis_mode}
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {SAMPLE_QUESTIONS.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => submitQuestion(sample)}
            disabled={loading}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 disabled:opacity-50"
          >
            {sample}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitQuestion(question);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about risks, drainage, heat resilience, or action priorities..."
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
        />
        <button
          type="submit"
          disabled={loading || question.trim().length < 3}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {loading ? "Analyzing..." : "Ask"}
        </button>
      </form>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>
      ) : null}

      {result ? (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="whitespace-pre-line text-sm leading-relaxed text-slate-800">{result.answer}</div>

          {result.citations.length > 0 ? (
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
                Referenced Guidance Sources
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {result.citations.map((cite) => (
                  <a
                    key={cite.source_id}
                    href={cite.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs transition hover:border-emerald-400"
                  >
                    <div className="font-mono text-[10px] font-semibold text-emerald-700">
                      [{cite.source_id}]
                    </div>
                    <div className="mt-0.5 font-medium text-slate-900">{cite.title}</div>
                    <div className="text-[11px] text-slate-500">{cite.organization}</div>
                  </a>
                ))}
              </div>
            </div>
          ) : null}

          <p className="text-[11px] text-slate-500">{result.disclaimer}</p>
        </div>
      ) : null}
    </div>
  );
}
