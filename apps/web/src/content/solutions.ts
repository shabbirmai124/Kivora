export interface SolutionSpec {
  slug: string;
  name: string;
  audience: string;
  headline: string;
  problemStatement: string;
  journey: string[];
  relevantFeatures: string[];
  workflowExample: string;
  benefits: string[];
  limitations: string;
  ctaLabel: string;
  ctaHref: string;
}

export const SOLUTIONS_LIST: SolutionSpec[] = [
  {
    slug: "property-managers",
    name: "Property Managers",
    audience: "Residential & Commercial Portfolio Operators",
    headline: "Keep multi-building portfolios inspected, documented, and resilient across seasons.",
    problemStatement:
      "Managing dozens of properties across dispersed districts leaves maintenance records trapped in spreadsheets while extreme rain and heat events expose basement utilities and roof membranes.",
    journey: [
      "Import property locations and building attributes (basements, drainage, roof types).",
      "Run multi-hazard baseline assessments across your entire portfolio.",
      "Schedule recurring seasonal inspections and assign tasks to regional supervisors.",
      "Export clean PDF and CSV summaries for property owners and governance reviews.",
    ],
    relevantFeatures: [
      "Spatial RiskMap across all managed sites",
      "Multi-hazard Flood, Heat, Storm & Drought scoring",
      "Recurring inspection calendar & overdue reminders",
      "Role-based access across owners, managers, and read-only viewers",
    ],
    workflowExample:
      "A regional manager identifies two buildings with basements in elevated flood zones, schedules pre-monsoon sump-pump checks, converts findings into assigned actions, and verifies completion notes.",
    benefits: [
      "Single portfolio view connecting weather exposure to building maintenance",
      "Traceable completion evidence for owner and stakeholder accountability",
      "Clear priority sorting by severity and estimated cost range",
    ],
    limitations:
      "Kivora supports operational readiness and maintenance coordination; structural waterproofing engineering requires a licensed local surveyor.",
    ctaLabel: "Request Property Portfolio Demo",
    ctaHref: "/request-demo",
  },
  {
    slug: "warehouses",
    name: "Warehouses & Cold Storage",
    audience: "Industrial Storage & Temperature-Controlled Facilities",
    headline: "Protect inventory, refrigeration continuity, and loading docks against extreme weather.",
    problemStatement:
      "Recessed loading bays, flat large-span roofs, and continuous cold-chain electrical demand make warehouses acutely vulnerable to flash surface runoff, wind gusts, and multi-day heatwaves.",
    journey: [
      "Register each warehouse along with floor elevation, dock drainage, and generator readiness.",
      "Catalog critical facility assets such as cold-storage compressors, switchgear, and sump pumps.",
      "Track live precipitation and heat forecasts alongside asset preventative maintenance intervals.",
      "Maintain documented emergency preparedness plans via the grounded AI Advisor.",
    ],
    relevantFeatures: [
      "Critical asset registry linked to property risk profiles",
      "Backup power & elevation vulnerability modifiers",
      "Preventative maintenance interval scheduling",
      "7-day rainfall & peak heat forecast trajectories",
    ],
    workflowExample:
      "Ahead of forecasted heavy precipitation and 38°C heat, an operations lead verifies backup chiller generator testing and clears perimeter dock trench drains with timestamped completion logs.",
    benefits: [
      "Connects critical asset uptime with local environmental exposure",
      "Prevents missed preventative maintenance on generators and drainage systems",
      "Provides defensible continuity documentation for supply partners",
    ],
    limitations:
      "Forecasts use regional gridded models (1–11 km) and do not replace on-site SCADA temperature alarms or local drainage engineering.",
    ctaLabel: "Schedule Warehouse Demo",
    ctaHref: "/request-demo",
  },
  {
    slug: "logistics",
    name: "Logistics & Supply Hubs",
    audience: "Distribution Centers, Freight Terminals & Fleet Depots",
    headline: "Assess hub exposure and emergency access context across regional nodes.",
    problemStatement:
      "Disruptions at a single regional cross-dock or river-adjacent freight depot cascade across delivery commitments when weather hazards and nearby waterway proximity are unmonitored.",
    journey: [
      "Map distribution hubs and staging yards on the interactive RiskMap.",
      "Review proximity to mapped waterways and nearby emergency response facilities via OpenStreetMap context.",
      "Assign site leads to execute storm tie-down, yard drainage, and heat safety actions.",
      "Export cross-hub status matrices for network operations reviews.",
    ],
    relevantFeatures: [
      "Multi-location RiskMap GeoJSON filtering",
      "OpenStreetMap waterway and emergency facility proximity context",
      "Cross-hub open & overdue action tracking",
      "CSV portfolio exports for network risk analysis",
    ],
    workflowExample:
      "Network operations compares flood and wind exposure across eight regional cross-docks and prioritizes yard drainage reinforcement and wind-bracing checks at the two highest-exposure sites.",
    benefits: [
      "Shared operational language across regional depot managers",
      "Visibility into overdue resilience actions before peak weather seasons",
      "Rapid onboarding by street address or exact GPS coordinates",
    ],
    limitations:
      "Kivora evaluates stationary hub exposure and facility preparedness; live road routing and vehicle telematics are outside scope.",
    ctaLabel: "Explore Logistics Setup",
    ctaHref: "/request-demo",
  },
  {
    slug: "businesses",
    name: "Commercial Businesses",
    audience: "Retail Stores, Workshops, Clinics & Offices",
    headline: "Practical preparedness planning without enterprise complexity.",
    problemStatement:
      "Small and medium commercial operators rarely have dedicated climate analysts, yet a single flooded stockroom or prolonged power outage during heatwaves can halt weeks of trade.",
    journey: [
      "Create a workspace and register your storefront, clinic, or workshop in minutes.",
      "Run a live assessment using verified public environmental data.",
      "Follow prioritized low- and medium-cost checklist steps with indicative budgets.",
      "Download a clear PDF report for partners, landlords, or business continuity files.",
    ],
    relevantFeatures: [
      "Guided property setup with interactive map pin placement",
      "Plain-language hazard summaries and practical cost ranges",
      "Source-grounded AI Advisor for step-by-step planning questions",
      "One-click PDF & CSV resilience summary exports",
    ],
    workflowExample:
      "A clinic manager registers the ground-floor clinic, learns heat and drainage indicators are elevated, and executes three practical steps—elevating cold vaccine storage, sealing floor thresholds, and servicing backup power.",
    benefits: [
      "Actionable guidance grounded in FEMA, WHO, UNDRR, and Ready.gov standards",
      "Clear cost bands for realistic small-business budgeting",
      "Zero specialized climate science expertise required",
    ],
    limitations:
      "Cost ranges are indicative planning estimates only and vary by local labor and material markets.",
    ctaLabel: "Create Workspace",
    ctaHref: "/register",
  },
  {
    slug: "organizations",
    name: "Organizations, NGOs & Public Sites",
    audience: "Schools, Municipalities, NGOs & Community Institutions",
    headline: "Coordinate resilience across schools, clinics, and public buildings with audit clarity.",
    problemStatement:
      "Public institutions and NGOs must demonstrate responsible stewardship of community facilities, transparently justify grant or budget allocations, and coordinate staff across multiple sites.",
    journey: [
      "Establish an organization workspace with Owner, Admin, Manager, and Viewer roles.",
      "Document community sites, occupant counts, and critical equipment.",
      "Maintain auditable logs of every assessment, finding, inspection, and completed mitigation.",
      "Share evidence-backed PDF and CSV records with boards, donors, and oversight bodies.",
    ],
    relevantFeatures: [
      "Four-tier Role-Based Access Control (RBAC) with immutable audit logs",
      "Occupant capacity and critical infrastructure tracking",
      "Full data provenance showing exact provider licenses and uncertainty notes",
      "Grounded guidance citing UNDRR, IPCC, WHO, and ISO frameworks",
    ],
    workflowExample:
      "An NGO operations director catalogs 14 rural learning centers, reviews seasonal flood and heat assessments, assigns inspection dates to district coordinators, and exports verified progress logs for annual grant reporting.",
    benefits: [
      "Transparent, open-data provenance suitable for donor and public oversight",
      "Audit trail capturing every action, inspection, and permission update",
      "Honest documentation of confidence levels and data gaps",
    ],
    limitations:
      "Kivora does not replace statutory municipal building codes or national disaster warning broadcasts.",
    ctaLabel: "Request Institutional Briefing",
    ctaHref: "/request-demo",
  },
];
