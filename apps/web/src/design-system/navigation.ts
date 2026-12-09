export interface NavLinkItem {
  label: string;
  href: string;
  description?: string;
}

export interface NavGroup {
  id: string;
  label: string;
  href: string;
  items: NavLinkItem[];
}

export const MARKETING_NAV_GROUPS: NavGroup[] = [
  {
    id: "platform",
    label: "Platform",
    href: "/platform",
    items: [
      {
        label: "Platform Overview",
        href: "/platform",
        description: "How Kivora connects location context, risk review, and action tracking.",
      },
      {
        label: "Climate Intelligence",
        href: "/platform/intelligence",
        description: "Multi-hazard environmental indicators with source attribution and uncertainty notes.",
      },
      {
        label: "RiskMap",
        href: "/platform/risk-map",
        description: "Spatial portfolio mapping built on OpenStreetMap context and facility pins.",
      },
      {
        label: "Property Assessments",
        href: "/platform/assessments",
        description: "Structured flood, heat, storm, and drought reviews grounded in building inputs.",
      },
      {
        label: "Action Management",
        href: "/platform/action-management",
        description: "Prioritized mitigations with cost ranges, owners, due dates, and completion notes.",
      },
      {
        label: "Inspections & Reporting",
        href: "/platform/inspections",
        description: "Scheduled site checks paired with downloadable PDF and CSV exports.",
      },
    ],
  },
  {
    id: "solutions",
    label: "Solutions",
    href: "/solutions",
    items: [
      {
        label: "All Solutions",
        href: "/solutions",
        description: "Resilience workflows tailored to real operational teams.",
      },
      {
        label: "Property Managers",
        href: "/solutions/property-managers",
        description: "Portfolio visibility, scheduled inspections, and documented preventive maintenance.",
      },
      {
        label: "Warehouses & Cold Storage",
        href: "/solutions/warehouses",
        description: "Protect drainage, backup power, loading bays, and temperature-sensitive stock.",
      },
      {
        label: "Logistics & Supply Nodes",
        href: "/solutions/logistics",
        description: "Track weather exposure across distribution hubs and access corridors.",
      },
      {
        label: "Commercial Businesses",
        href: "/solutions/businesses",
        description: "Practical planning for clinics, offices, workshops, and retail sites.",
      },
      {
        label: "Organizations & Public Sites",
        href: "/solutions/organizations",
        description: "Coordinate schools, NGOs, and community facilities with role-based access.",
      },
    ],
  },
  {
    id: "data",
    label: "Data & Trust",
    href: "/data-and-methodology",
    items: [
      {
        label: "Methodology Overview",
        href: "/data-and-methodology",
        description: "How Kivora evaluates environmental indicators and documents limitations.",
      },
      {
        label: "Data Sources",
        href: "/data-and-methodology/data-sources",
        description: "Open-Meteo forecasts, GloFAS flood discharge, ERA5 baselines, and OpenStreetMap.",
      },
      {
        label: "Assessment Scoring",
        href: "/data-and-methodology/assessment-methodology",
        description: "Transparent scoring tiers, confidence levels, and vulnerability inputs.",
      },
      {
        label: "Geographic Coverage",
        href: "/data-and-methodology/geographic-coverage",
        description: "Supported datasets, spatial resolution, and known regional limitations.",
      },
      {
        label: "Security & Governance",
        href: "/security",
        description: "Tenant isolation, role-based access controls, and immutable audit trails.",
      },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    href: "/resources",
    items: [
      {
        label: "Resource Centre",
        href: "/resources",
        description: "Practical resilience guides, operational briefings, and methodology notes.",
      },
      {
        label: "Practical Guides",
        href: "/resources/guides",
        description: "Step-by-step preparedness manuals for facilities and operations teams.",
      },
      {
        label: "Insights",
        href: "/resources/insights",
        description: "Operational perspectives on flood, heat, storm, and continuity planning.",
      },
      {
        label: "Research & Notes",
        href: "/resources/research",
        description: "Documentation of climate indicators, data constraints, and uncertainty.",
      },
      {
        label: "Technical Documentation",
        href: "/documentation",
        description: "Platform usage guide, assessment fields, and export references.",
      },
    ],
  },
  {
    id: "company",
    label: "Company",
    href: "/about",
    items: [
      {
        label: "About Kivora",
        href: "/about",
        description: "Our engineering approach, independence, and responsibility commitments.",
      },
      {
        label: "Mission & Vision",
        href: "/mission",
        description: "Changing the Future Is Our Mission — why practical resilience matters.",
      },
      {
        label: "Partnerships",
        href: "/partners",
        description: "Collaborate across open geospatial data, research, and implementation.",
      },
      {
        label: "Contact Us",
        href: "/contact",
        description: "Reach the Kivora team for product inquiries, pilots, or technical questions.",
      },
    ],
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "Platform",
    links: [
      { label: "Platform Overview", href: "/platform" },
      { label: "Climate Intelligence", href: "/platform/intelligence" },
      { label: "RiskMap", href: "/platform/risk-map" },
      { label: "Assessments", href: "/platform/assessments" },
      { label: "Action Management", href: "/platform/action-management" },
      { label: "Inspections", href: "/platform/inspections" },
      { label: "Reporting", href: "/platform/reporting" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "Property Managers", href: "/solutions/property-managers" },
      { label: "Warehouses", href: "/solutions/warehouses" },
      { label: "Logistics", href: "/solutions/logistics" },
      { label: "Commercial Businesses", href: "/solutions/businesses" },
      { label: "Public & Organizations", href: "/solutions/organizations" },
    ],
  },
  {
    title: "Data & Trust",
    links: [
      { label: "Methodology", href: "/data-and-methodology" },
      { label: "Data Sources", href: "/data-and-methodology/data-sources" },
      { label: "Assessment Scoring", href: "/data-and-methodology/assessment-methodology" },
      { label: "Geographic Coverage", href: "/data-and-methodology/geographic-coverage" },
      { label: "Security", href: "/security" },
    ],
  },
  {
    title: "Resources & Company",
    links: [
      { label: "Resource Centre", href: "/resources" },
      { label: "Documentation", href: "/documentation" },
      { label: "About Kivora", href: "/about" },
      { label: "Mission", href: "/mission" },
      { label: "Partners", href: "/partners" },
      { label: "Request a Demo", href: "/request-demo" },
      { label: "Contact", href: "/contact" },
    ],
  },
];
