import { enforceRateLimit, handleRouteError, jsonResponse } from "@/lib/server/security";

interface LiveTelemetryCacheEntry {
  expiresAt: number;
  payload: Record<string, unknown>;
}

const telemetryCache = new Map<string, LiveTelemetryCacheEntry>();
const CACHE_TTL_MS = 5 * 60 * 1000;

export async function GET(req: Request) {
  try {
    enforceRateLimit("public-telemetry", req, 30, 60);
    const url = new URL(req.url);
    const lat = Number(url.searchParams.get("lat") ?? "23.8103");
    const lon = Number(url.searchParams.get("lon") ?? "90.4125");
    const label = (url.searchParams.get("label") || "Dhaka Basin Reference").slice(0, 80);

    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      return jsonResponse({ detail: "Invalid coordinates supplied." }, 400);
    }

    const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
    const now = Date.now();
    const cached = telemetryCache.get(key);
    if (cached && cached.expiresAt > now) {
      return jsonResponse({ ...cached.payload, label, cached: true });
    }

    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&daily=temperature_2m_max,precipitation_sum,wind_gusts_10m_max&forecast_days=7&timezone=UTC`;
    const floodUrl = `https://flood-api.open-meteo.com/v1/flood?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&daily=river_discharge&forecast_days=7`;

    const [weatherRes, floodRes] = await Promise.allSettled([
      fetch(forecastUrl, { signal: AbortSignal.timeout(4500) }),
      fetch(floodUrl, { signal: AbortSignal.timeout(4500) }),
    ]);

    let precip7dMm: number | null = null;
    let peakTempC: number | null = null;
    let peakGustKmh: number | null = null;
    let dryDaysCount: number | null = null;
    let weatherStatus: "available" | "unavailable" = "unavailable";

    if (weatherRes.status === "fulfilled" && weatherRes.value.ok) {
      const data = (await weatherRes.value.json()) as {
        daily?: {
          temperature_2m_max?: Array<number | null>;
          precipitation_sum?: Array<number | null>;
          wind_gusts_10m_max?: Array<number | null>;
        };
      };
      const temps = (data.daily?.temperature_2m_max || []).filter((n): n is number => typeof n === "number");
      const rains = (data.daily?.precipitation_sum || []).filter((n): n is number => typeof n === "number");
      const gusts = (data.daily?.wind_gusts_10m_max || []).filter((n): n is number => typeof n === "number");

      if (temps.length > 0 || rains.length > 0 || gusts.length > 0) {
        weatherStatus = "available";
        precip7dMm = rains.length ? Number(rains.reduce((a, b) => a + b, 0).toFixed(1)) : null;
        peakTempC = temps.length ? Number(Math.max(...temps).toFixed(1)) : null;
        peakGustKmh = gusts.length ? Number(Math.max(...gusts).toFixed(1)) : null;
        dryDaysCount = rains.length ? rains.filter((r) => r < 1).length : null;
      }
    }

    let riverDischargeM3s: number | null = null;
    let floodStatus: "available" | "unavailable" = "unavailable";
    if (floodRes.status === "fulfilled" && floodRes.value.ok) {
      const fData = (await floodRes.value.json()) as {
        daily?: { river_discharge?: Array<number | null> };
      };
      const vals = (fData.daily?.river_discharge || []).filter((n): n is number => typeof n === "number");
      if (vals.length > 0) {
        floodStatus = "available";
        riverDischargeM3s = Number(Math.max(...vals).toFixed(1));
      }
    }

    const payload = {
      label,
      latitude: Number(lat.toFixed(4)),
      longitude: Number(lon.toFixed(4)),
      fetched_at: new Date().toISOString(),
      weather_status: weatherStatus,
      flood_status: floodStatus,
      metrics: {
        precip_7d_mm: precip7dMm,
        peak_temp_c: peakTempC,
        peak_wind_gust_kmh: peakGustKmh,
        dry_days_7d: dryDaysCount,
        river_discharge_m3s: riverDischargeM3s,
      },
      sources: [
        {
          name: "Open-Meteo Forecast API",
          url: "https://open-meteo.com/",
          license: "CC BY 4.0 (Non-commercial public tier)",
          status: weatherStatus,
        },
        {
          name: "Open-Meteo GloFAS Flood API",
          url: "https://www.globalfloods.eu/",
          license: "Copernicus / CC BY 4.0",
          status: floodStatus,
        },
      ],
    };

    telemetryCache.set(key, { expiresAt: now + CACHE_TTL_MS, payload });
    return jsonResponse({ ...payload, cached: false });
  } catch (err) {
    return handleRouteError(err);
  }
}
