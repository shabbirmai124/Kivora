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
    <div className="rounded-xl border border-[#DFE7E0] bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#BBD8C4] bg-[#EEF6F1] text-[#0B302A]">
            <Sparkles className="h-4 w-4 text-[#245D4D]" />
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold text-[#0B302A]">
              Kivora AI Advisor (Source-Grounded)
            </h3>
            <p className="text-xs text-[#64736B]">
              Cites measured property assessments and verified UNDRR, WHO, FEMA, and IPCC guidance.
            </p>
          </div>
        </div>
        {result ? (
          <span className="rounded border border-[#DFE7E0] bg-[#F2F6F1] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#245D4D]">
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
            className="rounded-lg border border-[#DFE7E0] bg-[#F2F6F1]/70 px-3 py-1.5 text-left text-xs text-[#16231E] transition hover:border-[#245D4D] hover:bg-[#EEF6F1] disabled:opacity-50"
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
          className="flex-1 rounded-lg border border-[#DFE7E0] px-3 py-2 text-sm text-[#16231E] outline-none focus:border-[#245D4D]"
        />
        <button
          type="submit"
          disabled={loading || question.trim().length < 3}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B302A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#245D4D] disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {loading ? "Analyzing..." : "Ask"}
        </button>
      </form>

      {error ? (
        <div role="alert" className="rounded-lg border border-[#F3C6C6] bg-[#FDF2F2] p-3 text-xs text-[#9E2A2B]">
          {error}
        </div>
      ) : null}

      {result ? (
        <div className="animate-kivora-fade-up space-y-4 rounded-xl border border-[#DFE7E0] bg-[#F2F6F1]/60 p-4">
          <div className="whitespace-pre-line text-sm leading-relaxed text-[#16231E]">{result.answer}</div>

          {result.citations.length > 0 ? (
            <div className="space-y-2 border-t border-[#DFE7E0] pt-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B302A]">
                <BookOpen className="h-3.5 w-3.5 text-[#245D4D]" />
                Referenced Guidance Sources
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {result.citations.map((cite) => (
                  <a
                    key={cite.source_id}
                    href={cite.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-[#DFE7E0] bg-white p-2.5 text-xs transition hover:border-[#245D4D]"
                  >
                    <div className="font-mono text-[10px] font-semibold text-[#245D4D]">
                      [{cite.source_id}]
                    </div>
                    <div className="mt-0.5 font-semibold text-[#0B302A]">{cite.title}</div>
                    <div className="text-[11px] text-[#64736B]">{cite.organization}</div>
                  </a>
                ))}
              </div>
            </div>
          ) : null}

          <p className="text-[11px] text-[#64736B]">{result.disclaimer}</p>
        </div>
      ) : null}
    </div>
  );
}
