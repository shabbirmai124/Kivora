export type ResourceCollection = "guides" | "insights" | "research";

export interface ResourceArticle {
  slug: string;
  collection: ResourceCollection;
  category: string;
  title: string;
  summary: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  sections: Array<{
    heading: string;
    paragraphs: string[];
    checklist?: string[];
  }>;
  references: Array<{ label: string; url: string }>;
  relatedSlugs: string[];
}

export const RESOURCE_ARTICLES: ResourceArticle[] = [
  {
    slug: "preparing-warehouses-for-monsoon-and-flash-flooding",
    collection: "guides",
    category: "Flood Preparedness",
    title: "Preparing Warehouses and Cold Storage Docks for Extreme Rainfall",
    summary:
      "A practical facility checklist covering surface drainage inspection, threshold barriers, dock aprons, and backup generator elevation.",
    author: "Kivora Resilience Editorial Team",
    publishedAt: "2026-08-14",
    updatedAt: "2026-10-03",
    readTime: "6 min read",
    sections: [
      {
        heading: "Why loading docks and ground-floor slabs fail first",
        paragraphs: [
          "During short-duration cloudburst events, stormwater runoff often overwhelms municipal storm drains before river levels peak. Recessed truck bays, basement utility vaults, and dock-leveler pits act as collection basins.",
          "Before forecasting models indicate extreme precipitation, facilities teams should verify physical site vulnerabilities—particularly drain grate clearance, backflow check valves, and electrical switchgear height above grade.",
        ],
        checklist: [
          "Inspect perimeter trench drains and roof scuppers prior to peak rainy seasons.",
          "Measure electrical panel and backup generator pad elevation against local high-water marks.",
          "Pre-stage removable flood planks or weighted barriers at recessed loading bay doors.",
          "Assign a clear site lead and completion deadline inside your operational action tracker.",
        ],
      },
      {
        heading: "Connecting weather indicators to pre-event inspections",
        paragraphs: [
          "Forecast rainfall totals alone do not indicate whether a building is ready. Kivora pairs 7-day precipitation and river discharge indicators with each facility's recorded drainage condition and elevation metadata so teams prioritize high-consequence inspections first.",
        ],
      },
    ],
    references: [
      { label: "UNDRR Words into Action — Build Back Better & Preparedness", url: "https://www.undrr.org" },
      { label: "FEMA Protecting Building Utility Systems from Flood Damage", url: "https://www.fema.gov" },
    ],
    relatedSlugs: ["structuring-verifiable-action-evidence", "understanding-heat-stress-for-workplaces"],
  },
  {
    slug: "understanding-heat-stress-for-workplaces",
    collection: "guides",
    category: "Extreme Heat",
    title: "Managing Indoor Heat Stress and Cooling Continuity Across Commercial Sites",
    summary:
      "Operational protocols for roof insulation checks, HVAC redundancy, shift scheduling, and vulnerable occupant protection during heatwaves.",
    author: "Kivora Resilience Editorial Team",
    publishedAt: "2026-07-22",
    updatedAt: "2026-09-18",
    readTime: "5 min read",
    sections: [
      {
        heading: "Assessing building envelope and equipment strain",
        paragraphs: [
          "Extended multi-day heat anomalies degrade refrigeration compressors, increase peak cooling demand, and heighten heat-illness risks for warehouse and workshop personnel.",
          "Documenting roof surface materials (dark bitumen versus reflective membrane), ventilation air changes, and standby power coverage helps distinguish mild discomfort from critical operational exposure.",
        ],
        checklist: [
          "Service HVAC condensers and clean intake coils ahead of seasonal peak temperatures.",
          "Identify shaded hydration rest zones and adjust heavy manual shifts away from afternoon peaks.",
          "Verify whether backup generators support essential cold-chain or critical room cooling.",
        ],
      },
    ],
    references: [
      { label: "WHO Heat-Health Action Plans Guidance", url: "https://www.who.int" },
      { label: "ISO 14090 Adaptation to Climate Change Framework", url: "https://www.iso.org" },
    ],
    relatedSlugs: ["preparing-warehouses-for-monsoon-and-flash-flooding", "why-data-uncertainty-matters-in-site-decisions"],
  },
  {
    slug: "structuring-verifiable-action-evidence",
    collection: "insights",
    category: "Operations",
    title: "Closing the Loop Between Risk Assessment and Verified Facility Action",
    summary:
      "Why hazard dashboards fail without clear task ownership, realistic cost ranges, due dates, and completion notes.",
    author: "Kivora Product Engineering",
    publishedAt: "2026-09-09",
    updatedAt: "2026-11-01",
    readTime: "4 min read",
    sections: [
      {
        heading: "From passive scores to accountable execution",
        paragraphs: [
          "Many risk platforms stop after displaying a colored map pin. Yet an assessment only reduces exposure when a maintenance team cleans a drain, anchors rooftop equipment, or installs surge protection.",
          "Kivora connects every elevated hazard finding directly to an assignable mitigation item, cost band, target date, and completion evidence field—ensuring leadership, site managers, and auditors share one record.",
        ],
      },
    ],
    references: [
      { label: "Ready.gov Business Continuity Planning", url: "https://www.ready.gov/business" },
    ],
    relatedSlugs: ["preparing-warehouses-for-monsoon-and-flash-flooding", "how-kivora-combines-open-meteo-glofas-and-osm"],
  },
  {
    slug: "building-multi-site-inspection-cadence",
    collection: "insights",
    category: "Property Management",
    title: "Designing an Auditable Inspection Cadence for Distributed Portfolios",
    summary:
      "Standardizing seasonal physical site reviews across retail branches, schools, and logistics hubs without overwhelming regional staff.",
    author: "Kivora Product Engineering",
    publishedAt: "2026-10-12",
    updatedAt: "2026-10-12",
    readTime: "5 min read",
    sections: [
      {
        heading: "Consistency beats ad-hoc spreadsheets",
        paragraphs: [
          "When property teams track roof fasteners, sump pumps, and drainage grates across disconnected emails, overdue checks go unnoticed until severe weather arrives.",
          "Scheduling recurring inspections inside the same workspace as environmental assessments ties physical readiness directly to changing seasonal conditions.",
        ],
      },
    ],
    references: [
      { label: "IPCC Sixth Assessment Report — Urban & Infrastructure Adaptation", url: "https://www.ipcc.ch" },
    ],
    relatedSlugs: ["structuring-verifiable-action-evidence", "why-data-uncertainty-matters-in-site-decisions"],
  },
  {
    slug: "how-kivora-combines-open-meteo-glofas-and-osm",
    collection: "research",
    category: "Methodology",
    title: "Integrating Open-Meteo Forecasts, GloFAS River Discharge, ERA5 Baselines, and OpenStreetMap Context",
    summary:
      "Technical documentation of Kivora's open-data ingestion pipeline, timestamping, quality statuses, and provider attribution.",
    author: "Kivora Science & Data Engineering",
    publishedAt: "2026-09-25",
    updatedAt: "2026-11-10",
    readTime: "7 min read",
    sections: [
      {
        heading: "Multi-source environmental observation pipeline",
        paragraphs: [
          "No single dataset captures short-term weather, watershed hydrology, historical climate baselines, and surrounding infrastructure. Kivora queries four complementary public data services per property coordinate.",
          "Every observation is stored with provider name, license notice, metric unit, timestamp, and an explicit quality status (`available` or `unavailable`). If an upstream provider is unreachable or lacks grid coverage, Kivora records that gap rather than fabricating values.",
        ],
      },
      {
        heading: "Blending hazard signals with facility vulnerability",
        paragraphs: [
          "Raw meteorological indicators represent regional conditions. Site-level exposure also depends on ground floor elevation, basement presence, roof durability, drainage condition, and backup power readiness.",
        ],
      },
    ],
    references: [
      { label: "Open-Meteo API & License Documentation", url: "https://open-meteo.com/en/license" },
      { label: "Copernicus ERA5 Reanalysis Overview", url: "https://cds.climate.copernicus.eu" },
      { label: "OpenStreetMap Copyright and License", url: "https://www.openstreetmap.org/copyright" },
    ],
    relatedSlugs: ["why-data-uncertainty-matters-in-site-decisions", "structuring-verifiable-action-evidence"],
  },
  {
    slug: "why-data-uncertainty-matters-in-site-decisions",
    collection: "research",
    category: "Data Transparency",
    title: "Communicating Resolution Limits and Uncertainty in Climate Risk Indicators",
    summary:
      "Why gridded meteorological data cannot replace site-specific engineering surveys or official government emergency warnings.",
    author: "Kivora Science & Data Engineering",
    publishedAt: "2026-10-28",
    updatedAt: "2026-11-15",
    readTime: "6 min read",
    sections: [
      {
        heading: "Gridded weather vs. hyper-local engineering",
        paragraphs: [
          "Global reanalysis and river-discharge models operate on multi-kilometer spatial grids. Local micro-topography, culvert blockages, or urban storm sewer design can materially alter localized flooding.",
          "For that reason, Kivora surfaces confidence levels and uncertainty notes alongside every assessment score, reminding teams when to commission physical structural or hydrological surveys.",
        ],
      },
    ],
    references: [
      { label: "UNDRR Global Assessment Report Principles", url: "https://www.undrr.org" },
    ],
    relatedSlugs: ["how-kivora-combines-open-meteo-glofas-and-osm", "understanding-heat-stress-for-workplaces"],
  },
];

export function getArticlesByCollection(collection: ResourceCollection): ResourceArticle[] {
  return RESOURCE_ARTICLES.filter((a) => a.collection === collection);
}

export function getArticleBySlug(collection: ResourceCollection, slug: string): ResourceArticle | undefined {
  return RESOURCE_ARTICLES.find((a) => a.collection === collection && a.slug === slug);
}
