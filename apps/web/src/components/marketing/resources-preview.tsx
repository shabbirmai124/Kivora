import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { RESOURCE_ARTICLES } from "@/content/resources";
import { SectionHeading } from "./section-heading";

const ONBOARDING_STEPS = [
  "Register an account and organization",
  "Configure currency, country & team roles",
  "Add facilities via address or RiskMap pin",
  "Inspect retrieved environmental observations",
  "Execute flood, heat, storm & drought assessments",
  "Assign prioritized actions with due dates",
  "Record completion notes & site inspections",
  "Download PDF & CSV resilience evidence",
];

const PLANS = [
  {
    name: "Starter",
    audience: "Initial single-site testing",
    limits: "1 location · Live environmental checks · Core action checklist",
    cta: "Launch Starter",
    href: "/register",
  },
  {
    name: "Business",
    audience: "Shops, clinics & single offices",
    limits: "Up to 5 properties · Grounded AI Advisor · PDF & CSV exports",
    cta: "Create Workspace",
    href: "/register",
  },
  {
    name: "Professional",
    audience: "Property & warehouse portfolios",
    limits: "Up to 25 properties · Multi-role RBAC · Inspections & maintenance",
    cta: "Request Pilot Pricing",
    href: "/request-demo",
  },
  {
    name: "Enterprise",
    audience: "Institutions, logistics & NGOs",
    limits: "Custom property volume · Onboarding workshop · Dedicated support",
    cta: "Request Custom Quote",
    href: "/request-demo",
  },
];

export function ResourcesPreview() {
  const featured = RESOURCE_ARTICLES.slice(0, 3);

  return (
    <section className="border-b border-[#DFE7E0] bg-white py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Resources Preview */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Resource & Research Centre"
              title="Practical preparedness guides and data methodology briefings"
            />
            <Link
              href="/resources"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B302A] hover:text-[#245D4D]"
            >
              Browse Resource Centre <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {featured.map((art) => (
              <Link
                key={art.slug}
                href={`/resources/${art.collection}/${art.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-[#DFE7E0] bg-[#F2F6F1]/50 p-6 transition hover:border-[#245D4D] hover:bg-white"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#245D4D]">
                    <span>{art.category}</span>
                    <span className="font-mono text-[#64736B]">{art.publishedAt}</span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-[#0B302A] group-hover:text-[#245D4D]">
                    {art.title}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[#64736B]">{art.summary}</p>
                </div>
                <div className="mt-5 text-xs font-semibold text-[#0B302A]">
                  Read {art.collection.slice(0, -1)} &rarr;
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Onboarding + Plans */}
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="rounded-xl border border-[#DFE7E0] bg-[#0B302A] p-6 text-white sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BBD8C4]">
              Customer Onboarding
            </p>
            <h3 className="mt-2 font-display text-xl font-bold">
              From workspace signup to exported resilience proof
            </h3>
            <ol className="mt-5 space-y-2.5 text-xs text-white/85">
              {ONBOARDING_STEPS.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="font-mono font-semibold text-[#BBD8C4] tabular-nums">
                    0{i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <SectionHeading
              eyebrow="Plans & Pilot Onboarding"
              title="Structured deployment options for teams of any size"
              description="Final commercial pricing is tailored during pilot onboarding based on portfolio volume and organization requirements."
            />
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className="flex flex-col justify-between rounded-xl border border-[#DFE7E0] bg-[#F2F6F1]/50 p-5"
                >
                  <div>
                    <div className="text-sm font-bold text-[#0B302A]">{plan.name}</div>
                    <div className="mt-0.5 text-xs font-medium text-[#245D4D]">{plan.audience}</div>
                    <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-[#64736B]">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#27764F]" />
                      <span>{plan.limits}</span>
                    </p>
                  </div>
                  <Link
                    href={plan.href}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0B302A] hover:text-[#245D4D]"
                  >
                    {plan.cta} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
