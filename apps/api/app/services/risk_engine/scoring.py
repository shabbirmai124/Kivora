from dataclasses import dataclass

from app.services.ingestion.base import IngestionBundle


def _clamp(value: float, low: float = 0.0, high: float = 100.0) -> float:
    return round(max(low, min(high, value)), 1)


def score_to_tier(score: float) -> str:
    if score >= 75.0:
        return "high"
    if score >= 50.0:
        return "elevated"
    if score >= 25.0:
        return "moderate"
    return "low"


@dataclass
class HazardScoreResult:
    overall_score: float
    overall_tier: str
    flood_score: float
    flood_tier: str
    heat_score: float
    heat_tier: str
    storm_score: float
    storm_tier: str
    drought_score: float
    drought_tier: str
    confidence_level: str
    summary: str
    uncertainty_notes: list[str]


def compute_hazard_scores(
    bundle: IngestionBundle,
    *,
    ground_floor_elevation_m: float,
    has_basement: bool,
    drainage_condition: str,
    roof_type: str,
    backup_power: bool,
) -> HazardScoreResult:
    """Compute transparent, reproducible hazard indicators from measured inputs + site factors."""
    m = bundle.summary_metrics
    uncertainty = list(bundle.uncertainty_notes)

    # 1. Flood exposure (70% environmental exposure + 30% site drainage/elevation)
    precip_7d = m.get("forecast_7d_precipitation_mm") or 0.0
    precip_peak = m.get("forecast_peak_daily_precipitation_mm") or 0.0
    hist_precip = m.get("historical_30d_precipitation_mm") or 0.0
    river_ratio = m.get("glofas_discharge_ratio")
    waterways = (bundle.nearby_context or {}).get("waterways_1500m") or 0

    flood_env = min(35.0, (precip_7d / 180.0) * 35.0) + min(25.0, (precip_peak / 70.0) * 25.0)
    flood_env += min(10.0, (hist_precip / 250.0) * 10.0)
    if river_ratio is not None:
        flood_env += min(15.0, max(0.0, river_ratio - 1.0) * 10.0)
    if waterways >= 2:
        flood_env += 5.0

    flood_vuln = 0.0
    if has_basement:
        flood_vuln += 12.0
    if ground_floor_elevation_m <= 0.25:
        flood_vuln += 10.0
    elif ground_floor_elevation_m <= 0.6:
        flood_vuln += 5.0
    if drainage_condition == "poor":
        flood_vuln += 12.0
    elif drainage_condition == "unknown":
        flood_vuln += 6.0
    elif drainage_condition == "fair":
        flood_vuln += 3.0

    flood_score = _clamp(flood_env * 0.72 + flood_vuln)

    # 2. Extreme heat exposure
    peak_temp = m.get("forecast_peak_temp_max_c")
    hot_days = m.get("forecast_hot_days_ge_35c") or 0.0
    heat_env = 0.0
    if peak_temp is not None:
        heat_env += min(45.0, max(0.0, (peak_temp - 24.0) * 2.5))
    heat_env += min(25.0, hot_days * 5.0)

    heat_vuln = 0.0
    if roof_type == "metal_uninsulated":
        heat_vuln += 16.0
    elif roof_type in ("flat_membrane", "shingle"):
        heat_vuln += 8.0
    if not backup_power:
        heat_vuln += 10.0
    heat_score = _clamp(heat_env + heat_vuln)

    # 3. Storm & wind exposure
    peak_gust = m.get("forecast_peak_wind_gust_kmh") or 0.0
    storm_env = min(65.0, max(0.0, (peak_gust - 25.0) * 0.9))
    storm_vuln = 0.0
    if not backup_power:
        storm_vuln += 14.0
    if roof_type in ("metal_uninsulated", "shingle"):
        storm_vuln += 10.0
    storm_score = _clamp(storm_env + storm_vuln)

    # 4. Drought & water stress
    hist_et0 = m.get("historical_30d_et0_mm")
    dry_days = m.get("historical_30d_dry_days") or 0.0
    drought_env = 0.0
    if hist_et0 is not None and m.get("historical_30d_precipitation_mm") is not None:
        moisture_deficit = max(0.0, hist_et0 - (m["historical_30d_precipitation_mm"] or 0.0))
        drought_env += min(50.0, (moisture_deficit / 150.0) * 50.0)
    drought_env += min(30.0, max(0.0, (dry_days - 12.0) * 1.8))
    if precip_7d < 5.0:
        drought_env += 8.0
    drought_score = _clamp(drought_env)

    subscores = [flood_score, heat_score, storm_score, drought_score]
    overall_score = _clamp(max(subscores) * 0.45 + (sum(subscores) / len(subscores)) * 0.55)

    # Confidence calibration based on actually retrieved feeds
    forecast_ok = m.get("forecast_peak_temp_max_c") is not None
    historical_ok = m.get("historical_30d_precipitation_mm") is not None
    if not forecast_ok:
        confidence_level = "low"
    elif historical_ok and river_ratio is not None:
        confidence_level = "high"
    else:
        confidence_level = "medium"

    uncertainty.append(
        "Scores reflect 7-day forecast, trailing 30-day ERA5 baseline, and self-reported structural attributes; "
        "not a substitute for site-level geotechnical or government emergency warnings."
    )

    tiers = {
        "Flood": (flood_score, score_to_tier(flood_score)),
        "Extreme Heat": (heat_score, score_to_tier(heat_score)),
        "Storm & Wind": (storm_score, score_to_tier(storm_score)),
        "Drought": (drought_score, score_to_tier(drought_score)),
    }
    top_hazard, (top_val, top_tier) = max(tiers.items(), key=lambda item: item[1][0])
    summary = (
        f"Composite exposure is {score_to_tier(overall_score).upper()} ({overall_score}/100), "
        f"led by {top_hazard} ({top_val}/100, {top_tier}). "
        f"Confidence is {confidence_level} based on verified upstream telemetry."
    )

    return HazardScoreResult(
        overall_score=overall_score,
        overall_tier=score_to_tier(overall_score),
        flood_score=flood_score,
        flood_tier=score_to_tier(flood_score),
        heat_score=heat_score,
        heat_tier=score_to_tier(heat_score),
        storm_score=storm_score,
        storm_tier=score_to_tier(storm_score),
        drought_score=drought_score,
        drought_tier=score_to_tier(drought_score),
        confidence_level=confidence_level,
        summary=summary,
        uncertainty_notes=uncertainty,
    )
