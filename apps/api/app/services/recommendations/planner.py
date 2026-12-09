from dataclasses import dataclass
from datetime import date, timedelta

from app.services.risk_engine.scoring import HazardScoreResult


@dataclass
class RecommendedActionSpec:
    title: str
    description: str
    hazard_category: str
    priority: str
    estimated_cost_min: float
    estimated_cost_max: float
    due_in_days: int
    source_reference: str


def generate_recommendations(
    scores: HazardScoreResult,
    *,
    building_type: str,
    has_basement: bool,
    ground_floor_elevation_m: float,
    drainage_condition: str,
    backup_power: bool,
    critical_assets: list[str],
    roof_type: str,
) -> list[RecommendedActionSpec]:
    """Generate prioritized, property-specific resilience actions linked to hazard scores."""
    items: list[RecommendedActionSpec] = []

    if scores.flood_score >= 30.0 or drainage_condition in ("poor", "unknown") or has_basement:
        items.append(
            RecommendedActionSpec(
                title="Clear and inspect perimeter storm drains and catch basins",
                description=(
                    f"Drainage condition is recorded as '{drainage_condition}' for this {building_type.replace('_', ' ')}. "
                    "Remove debris from roof gutters, floor drains, and adjacent street inlets prior to peak rainfall."
                ),
                hazard_category="flood",
                priority="critical" if scores.flood_score >= 60 else "high",
                estimated_cost_min=50.0,
                estimated_cost_max=350.0,
                due_in_days=5,
                source_reference="UNDRR / PreventionWeb Business Continuity Flood Checklist",
            )
        )

    if (scores.flood_score >= 40.0 or ground_floor_elevation_m <= 0.5) and (
        "electrical_panels" in critical_assets
        or "ground_inventory" in critical_assets
        or "server_room" in critical_assets
        or building_type in ("warehouse", "retail_shop", "factory")
    ):
        items.append(
            RecommendedActionSpec(
                title="Elevate vulnerable inventory and electrical equipment above flood line",
                description=(
                    f"Ground-floor elevation is {ground_floor_elevation_m:.2f}m. "
                    "Place critical stock on pallets/racking (>= 0.45m) and confirm main breaker panels have waterproof clearance."
                ),
                hazard_category="flood",
                priority="high",
                estimated_cost_min=200.0,
                estimated_cost_max=1800.0,
                due_in_days=14,
                source_reference="FEMA Protecting Building Utility Systems From Flood Damage",
            )
        )

    if scores.heat_score >= 40.0 or roof_type == "metal_uninsulated":
        items.append(
            RecommendedActionSpec(
                title="Deploy passive cooling, reflective roof coating, or shade ventilation",
                description=(
                    f"Roof type '{roof_type.replace('_', ' ')}' elevates indoor heat gain. "
                    "Schedule afternoon ventilation checks, protect heat-sensitive stock, and establish staff hydration breaks."
                ),
                hazard_category="heat",
                priority="high" if scores.heat_score >= 60 else "medium",
                estimated_cost_min=150.0,
                estimated_cost_max=2200.0,
                due_in_days=21,
                source_reference="WHO Heat-Health Action Plans & NIOSH Workplace Heat Guidance",
            )
        )

    if scores.storm_score >= 35.0 or not backup_power:
        items.append(
            RecommendedActionSpec(
                title="Establish backup power and surge protection for critical circuits",
                description=(
                    "Property currently lacks backup power. Evaluate UPS/battery or generator readiness for refrigeration, "
                    "sump pumps, emergency lighting, and communications during grid outages."
                ),
                hazard_category="storm",
                priority="high" if not backup_power and scores.storm_score >= 50 else "medium",
                estimated_cost_min=400.0,
                estimated_cost_max=4500.0,
                due_in_days=30,
                source_reference="Red Cross / Ready.gov Business Power Continuity Standard",
            )
        )

    if scores.drought_score >= 40.0:
        items.append(
            RecommendedActionSpec(
                title="Audit water storage reserves and install low-flow shutoff valves",
                description=(
                    "Trailing 30-day moisture balance indicates elevated water stress. "
                    "Verify reserve tank capacity, repair leaks, and document contingency water supply contacts."
                ),
                hazard_category="drought",
                priority="medium",
                estimated_cost_min=120.0,
                estimated_cost_max=1500.0,
                due_in_days=30,
                source_reference="IPCC AR6 WGII Water Management Adaptation Options",
            )
        )

    # Always include foundational governance continuity step
    items.append(
        RecommendedActionSpec(
            title="Verify emergency contact tree and official local alert subscriptions",
            description=(
                "Confirm staff know official national meteorological warning channels, evacuation routes, "
                "and shutoff valve locations for gas, water, and electricity."
            ),
            hazard_category="general",
            priority="medium",
            estimated_cost_min=0.0,
            estimated_cost_max=100.0,
            due_in_days=10,
            source_reference="ISO 22301 / UNDRR Organizational Emergency Preparedness",
        )
    )

    return items


def compute_due_date(due_in_days: int) -> date:
    return date.today() + timedelta(days=due_in_days)
