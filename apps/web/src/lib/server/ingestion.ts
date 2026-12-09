import type { ForecastDayPoint, GeocodeResult, RiskAssessmentOut } from "@/lib/types";
import { newId, nowIso, type ObservationRecord } from "./store";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const FLOOD_URL = "https://flood-api.open-meteo.com/v1/flood";
const ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive";
const OPEN_METEO_LICENSE = "CC BY 4.0 (Open-Meteo)";
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const OVERPASS_URL = "https://overpass-api.de/api/interpreter";
const OSM_USER_AGENT = "Kivora/0.2 (contact: shabbirmia520@gmail.com)";

export interface IngestionBundle {
  observations: Omit<ObservationRecord, "assessment_id">[];
  forecast_series: ForecastDayPoint[];
  summary_metrics: Record<string, number | null>;
  uncertainty_notes: string[];
  nearby_context: RiskAssessmentOut["nearby_context"];
}

function requestTarget(baseUrl: string, params: Record<string, string | number>): URL {
  const apiKey = (process.env.OPEN_METEO_API_KEY || "").trim();
  let targetUrl = baseUrl;
  if (apiKey) {
    targetUrl = targetUrl
      .replace("://api.", "://customer-api.")
      .replace("://flood-api.", "://customer-flood-api.")
      .replace("://archive-api.", "://customer-archive-api.");
  }
  const url = new URL(targetUrl);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, String(v));
  }
  if (apiKey) {
    url.searchParams.set("apikey", apiKey);
  }
  return url;
}

function safeNumbers(values: unknown): number[] {
  if (!Array.isArray(values)) return [];
  return values.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
}

function roundTo(val: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(val * factor) / factor;
}

async function fetchForecast(lat: number, lon: number, fetchedAt: string) {
  const observations: Omit<ObservationRecord, "assessment_id">[] = [];
  const forecastSeries: ForecastDayPoint[] = [];
  const metrics: Record<string, number | null> = {
    forecast_7d_precipitation_mm: null,
    forecast_peak_daily_precipitation_mm: null,
    forecast_peak_temp_max_c: null,
    forecast_hot_days_ge_35c: null,
    forecast_peak_wind_gust_kmh: null,
    forecast_7d_et0_mm: null,
  };

  try {
    const url = requestTarget(FORECAST_URL, {
      latitude: lat,
      longitude: lon,
      daily: [
        "temperature_2m_max",
        "temperature_2m_min",
        "precipitation_sum",
        "wind_gusts_10m_max",
        "et0_fao_evapotranspiration",
      ].join(","),
      forecast_days: 7,
      timezone: "UTC",
    });

    const resp = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const payload = (await resp.json()) as { daily?: Record<string, unknown[]> };
    const daily = payload.daily || {};
    const dates = Array.isArray(daily.time) ? (daily.time as string[]) : [];
    const tmax = Array.isArray(daily.temperature_2m_max) ? (daily.temperature_2m_max as (number | null)[]) : [];
    const tmin = Array.isArray(daily.temperature_2m_min) ? (daily.temperature_2m_min as (number | null)[]) : [];
    const precip = Array.isArray(daily.precipitation_sum) ? (daily.precipitation_sum as (number | null)[]) : [];
    const gusts = Array.isArray(daily.wind_gusts_10m_max) ? (daily.wind_gusts_10m_max as (number | null)[]) : [];
    const et0 = Array.isArray(daily.et0_fao_evapotranspiration) ? (daily.et0_fao_evapotranspiration as (number | null)[]) : [];

    for (let i = 0; i < dates.length; i++) {
      forecastSeries.push({
        date: String(dates[i]),
        temp_max_c: typeof tmax[i] === "number" ? tmax[i] : null,
        temp_min_c: typeof tmin[i] === "number" ? tmin[i] : null,
        precipitation_mm: typeof precip[i] === "number" ? precip[i] : null,
        wind_gusts_kmh: typeof gusts[i] === "number" ? gusts[i] : null,
      });
    }

    const precipNums = safeNumbers(precip);
    const tmaxNums = safeNumbers(tmax);
    const gustNums = safeNumbers(gusts);
    const et0Nums = safeNumbers(et0);

    metrics.forecast_7d_precipitation_mm = precipNums.length
      ? roundTo(precipNums.reduce((a, b) => a + b, 0), 2)
      : null;
    metrics.forecast_peak_daily_precipitation_mm = precipNums.length
      ? roundTo(Math.max(...precipNums), 2)
      : null;
    metrics.forecast_peak_temp_max_c = tmaxNums.length ? roundTo(Math.max(...tmaxNums), 2) : null;
    metrics.forecast_hot_days_ge_35c = tmaxNums.length
      ? tmaxNums.filter((t) => t >= 35.0).length
      : null;
    metrics.forecast_peak_wind_gust_kmh = gustNums.length ? roundTo(Math.max(...gustNums), 2) : null;
    metrics.forecast_7d_et0_mm = et0Nums.length
      ? roundTo(et0Nums.reduce((a, b) => a + b, 0), 2)
      : null;

    const unitsMap: Record<string, [string, string]> = {
      forecast_7d_precipitation_mm: ["mm", "7-day cumulative forecast precipitation"],
      forecast_peak_daily_precipitation_mm: ["mm/day", "Peak 24h forecast precipitation"],
      forecast_peak_temp_max_c: ["°C", "Peak 7-day daily maximum temperature"],
      forecast_hot_days_ge_35c: ["days", "Count of forecast days >= 35 °C"],
      forecast_peak_wind_gust_kmh: ["km/h", "Peak 7-day 10m wind gusts"],
      forecast_7d_et0_mm: ["mm", "7-day FAO reference evapotranspiration"],
    };

    for (const [key, [unit, notes]] of Object.entries(unitsMap)) {
      const val = metrics[key];
      observations.push({
        id: newId(),
        provider_name: "Open-Meteo Weather Forecast",
        provider_url: FORECAST_URL,
        license: OPEN_METEO_LICENSE,
        data_category: "forecast",
        metric_name: key,
        metric_value: val,
        metric_unit: unit,
        observed_at: fetchedAt,
        fetched_at: fetchedAt,
        quality_status: val !== null ? "ok" : "unavailable",
        raw_notes: notes,
      });
    }

    return { observations, forecastSeries, metrics, note: null as string | null };
  } catch (err) {
    observations.push({
      id: newId(),
      provider_name: "Open-Meteo Weather Forecast",
      provider_url: FORECAST_URL,
      license: OPEN_METEO_LICENSE,
      data_category: "forecast",
      metric_name: "forecast_7d_bundle",
      metric_value: null,
      metric_unit: "n/a",
      observed_at: fetchedAt,
      fetched_at: fetchedAt,
      quality_status: "unavailable",
      raw_notes: `Forecast upstream unavailable: ${err instanceof Error ? err.name : "Error"}`,
    });
    return {
      observations,
      forecastSeries,
      metrics,
      note: "7-day weather forecast endpoint could not be reached; weather hazard indicators may lack full fidelity.",
    };
  }
}

async function fetchFlood(lat: number, lon: number, fetchedAt: string) {
  const observations: Omit<ObservationRecord, "assessment_id">[] = [];
  const metrics: Record<string, number | null> = {
    glofas_peak_river_discharge_m3s: null,
    glofas_mean_river_discharge_m3s: null,
    glofas_discharge_ratio: null,
  };

  try {
    const url = requestTarget(FLOOD_URL, {
      latitude: lat,
      longitude: lon,
      daily: "river_discharge,river_discharge_mean,river_discharge_max",
      forecast_days: 7,
    });
    const resp = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const payload = (await resp.json()) as { daily?: Record<string, unknown[]> };
    const daily = payload.daily || {};
    const discharge = safeNumbers(daily.river_discharge);
    const meanVals = safeNumbers(daily.river_discharge_mean);

    const peakQ = discharge.length ? roundTo(Math.max(...discharge), 3) : null;
    const meanQ = meanVals.length
      ? roundTo(meanVals.reduce((a, b) => a + b, 0) / meanVals.length, 3)
      : null;
    const ratio = peakQ !== null && meanQ !== null ? roundTo(peakQ / Math.max(meanQ, 0.1), 2) : null;

    metrics.glofas_peak_river_discharge_m3s = peakQ;
    metrics.glofas_mean_river_discharge_m3s = meanQ;
    metrics.glofas_discharge_ratio = ratio;

    const noteExtra =
      peakQ !== null ? "" : "No river channel grid value at coordinates (coastal/urban cell).";

    const specs: Array<[string, string, string]> = [
      ["glofas_peak_river_discharge_m3s", "m³/s", "GloFAS 7-day peak modeled river discharge"],
      ["glofas_discharge_ratio", "ratio", "Peak-to-baseline river discharge ratio"],
    ];
    for (const [metricKey, unit, desc] of specs) {
      const val = metrics[metricKey];
      observations.push({
        id: newId(),
        provider_name: "Open-Meteo GloFAS Flood API",
        provider_url: FLOOD_URL,
        license: OPEN_METEO_LICENSE,
        data_category: "modeled_indicator",
        metric_name: metricKey,
        metric_value: val,
        metric_unit: unit,
        observed_at: fetchedAt,
        fetched_at: fetchedAt,
        quality_status: val !== null ? "ok" : "unavailable",
        raw_notes: noteExtra || desc,
      });
    }

    const note =
      peakQ === null
        ? "GloFAS gridded river discharge is unavailable for this grid cell; flood indicator relies on precipitation and site drainage profile."
        : null;
    return { observations, metrics, note };
  } catch (err) {
    observations.push({
      id: newId(),
      provider_name: "Open-Meteo GloFAS Flood API",
      provider_url: FLOOD_URL,
      license: OPEN_METEO_LICENSE,
      data_category: "modeled_indicator",
      metric_name: "glofas_river_discharge",
      metric_value: null,
      metric_unit: "m³/s",
      observed_at: fetchedAt,
      fetched_at: fetchedAt,
      quality_status: "unavailable",
      raw_notes: `GloFAS upstream unavailable: ${err instanceof Error ? err.name : "Error"}`,
    });
    return {
      observations,
      metrics,
      note: "GloFAS hydrological discharge feed was unavailable during this run.",
    };
  }
}

async function fetchHistoricalBaseline(lat: number, lon: number, fetchedAt: string) {
  const observations: Omit<ObservationRecord, "assessment_id">[] = [];
  const metrics: Record<string, number | null> = {
    historical_30d_precipitation_mm: null,
    historical_30d_et0_mm: null,
    historical_30d_dry_days: null,
  };

  const endDate = new Date(Date.now() - 5 * 86400_000);
  const startDate = new Date(endDate.getTime() - 29 * 86400_000);
  const endStr = endDate.toISOString().slice(0, 10);
  const startStr = startDate.toISOString().slice(0, 10);

  try {
    const url = requestTarget(ARCHIVE_URL, {
      latitude: lat,
      longitude: lon,
      start_date: startStr,
      end_date: endStr,
      daily: "precipitation_sum,et0_fao_evapotranspiration",
      timezone: "UTC",
    });
    const resp = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const payload = (await resp.json()) as { daily?: Record<string, unknown[]> };
    const daily = payload.daily || {};
    const precip = safeNumbers(daily.precipitation_sum);
    const et0 = safeNumbers(daily.et0_fao_evapotranspiration);

    metrics.historical_30d_precipitation_mm = precip.length
      ? roundTo(precip.reduce((a, b) => a + b, 0), 2)
      : null;
    metrics.historical_30d_et0_mm = et0.length
      ? roundTo(et0.reduce((a, b) => a + b, 0), 2)
      : null;
    metrics.historical_30d_dry_days = precip.length
      ? precip.filter((p) => p < 1.0).length
      : null;

    const obsAt = `${endStr}T00:00:00.000Z`;
    const specs: Array<[string, string, string]> = [
      ["historical_30d_precipitation_mm", "mm", `Trailing 30d reanalysis rainfall (${startStr} to ${endStr})`],
      ["historical_30d_et0_mm", "mm", `Trailing 30d reference evapotranspiration (${startStr} to ${endStr})`],
      ["historical_30d_dry_days", "days", "Trailing 30d count of dry days (<1mm)"],
    ];
    for (const [key, unit, desc] of specs) {
      const val = metrics[key];
      observations.push({
        id: newId(),
        provider_name: "Open-Meteo ERA5 Historical Archive",
        provider_url: ARCHIVE_URL,
        license: OPEN_METEO_LICENSE,
        data_category: "historical_reanalysis",
        metric_name: key,
        metric_value: val,
        metric_unit: unit,
        observed_at: obsAt,
        fetched_at: fetchedAt,
        quality_status: val !== null ? "ok" : "unavailable",
        raw_notes: desc,
      });
    }

    return { observations, metrics, note: null as string | null };
  } catch (err) {
    observations.push({
      id: newId(),
      provider_name: "Open-Meteo ERA5 Historical Archive",
      provider_url: ARCHIVE_URL,
      license: OPEN_METEO_LICENSE,
      data_category: "historical_reanalysis",
      metric_name: "historical_30d_bundle",
      metric_value: null,
      metric_unit: "n/a",
      observed_at: fetchedAt,
      fetched_at: fetchedAt,
      quality_status: "unavailable",
      raw_notes: `Historical archive unavailable: ${err instanceof Error ? err.name : "Error"}`,
    });
    return {
      observations,
      metrics,
      note: "Trailing 30-day historical baseline could not be retrieved; drought/saturation context is limited.",
    };
  }
}

export async function fetchNearbyContext(
  lat: number,
  lon: number
): Promise<RiskAssessmentOut["nearby_context"]> {
  const query = `
    [out:json][timeout:7];
    (
      node["amenity"~"hospital|fire_station|clinic"](around:2000,${lat},${lon});
      way["waterway"~"river|canal|drain|stream"](around:1500,${lat},${lon});
    );
    out count;
  `;
  try {
    const resp = await fetch(OVERPASS_URL, {
      method: "POST",
      headers: {
        "User-Agent": OSM_USER_AGENT,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ data: query }).toString(),
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = (await resp.json()) as {
      elements?: Array<{ tags?: { nodes?: string; ways?: string } }>;
    };
    const counts = data.elements?.[0]?.tags || {};
    return {
      status: "ok",
      provider: "OpenStreetMap Overpass",
      license: "ODbL",
      emergency_facilities_2km: Number(counts.nodes || 0),
      waterways_1500m: Number(counts.ways || 0),
    };
  } catch (err) {
    return {
      status: "unavailable",
      provider: "OpenStreetMap Overpass",
      license: "ODbL",
      emergency_facilities_2km: null,
      waterways_1500m: null,
      note: `Overpass query skipped (${err instanceof Error ? err.name : "Error"}).`,
    };
  }
}

export async function fetchEnvironmentalBundle(lat: number, lon: number): Promise<IngestionBundle> {
  const fetchedAt = nowIso();
  const [forecastRes, floodRes, histRes, nearby] = await Promise.all([
    fetchForecast(lat, lon, fetchedAt),
    fetchFlood(lat, lon, fetchedAt),
    fetchHistoricalBaseline(lat, lon, fetchedAt),
    fetchNearbyContext(lat, lon),
  ]);

  const uncertainty_notes = [forecastRes.note, floodRes.note, histRes.note].filter(
    (n): n is string => Boolean(n)
  );

  return {
    observations: [...forecastRes.observations, ...floodRes.observations, ...histRes.observations],
    forecast_series: forecastRes.forecastSeries,
    summary_metrics: {
      ...forecastRes.metrics,
      ...floodRes.metrics,
      ...histRes.metrics,
    },
    uncertainty_notes,
    nearby_context: nearby,
  };
}

declare global {
  var __kivoraLastNominatimAt: number | undefined;
}

export async function geocodePlace(query: string): Promise<GeocodeResult[]> {
  const now = Date.now();
  const last = globalThis.__kivoraLastNominatimAt || 0;
  const waitMs = 1000 - (now - last);
  if (waitMs > 0) {
    await new Promise((r) => setTimeout(r, waitMs));
  }
  globalThis.__kivoraLastNominatimAt = Date.now();

  const endpoint = process.env.KIVORA_NOMINATIM_URL || NOMINATIM_URL;
  const url = new URL(endpoint);
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", "5");

  const resp = await fetch(url, {
    headers: { "User-Agent": OSM_USER_AGENT },
    signal: AbortSignal.timeout(12000),
  });
  if (!resp.ok) {
    throw new Error(`Nominatim HTTP ${resp.status}`);
  }
  const items = (await resp.json()) as Array<{
    display_name?: string;
    lat: string;
    lon: string;
    address?: Record<string, string>;
  }>;

  return items.map((item) => {
    const addr = item.address || {};
    const city = addr.city || addr.town || addr.village || addr.state || "";
    const country = addr.country || "";
    return {
      display_name: item.display_name || query,
      latitude: Number(item.lat),
      longitude: Number(item.lon),
      city,
      country,
      provider: "OpenStreetMap Nominatim",
      license: "ODbL",
    };
  });
}
