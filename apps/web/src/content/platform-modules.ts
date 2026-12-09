export interface PlatformModuleSpec {
  slug: string;
  navLabel: string;
  title: string;
  headline: string;
  problem: string;
  beneficiaries: string;
  howItWorks: string;
  userActions: string[];
  requiredInputs: string[];
  outputs: string[];
  limitations: string[];
  connectedModules: Array<{ label: string; href: string }>;
}

export const PLATFORM_MODULES: Record<string, PlatformModuleSpec> = {
  intelligence: {
    slug: "intelligence",
    navLabel: "Climate Intelligence",
    title: "Environmental & Climate Intelligence",
    headline: "Multi-source environmental observations linked to every site.",
    problem:
      "Weather forecasts, historical climate baselines, river discharge models, and local infrastructure maps typically sit in disconnected tools without facility context.",
    beneficiaries: "Operations leads, risk managers, facility engineers, and sustainability coordinators.",
    howItWorks:
      "When an authorized team member triggers an assessment for a facility coordinate, Kivora queries Open-Meteo Forecasts, GloFAS Flood Discharge, ERA5 Historical Baselines, and OpenStreetMap Overpass in real time and records every metric with provider, unit, timestamp, and quality status.",
    userActions: [
      "Trigger a live telemetry refresh on any registered site.",
      "Inspect raw observation tables with exact units and timestamps.",
      "Review 7-day precipitation and temperature forecast trajectories.",
      "Compare observed metrics alongside explicit uncertainty notes.",
    ],
    requiredInputs: [
      "Validated site coordinates (latitude and longitude) or geocoded street address.",
      "Optional building elevation, basement, drainage, and backup power flags.",
    ],
    outputs: [
      "Timestamped observation ledger with provider license attribution.",
      "7-day precipitation and peak temperature chart.",
      "Explicit quality status (`available` or `unavailable`) when an upstream source is unreachable.",
    ],
    limitations: [
      "Gridded forecasts (1–25 km) do not capture hyper-local street drain blockages or parcel-scale micro-topography.",
      "Analytical indicators are for operational planning only and never replace official national weather or civil defense alerts.",
    ],
    connectedModules: [
      { label: "Property Assessments", href: "/platform/assessments" },
      { label: "Global RiskMap", href: "/platform/risk-map" },
      { label: "Data Sources Directory", href: "/data-and-methodology/data-sources" },
    ],
  },
  "risk-map": {
    slug: "risk-map",
    navLabel: "RiskMap",
    title: "Spatial Portfolio RiskMap",
    headline: "Locate facilities, inspect regional exposure, and spot operational gaps spatially.",
    problem:
      "Spreadsheets hide spatial clustering—teams struggle to see which warehouses sit near mapped waterways or lack nearby emergency infrastructure.",
    beneficiaries: "Multi-site property managers, logistics directors, and regional safety officers.",
    howItWorks:
      "Built on MapLibre GL JS and OpenStreetMap vector/raster context, RiskMap renders organization-scoped GeoJSON property pins colored by latest overall assessment tier and allows interactive coordinate picking when registering facilities.",
    userActions: [
      "Pan, zoom, and click site markers to inspect hazard tiers and open actions.",
      "Click directly on the map canvas during property onboarding to capture exact coordinates.",
      "Filter sites by overall tier, flood tier, heat tier, or search by city.",
    ],
    requiredInputs: [
      "Property latitude and longitude (either via OpenStreetMap Nominatim search or manual pin drop).",
    ],
    outputs: [
      "Interactive portfolio GeoJSON overlay scoped strictly to your authenticated organization.",
      "Quick summary popups linking straight to each property workspace.",
    ],
    limitations: [
      "OpenStreetMap vector completeness varies by region; map pins reflect site assessment state rather than live ground sensors.",
    ],
    connectedModules: [
      { label: "Climate Intelligence", href: "/platform/intelligence" },
      { label: "Property Assessments", href: "/platform/assessments" },
    ],
  },
  assessments: {
    slug: "assessments",
    navLabel: "Assessments",
    title: "Structured Multi-Hazard Assessments",
    headline: "Combine environmental hazard data with physical facility vulnerability.",
    problem:
      "Pure climate scores ignore whether a building has a basement, elevated switchgear, poor drainage, or backup generators.",
    beneficiaries: "Facility managers, business owners, insurance/risk coordinators, and NGOs.",
    howItWorks:
      "Kivora evaluates four core hazard pillars—Flood, Extreme Heat, Storm & Wind, and Drought—by combining retrieved environmental telemetry with facility construction parameters and scoring confidence based on data completeness.",
    userActions: [
      "Complete building vulnerability attributes during site creation or updates.",
      "Execute transparent assessments and inspect individual hazard sub-scores.",
      "Review generated Findings and convert elevated conditions into assigned actions.",
    ],
    requiredInputs: [
      "Site coordinates, building type, ground floor elevation (m), basement presence, roof type, drainage condition, backup power status, and critical assets.",
    ],
    outputs: [
      "Normalized 0–100 indicators and Low / Moderate / Elevated / High tiers per hazard.",
      "Confidence rating, summary narrative, uncertainty notes, and automatically generated Findings and recommended Actions.",
    ],
    limitations: [
      "Scores depend on both upstream data availability and the accuracy of user-entered building attributes.",
    ],
    connectedModules: [
      { label: "Action Management", href: "/platform/action-management" },
      { label: "Methodology Center", href: "/data-and-methodology/assessment-methodology" },
    ],
  },
  "action-management": {
    slug: "action-management",
    navLabel: "Action Management",
    title: "Operational Action Planner",
    headline: "Turn hazard findings into prioritized, cost-estimated, verifiable tasks.",
    problem:
      "Risk reports often sit unread in PDF attachments because recommendations lack owners, target budgets, deadlines, and completion evidence.",
    beneficiaries: "Maintenance supervisors, operations teams, site leads, and governance reviewers.",
    howItWorks:
      "Every assessment produces tailored resilience mitigations with priority levels, estimated cost ranges in your organization's currency, target due dates, and source references. Teams can also add custom tasks or promote recorded Findings directly to actions.",
    userActions: [
      "Filter actions across Table, Kanban Board, or Calendar deadlines.",
      "Track statuses across Open, In Progress, Completed, and Deferred.",
      "Record completion evidence notes for internal audit reviews.",
    ],
    requiredInputs: [
      "Generated assessment recommendations or custom user-created tasks with priority and target property.",
    ],
    outputs: [
      "Prioritized organizational backlog, overdue indicators, and auditable completion history.",
    ],
    limitations: [
      "Estimated cost ranges provide indicative planning bands rather than contractor quotes.",
    ],
    connectedModules: [
      { label: "Inspections", href: "/platform/inspections" },
      { label: "Reporting & Exports", href: "/platform/reporting" },
    ],
  },
  inspections: {
    slug: "inspections",
    navLabel: "Inspections",
    title: "Inspections & Preventative Maintenance",
    headline: "Verify physical readiness through scheduled checks and recurring maintenance.",
    problem:
      "Drainage grates clog, backflow valves corrode, and backup generators fail between annual assessments unless inspected regularly.",
    beneficiaries: "Site technicians, safety officers, and regional facility directors.",
    howItWorks:
      "Teams schedule recurring physical inspections and preventative asset maintenance intervals, log structured findings on site, track overdue deadlines, and link unresolved deficiencies back to the Action Planner.",
    userActions: [
      "Schedule site inspections with target due dates and assignees.",
      "Complete digital field findings notes and transition status from Scheduled to Completed.",
      "Manage asset maintenance intervals (e.g., 30-day generator test, 90-day roof drain clear).",
    ],
    requiredInputs: [
      "Property selection, inspection schedule date, asset references, and field observations.",
    ],
    outputs: [
      "Chronological inspection logs, upcoming due-date alerts, and asset maintenance history.",
    ],
    limitations: [
      "Inspection accuracy relies on trained personnel performing physical checks on site.",
    ],
    connectedModules: [
      { label: "Action Management", href: "/platform/action-management" },
      { label: "Reporting & Exports", href: "/platform/reporting" },
    ],
  },
  reporting: {
    slug: "reporting",
    navLabel: "Reporting",
    title: "Analytics, Reporting & Grounded AI Advisor",
    headline: "Export structured evidence and query assessment guidance with source citations.",
    problem:
      "Stakeholders, lenders, and leadership require transparent summaries of what was observed, what remains open, and what standards back recommended mitigations.",
    beneficiaries: "Executives, compliance leads, operations directors, and external reviewers.",
    howItWorks:
      "Generate downloadable PDF resilience briefs and RFC 4180 CSV observation/action datasets directly from live workspace records, or consult the grounded AI Advisor backed by UNDRR, FEMA, WHO, IPCC, Ready.gov, and ISO guidance.",
    userActions: [
      "Download property-specific PDF and CSV reports directly from the workspace or Report Builder.",
      "Query the grounded AI Advisor to interpret an assessment or draft a preparedness sequence.",
      "Inspect exact source citations and observed metrics used in every Advisor response.",
    ],
    requiredInputs: [
      "Completed site assessment and recorded workspace actions.",
    ],
    outputs: [
      "Formatted PDF executive reports, structured CSV datasets, and citation-backed guidance answers.",
    ],
    limitations: [
      "When optional external LLM keys are not configured, the Advisor operates in deterministic source-grounded retrieval mode rather than open generative synthesis.",
    ],
    connectedModules: [
      { label: "Security & Governance", href: "/security" },
      { label: "Climate Intelligence", href: "/platform/intelligence" },
    ],
  },
};
