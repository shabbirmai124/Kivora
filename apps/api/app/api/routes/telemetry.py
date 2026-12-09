from datetime import datetime, timezone
from typing import Any

import httpx
from fastapi import APIRouter, Query

router = APIRouter(prefix="/telemetry", tags=["Telemetry"])

_CACHE: dict[str, tuple[float, dict[str, Any]]] = {}
_CACHE_TTL_SECONDS = 300.0


@router.get("/live")
async def get_live_telemetry(
    lat: float = Query(23.8103, ge=-90.0, le=90.0),
    lon: float = Query(90.4125, ge=-180.0, le=180.0),
    label: str = Query("Dhaka Reference", max_length=80),
) -> dict[str, Any]:
    cache_key = f"{lat:.3f}:{lon:.3f}"
    now_ts = datetime.now(timezone.utc).timestamp()
    cached = _CACHE.get(cache_key)
    if cached and (now_ts - cached[0]) < _CACHE_TTL_SECONDS:
        return {**cached[1], "label": label, "cached": True}

    precip_7d_mm: float | None = None
    peak_temp_c: float | None = None
    peak_wind_gust_kmh: float | None = None
    dry_days_7d: int | None = None
    river_discharge_m3s: float | None = None
    weather_status = "unavailable"
    flood_status = "unavailable"

    async with httpx.AsyncClient(timeout=4.5) as client:
        try:
            weather_res = await client.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": f"{lat:.4f}",
                    "longitude": f"{lon:.4f}",
                    "daily": "precipitation_sum,temperature_2m_max,wind_gusts_10m_max",
                    "forecast_days": "7",
                    "timezone": "UTC",
                },
            )
            if weather_res.status_code == 200:
                daily = weather_res.json().get("daily", {})
                rains = [float(x) for x in daily.get("precipitation_sum", []) if x is not None]
                temps = [float(x) for x in daily.get("temperature_2m_max", []) if x is not None]
                gusts = [float(x) for x in daily.get("wind_gusts_10m_max", []) if x is not None]
                if rains:
                    precip_7d_mm = round(sum(rains), 1)
                    dry_days_7d = sum(1 for r in rains if r < 1.0)
                if temps:
                    peak_temp_c = round(max(temps), 1)
                if gusts:
                    peak_wind_gust_kmh = round(max(gusts), 1)
                weather_status = "available"
        except Exception:
            weather_status = "unavailable"

        try:
            flood_res = await client.get(
                "https://flood-api.open-meteo.com/v1/flood",
                params={
                    "latitude": f"{lat:.4f}",
                    "longitude": f"{lon:.4f}",
                    "daily": "river_discharge_max",
                    "forecast_days": "7",
                },
            )
            if flood_res.status_code == 200:
                discharges = [
                    float(x)
                    for x in flood_res.json().get("daily", {}).get("river_discharge_max", [])
                    if x is not None
                ]
                if discharges:
                    river_discharge_m3s = round(max(discharges), 1)
                    flood_status = "available"
        except Exception:
            flood_status = "unavailable"

    payload: dict[str, Any] = {
        "label": label,
        "latitude": lat,
        "longitude": lon,
        "fetched_at": datetime.now(timezone.utc).isoformat(),
        "weather_status": weather_status,
        "flood_status": flood_status,
        "metrics": {
            "precip_7d_mm": precip_7d_mm,
            "peak_temp_c": peak_temp_c,
            "peak_wind_gust_kmh": peak_wind_gust_kmh,
            "dry_days_7d": dry_days_7d,
            "river_discharge_m3s": river_discharge_m3s,
        },
        "sources": [
            {
                "name": "Open-Meteo Forecast API",
                "url": "https://open-meteo.com/",
                "license": "CC BY 4.0 (Non-commercial public tier)",
                "status": weather_status,
            },
            {
                "name": "Open-Meteo GloFAS Flood API",
                "url": "https://www.globalfloods.eu/",
                "license": "Copernicus EMS / CC BY 4.0",
                "status": flood_status,
            },
        ],
    }
    _CACHE[cache_key] = (now_ts, payload)
    return payload
