import type { IngestionBundle } from "./ingestion";

function clamp(value: number, low = 0.0, high = 100.0): number {
  return Math.round(Math.max(low, Math.min(high, value)) * 10) / 10;
}

export function scoreToTier(score: number): string {
  if (score >= 75.0) return "high";
  if (score >= 50.0) return "elevated";
  if (score >= 25.0) return "moderate";
  return "low";
}

export interface HazardScoreResult {
  overall_score: number;
  overall_tier: string;
  flood_score: number;
  flood_tier: string;
  heat_score: number;
  heat_tier: string;
  storm_score: number;
  storm_tier: string;
  drought_score: number;
  drought_tier: string;
  confidence_level: string;
  summary: string;
  uncertainty_notes: string[];
}

export function computeHazardScores(
  bundle: IngestionBundle,
  params: {
    ground_floor_elevation_m: number;
    has_basement: boolean;
    drainage_condition: string;
    roof_type: string;
    backup_power: boolean;
  }
): HazardScoreResult {
  const m = bundle.summary_metrics;
  const uncertainty = [...bundle.uncertainty_notes];

  // 1. Flood exposure
  const precip7d = m.forecast_7d_precipitation_mm ?? 0.0;
  const precipPeak = m.forecast_peak_daily_precipitation_mm ?? 0.0;
  const histPrecip = m.historical_30d_precipitation_mm ?? 0.0;
  const riverRatio = m.glofas_discharge_ratio;
  const waterways = bundle.nearby_context?.waterways_1500m ?? 0;

  let floodEnv =
    Math.min(35.0, (precip7d / 180.0) * 35.0) +
    Math.min(25.0, (precipPeak / 70.0) * 25.0) +
    Math.min(10.0, (histPrecip / 250.0) * 10.0);

  if (riverRatio !== null && riverRatio !== undefined) {
    floodEnv += Math.min(15.0, Math.max(0.0, riverRatio - 1.0) * 10.0);
  }
  if (waterways >= 2) {
    floodEnv += 5.0;
  }

  let floodVuln = 0.0;
  if (params.has_basement) floodVuln += 12.0;
  if (params.ground_floor_elevation_m <= 0.25) floodVuln += 10.0;
  else if (params.ground_floor_elevation_m <= 0.6) floodVuln += 5.0;

  if (params.drainage_condition === "poor") floodVuln += 12.0;
  else if (params.drainage_condition === "unknown") floodVuln += 6.0;
  else if (params.drainage_condition === "fair") floodVuln += 3.0;

  const flood_score = clamp(floodEnv * 0.72 + floodVuln);

  // 2. Extreme heat exposure
  const peakTemp = m.forecast_peak_temp_max_c;
  const hotDays = m.forecast_hot_days_ge_35c ?? 0.0;
  let heatEnv = 0.0;
  if (peakTemp !== null && peakTemp !== undefined) {
    heatEnv += Math.min(45.0, Math.max(0.0, (peakTemp - 24.0) * 2.5));
  }
  heatEnv += Math.min(25.0, hotDays * 5.0);

  let heatVuln = 0.0;
  if (params.roof_type === "metal_uninsulated") heatVuln += 16.0;
  else if (params.roof_type === "flat_membrane" || params.roof_type === "shingle") heatVuln += 8.0;
  if (!params.backup_power) heatVuln += 10.0;
  const heat_score = clamp(heatEnv + heatVuln);

  // 3. Storm & wind exposure
  const peakGust = m.forecast_peak_wind_gust_kmh ?? 0.0;
  const stormEnv = Math.min(65.0, Math.max(0.0, (peakGust - 25.0) * 0.9));
  let stormVuln = 0.0;
  if (!params.backup_power) stormVuln += 14.0;
  if (params.roof_type === "metal_uninsulated" || params.roof_type === "shingle") stormVuln += 10.0;
  const storm_score = clamp(stormEnv + stormVuln);

  // 4. Drought & water stress
  const histEt0 = m.historical_30d_et0_mm;
  const dryDays = m.historical_30d_dry_days ?? 0.0;
  let droughtEnv = 0.0;
  if (
    histEt0 !== null &&
    histEt0 !== undefined &&
    m.historical_30d_precipitation_mm !== null &&
    m.historical_30d_precipitation_mm !== undefined
  ) {
    const moistureDeficit = Math.max(0.0, histEt0 - m.historical_30d_precipitation_mm);
    droughtEnv += Math.min(50.0, (moistureDeficit / 150.0) * 50.0);
  }
  droughtEnv += Math.min(30.0, Math.max(0.0, (dryDays - 12.0) * 1.8));
  if (precip7d < 5.0) droughtEnv += 8.0;
  const drought_score = clamp(droughtEnv);

  const subscores = [flood_score, heat_score, storm_score, drought_score];
  const avg = subscores.reduce((a, b) => a + b, 0) / subscores.length;
  const overall_score = clamp(Math.max(...subscores) * 0.45 + avg * 0.55);

  const forecastOk = m.forecast_peak_temp_max_c !== null && m.forecast_peak_temp_max_c !== undefined;
  const historicalOk =
    m.historical_30d_precipitation_mm !== null && m.historical_30d_precipitation_mm !== undefined;
  let confidence_level = "medium";
  if (!forecastOk) confidence_level = "low";
  else if (historicalOk && riverRatio !== null && riverRatio !== undefined) confidence_level = "high";

  uncertainty.push(
    "Scores reflect 7-day forecast, trailing 30-day ERA5 baseline, and self-reported structural attributes; " +
      "not a substitute for site-level geotechnical or government emergency warnings."
  );

  const tiers: Array<[string, number, string]> = [
    ["Flood", flood_score, scoreToTier(flood_score)],
    ["Extreme Heat", heat_score, scoreToTier(heat_score)],
    ["Storm & Wind", storm_score, scoreToTier(storm_score)],
    ["Drought", drought_score, scoreToTier(drought_score)],
  ];
  tiers.sort((a, b) => b[1] - a[1]);
  const [topHazard, topVal, topTier] = tiers[0];

  const overall_tier = scoreToTier(overall_score);
  const summary =
    `Composite exposure is ${overall_tier.toUpperCase()} (${overall_score}/100), ` +
    `led by ${topHazard} (${topVal}/100, ${topTier}). ` +
    `Confidence is ${confidence_level} based on verified upstream telemetry.`;

  return {
    overall_score,
    overall_tier,
    flood_score,
    flood_tier: scoreToTier(flood_score),
    heat_score,
    heat_tier: scoreToTier(heat_score),
    storm_score,
    storm_tier: scoreToTier(storm_score),
    drought_score,
    drought_tier: scoreToTier(drought_score),
    confidence_level,
    summary,
    uncertainty_notes: uncertainty,
  };
}
