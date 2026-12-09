import type { HazardScoreResult } from "./scoring";

export interface RecommendedActionSpec {
  title: string;
  description: string;
  hazard_category: string;
  priority: "critical" | "high" | "medium" | "low";
  estimated_cost_min: number;
  estimated_cost_max: number;
  due_in_days: number;
  source_reference: string;
}

export function generateRecommendations(
  scores: HazardScoreResult,
  params: {
    building_type: string;
    has_basement: boolean;
    ground_floor_elevation_m: number;
    drainage_condition: string;
    backup_power: boolean;
    critical_assets: string[];
    roof_type: string;
  }
): RecommendedActionSpec[] {
  const items: RecommendedActionSpec[] = [];

  if (
    scores.flood_score >= 30.0 ||
    params.drainage_condition === "poor" ||
    params.drainage_condition === "unknown" ||
    params.has_basement
  ) {
    items.push({
      title: "Clear and inspect perimeter storm drains and catch basins",
      description:
        `Drainage condition is recorded as '${params.drainage_condition}' for this ${params.building_type.replace(/_/g, " ")}. ` +
        "Remove debris from roof gutters, floor drains, and adjacent street inlets prior to peak rainfall.",
      hazard_category: "flood",
      priority: scores.flood_score >= 60 ? "critical" : "high",
      estimated_cost_min: 50.0,
      estimated_cost_max: 350.0,
      due_in_days: 5,
      source_reference: "UNDRR / PreventionWeb Business Continuity Flood Checklist",
    });
  }

  if (
    (scores.flood_score >= 40.0 || params.ground_floor_elevation_m <= 0.5) &&
    (params.critical_assets.includes("electrical_panels") ||
      params.critical_assets.includes("ground_inventory") ||
      params.critical_assets.includes("server_room") ||
      ["warehouse", "retail_shop", "factory"].includes(params.building_type))
  ) {
    items.push({
      title: "Elevate vulnerable inventory and electrical equipment above flood line",
      description:
        `Ground-floor elevation is ${params.ground_floor_elevation_m.toFixed(2)}m. ` +
        "Place critical stock on pallets/racking (>= 0.45m) and confirm main breaker panels have waterproof clearance.",
      hazard_category: "flood",
      priority: "high",
      estimated_cost_min: 200.0,
      estimated_cost_max: 1800.0,
      due_in_days: 14,
      source_reference: "FEMA Protecting Building Utility Systems From Flood Damage",
    });
  }

  if (scores.heat_score >= 40.0 || params.roof_type === "metal_uninsulated") {
    items.push({
      title: "Deploy passive cooling, reflective roof coating, or shade ventilation",
      description:
        `Roof type '${params.roof_type.replace(/_/g, " ")}' elevates indoor heat gain. ` +
        "Schedule afternoon ventilation checks, protect heat-sensitive stock, and establish staff hydration breaks.",
      hazard_category: "heat",
      priority: scores.heat_score >= 60 ? "high" : "medium",
      estimated_cost_min: 150.0,
      estimated_cost_max: 2200.0,
      due_in_days: 21,
      source_reference: "WHO Heat-Health Action Plans & NIOSH Workplace Heat Guidance",
    });
  }

  if (scores.storm_score >= 35.0 || !params.backup_power) {
    items.push({
      title: "Establish backup power and surge protection for critical circuits",
      description:
        "Property currently lacks backup power. Evaluate UPS/battery or generator readiness for refrigeration, " +
        "sump pumps, emergency lighting, and communications during grid outages.",
      hazard_category: "storm",
      priority: !params.backup_power && scores.storm_score >= 50 ? "high" : "medium",
      estimated_cost_min: 400.0,
      estimated_cost_max: 4500.0,
      due_in_days: 30,
      source_reference: "Red Cross / Ready.gov Business Power Continuity Standard",
    });
  }

  if (scores.drought_score >= 40.0) {
    items.push({
      title: "Audit water storage reserves and install low-flow shutoff valves",
      description:
        "Trailing 30-day moisture balance indicates elevated water stress. " +
        "Verify reserve tank capacity, repair leaks, and document contingency water supply contacts.",
      hazard_category: "drought",
      priority: "medium",
      estimated_cost_min: 120.0,
      estimated_cost_max: 1500.0,
      due_in_days: 30,
      source_reference: "IPCC AR6 WGII Water Management Adaptation Options",
    });
  }

  items.push({
    title: "Verify emergency contact tree and official local alert subscriptions",
    description:
      "Confirm staff know official national meteorological warning channels, evacuation routes, " +
      "and shutoff valve locations for gas, water, and electricity.",
    hazard_category: "general",
    priority: "medium",
    estimated_cost_min: 0.0,
    estimated_cost_max: 100.0,
    due_in_days: 10,
    source_reference: "ISO 22301 / UNDRR Organizational Emergency Preparedness",
  });

  return items;
}

export function computeDueDate(dueInDays: number): string {
  const d = new Date(Date.now() + dueInDays * 86400_000);
  return d.toISOString().slice(0, 10);
}
