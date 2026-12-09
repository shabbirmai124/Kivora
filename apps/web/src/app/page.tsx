import React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  FileText,
  Globe2,
  MapPin,
  ShieldCheck,
  Sparkles,
  ClipboardCheck,
  Users,
  Eye,
  HeartHandshake,
  Leaf,
  LockKeyhole,
  Wrench,
  CalendarCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

const CYCLE_STEPS = [
  { step: "01", title: "Collect Evidence", desc: "Timestamped Open-Meteo forecasts, GloFAS flood discharge, ERA5 history & OpenStreetMap context." },
  { step: "02", title: "Understand Risk", desc: "Transparent Flood, Heat, Storm & Drought indicators combined with facility vulnerability." },
  { step: "03", title: "Recommend Decisions", desc: "Cost-estimated action plans and a source-grounded AI Advisor citing public resilience standards." },
  { step: "04", title: "Execute Actions", desc: "Role-based organization workspace with task ownership, deadlines, and evidence tracking." },
  { step: "05", title: "Verify Impact", desc: "Downloadable PDF & CSV resilience reports with full provider attribution and audit logs." },
];

const PLANS = [
  { name: "Explorer", price: "Free", target: "Individuals & initial testing", features: ["1 location", "Live hazard indicators", "Basic checklist"] },
  { name: "Business", price: "$19/mo", target: "Small businesses & shops", features: ["Up to 5 properties", "Source-grounded AI Advisor", "PDF & CSV reports"], highlighted: true },
  { name: "Professional", price: "$59/mo", target: "Property managers", features: ["Up to 25 properties", "Team RBAC & action tracking", "Audit logs & exports"] },
  { name: "Organization", price: "$199/mo", target: "Institutions & NGOs", features: ["100+ properties", "Multi-team governance", "Priority onboarding"] },
];

const VALUES = [
  { icon: HeartHandshake, title: "Human impact", description: "Build tools that help people protect the places and livelihoods they depend on." },
  { icon: Eye, title: "Scientific integrity", description: "Show the evidence, explain uncertainty, and never invent environmental facts." },
  { icon: Users, title: "Accessibility", description: "Make complex information clear and useful for teams of different sizes." },
  { icon: LockKeyhole, title: "Responsibility", description: "Treat organizational data with care and make decisions traceable." },
];

const CAPABILITIES = [
  { icon: MapPin, title: "RiskMap & property portfolio", description: "Register facilities by address or coordinates, record building characteristics, and explore your organization’s sites on a map." },
  { icon: Activity, title: "Multi-hazard assessments", description: "Review flood, heat, storm, and drought indicators with available evidence, data sources, and uncertainty notes." },
  { icon: Wrench, title: "Action planning", description: "Turn findings into prioritized tasks with due dates, cost ranges, owners, and completion notes." },
  { icon: CalendarCheck, title: "Inspection records", description: "Schedule site checks, record findings, and keep the next due date visible to your team." },
  { icon: ClipboardCheck, title: "Reports & evidence", description: "Create assessment exports and keep a record of the observations and actions behind decisions." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <BrandLogo />
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#cycle" className="hover:text-emerald-700">Intelligence Cycle</a>
            <a href="#data" className="hover:text-emerald-700">Data &amp; trust</a>
            <a href="#pricing" className="hover:text-emerald-700">Plans</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
            >
              Launch Workspace <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="border-b border-slate-200 bg-[#f5f7f6] py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16 lg:px-8">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 shadow-sm">
                <Globe2 className="h-3.5 w-3.5" /> Climate resilience workspace
              </div>
              <p className="mt-7 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">Changing the Future Is Our Mission.</p>
              <h1 className="mt-3 text-[2.65rem] font-semibold leading-[1.08] tracking-[-0.045em] text-slate-950 sm:text-6xl">
                Make resilience part of the work.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-slate-600 sm:text-lg">
                Bring site context, environmental indicators, and practical follow-up into one clear workspace for property teams.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/register" className="inline-flex items-center gap-2 rounded-md bg-emerald-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-950">
                  Create a workspace <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/login" className="rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50">Sign in</Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-200 pt-5 text-xs text-slate-500">
                <span>Evidence with source notes</span><span>Workspaces for site teams</span><span>Clear limits and uncertainty</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[650px]">
              <div className="absolute -inset-5 -z-10 rounded-[2rem] bg-emerald-100/70 blur-2xl" />
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_28px_80px_-36px_rgba(15,23,42,0.38)]">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                  <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-700"/><span className="text-xs font-semibold text-slate-800">Portfolio overview</span></div>
                  <span className="rounded bg-slate-100 px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-slate-500">Illustrative preview</span>
                </div>
                <div className="grid gap-5 p-5 sm:grid-cols-[1.2fr_0.8fr] sm:p-6">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div><p className="text-[11px] font-medium text-slate-500">PROPERTY PROFILE</p><p className="mt-1 text-base font-semibold text-slate-900">North site</p><p className="mt-1 text-xs text-slate-500">Building details and location context</p></div>
                      <span className="rounded-full border border-slate-200 px-2.5 py-1 text-[10px] font-medium text-slate-600">Sample view</span>
                    </div>
                    <div className="mt-5 rounded-lg border border-slate-200 bg-[#f8faf9] p-4">
                      <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-800">Assessment evidence</span><span className="text-[10px] text-slate-500">Source details</span></div>
                      <div className="mt-4 space-y-3">
                        {["Flood context", "Heat conditions", "Wind indicators"].map((item, index) => <div key={item} className="flex items-center gap-3"><span className={`h-2 w-2 rounded-full ${index === 1 ? "bg-amber-500" : "bg-emerald-700"}`} /><span className="flex-1 text-xs text-slate-700">{item}</span><span className="text-[10px] text-slate-500">{index === 1 ? "Review" : "Available"}</span></div>)}
                      </div>
                    </div>
                    <p className="mt-3 text-[10px] leading-4 text-slate-500">Illustrative UI only. Values and property details are not live environmental data.</p>
                  </div>
                  <div className="space-y-3">
                    <div className="rounded-lg bg-emerald-950 p-4 text-white"><p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-200">Next step</p><p className="mt-2 text-sm font-semibold">Turn findings into assigned work</p><div className="mt-4 h-px bg-white/15"/><p className="mt-3 text-[11px] leading-5 text-emerald-100/80">Set an owner, due date, and completion note for each action.</p></div>
                    <div className="rounded-lg border border-slate-200 p-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Recent activity</p><p className="mt-2 text-xs font-medium text-slate-800">Assessment reviewed</p><p className="mt-1 text-[10px] text-slate-500">Source and confidence details available</p><div className="mt-3 flex items-center gap-2 text-[10px] font-medium text-emerald-800"><ShieldCheck className="h-3.5 w-3.5"/>Traceable workspace record</div></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="cycle" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Built around an auditable 5-stage operational cycle
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Risk context should lead to useful next steps. Kivora connects available evidence with prioritized
              actions, team ownership, and documented progress.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {CYCLE_STEPS.map((item) => (
              <div key={item.step} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="text-xs font-bold tracking-wider text-emerald-700">STAGE {item.step}</div>
                <h3 className="mt-1.5 text-base font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-b border-slate-200 bg-white py-14">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Our mission</p>
              <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight text-slate-950">Make resilience planning clearer, more practical, and easier to act on.</h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">Environmental challenges can put homes, workplaces, and essential services under pressure. Kivora’s mission is to make useful environmental intelligence and preparedness tools more accessible, so organizations can understand their situation and make better-informed decisions.</p>
            </div>
            <div className="rounded-2xl bg-emerald-950 p-6 text-white shadow-xl shadow-emerald-950/10">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300"><Leaf className="h-4 w-4" /> The Kivora principle</div>
              <p className="mt-4 text-2xl font-semibold leading-snug">Don’t just identify problems. Enable people to work through them.</p>
              <p className="mt-4 text-xs leading-6 text-emerald-100/75">A planning workspace can support decisions, but it cannot replace local expertise or official emergency guidance.</p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Designed for real work</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950 sm:text-3xl">One workspace from site context to completed action</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Start with property and business teams managing several facilities. Keep evidence, responsibility, and progress connected.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITIES.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="inline-flex rounded-xl bg-emerald-50 p-2.5 text-emerald-800"><Icon className="h-5 w-5" /></span>
                <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-slate-200 bg-slate-100/70 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">What guides us</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-950 sm:text-3xl">Trust is part of the product</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {VALUES.map(({ icon: Icon, title, description }) => (
                <article key={title} className="rounded-xl border border-slate-200 bg-white p-5">
                  <Icon className="h-5 w-5 text-emerald-700" />
                  <h3 className="mt-3 text-sm font-semibold text-slate-900">{title}</h3>
                  <p className="mt-2 text-xs leading-5 text-slate-600">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="data" className="border-y border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-6 md:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <MapPin className="h-6 w-6 text-emerald-700" />
                <h3 className="mt-3 font-semibold text-slate-900">Interactive RiskMap</h3>
                <p className="mt-1 text-xs text-slate-600">
                  Find a place with OpenStreetMap search or set its coordinates on the map.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <Activity className="h-6 w-6 text-emerald-700" />
                <h3 className="mt-3 font-semibold text-slate-900">Source-linked observations</h3>
                <p className="mt-1 text-xs leading-5 text-slate-600">
                  Assessment records link each provider, unit, timestamp, quality, and uncertainty. Open-Meteo data attribution is shown with the source details.
                </p>
                <a href="https://open-meteo.com/en/license" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-[11px] font-semibold text-emerald-800 underline underline-offset-2">Open-Meteo data license ↗</a>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <Sparkles className="h-6 w-6 text-emerald-700" />
                <h3 className="mt-3 font-semibold text-slate-900">Grounded AI Advisor</h3>
                <p className="mt-1 text-xs text-slate-600">
                  Ask for help interpreting an assessment and see the public guidance sources used in the answer.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <FileText className="h-6 w-6 text-emerald-700" />
                <h3 className="mt-3 font-semibold text-slate-900">PDF &amp; CSV Reports</h3>
                <p className="mt-1 text-xs text-slate-600">
                  Export available assessment and action information for internal review and planning.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Global B2B SaaS Tiers</h2>
            <p className="mt-2 text-xs text-slate-500">
              Proposed launch pricing hypotheses for commercial validation across SMBs, property managers, and institutions.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl border p-6 ${
                  plan.highlighted
                    ? "border-emerald-600 bg-white ring-2 ring-emerald-100 shadow-md"
                    : "border-slate-200 bg-white shadow-sm"
                }`}
              >
                <div className="text-sm font-semibold text-emerald-700">{plan.name}</div>
                <div className="mt-2 text-2xl font-bold text-slate-900">{plan.price}</div>
                <div className="mt-1 text-xs text-slate-500">{plan.target}</div>
                <ul className="mt-5 space-y-2 text-xs text-slate-700">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            <span>Kivora provides planning support; it is not an emergency warning service.</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Made by Md Shabbir Mia</span>
            <a href="mailto:shabbirmia520@gmail.com" className="font-medium text-emerald-800 hover:underline">shabbirmia520@gmail.com</a>
            <span>&copy; {new Date().getFullYear()} Kivora</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
