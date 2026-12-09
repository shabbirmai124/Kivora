import asyncio
from datetime import date, datetime, timedelta, timezone

import httpx

from app.core.config import get_settings
from app.services.ingestion.base import IngestionBundle, ObservationRecord

FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
FLOOD_URL = "https://flood-api.open-meteo.com/v1/flood"
ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive"
OPEN_METEO_LICENSE = "CC BY 4.0 (Open-Meteo)"


def _request_target(url: str, params: dict) -> tuple[str, dict]:
    """Use Open-Meteo's licensed customer endpoints when a commercial key is configured."""
    api_key = get_settings().OPEN_METEO_API_KEY.strip()
    if not api_key:
        return url, params

    customer_url = url.replace("://api.", "://customer-api.")
    customer_url = customer_url.replace("://flood-api.", "://customer-flood-api.")
    customer_url = customer_url.replace("://archive-api.", "://customer-archive-api.")
    return customer_url, {**params, "apikey": api_key}


def _safe_numbers(values: list | None) -> list[float]:
    if not values:
        return []
    return [float(v) for v in values if v is not None]


async def _fetch_forecast(
    client: httpx.AsyncClient,
    lat: float,
    lon: float,
    fetched_at: datetime,
) -> tuple[list[ObservationRecord], list[dict], dict[str, float | None], str | None]:
    observations: list[ObservationRecord] = []
    forecast_series: list[dict] = []
    metrics: dict[str, float | None] = {
        "forecast_7d_precipitation_mm": None,
        "forecast_peak_daily_precipitation_mm": None,
        "forecast_peak_temp_max_c": None,
        "forecast_hot_days_ge_35c": None,
        "forecast_peak_wind_gust_kmh": None,
        "forecast_7d_et0_mm": None,
    }

    try:
        forecast_params = {
                "latitude": lat,
                "longitude": lon,
                "daily": ",".join(
                    [
                        "temperature_2m_max",
                        "temperature_2m_min",
                        "precipitation_sum",
                        "wind_gusts_10m_max",
                        "et0_fao_evapotranspiration",
                    ]
                ),
                "forecast_days": 7,
                "timezone": "UTC",
            }
        request_url, request_params = _request_target(FORECAST_URL, forecast_params)
        resp = await client.get(request_url, params=request_params)
        resp.raise_for_status()
        payload = resp.json()
        daily = payload.get("daily", {})
        dates = daily.get("time", [])
        tmax = daily.get("temperature_2m_max", [])
        tmin = daily.get("temperature_2m_min", [])
        precip = daily.get("precipitation_sum", [])
        gusts = daily.get("wind_gusts_10m_max", [])
        et0 = daily.get("et0_fao_evapotranspiration", [])

        for idx, day_str in enumerate(dates):
            forecast_series.append(
                {
                    "date": day_str,
                    "temp_max_c": tmax[idx] if idx < len(tmax) else None,
                    "temp_min_c": tmin[idx] if idx < len(tmin) else None,
                    "precipitation_mm": precip[idx] if idx < len(precip) else None,
                    "wind_gusts_kmh": gusts[idx] if idx < len(gusts) else None,
                }
            )

        precip_nums = _safe_numbers(precip)
        tmax_nums = _safe_numbers(tmax)
        gust_nums = _safe_numbers(gusts)
        et0_nums = _safe_numbers(et0)

        metrics["forecast_7d_precipitation_mm"] = round(sum(precip_nums), 2) if precip_nums else None
        metrics["forecast_peak_daily_precipitation_mm"] = round(max(precip_nums), 2) if precip_nums else None
        metrics["forecast_peak_temp_max_c"] = round(max(tmax_nums), 2) if tmax_nums else None
        metrics["forecast_hot_days_ge_35c"] = float(sum(1 for t in tmax_nums if t >= 35.0)) if tmax_nums else None
        metrics["forecast_peak_wind_gust_kmh"] = round(max(gust_nums), 2) if gust_nums else None
        metrics["forecast_7d_et0_mm"] = round(sum(et0_nums), 2) if et0_nums else None

        units_map = {
            "forecast_7d_precipitation_mm": ("mm", "7-day cumulative forecast precipitation"),
            "forecast_peak_daily_precipitation_mm": ("mm/day", "Peak 24h forecast precipitation"),
            "forecast_peak_temp_max_c": ("°C", "Peak 7-day daily maximum temperature"),
            "forecast_hot_days_ge_35c": ("days", "Count of forecast days >= 35 °C"),
            "forecast_peak_wind_gust_kmh": ("km/h", "Peak 7-day 10m wind gusts"),
            "forecast_7d_et0_mm": ("mm", "7-day FAO reference evapotranspiration"),
        }
        for key, (unit, notes) in units_map.items():
            val = metrics[key]
            observations.append(
                ObservationRecord(
                    provider_name="Open-Meteo Weather Forecast",
                    provider_url=FORECAST_URL,
                    license=OPEN_METEO_LICENSE,
                    data_category="forecast",
                    metric_name=key,
                    metric_value=val,
                    metric_unit=unit,
                    observed_at=fetched_at,
                    fetched_at=fetched_at,
                    quality_status="ok" if val is not None else "unavailable",
                    raw_notes=notes,
                )
            )
        return observations, forecast_series, metrics, None
    except Exception as exc:
        observations.append(
            ObservationRecord(
                provider_name="Open-Meteo Weather Forecast",
                provider_url=FORECAST_URL,
                license=OPEN_METEO_LICENSE,
                data_category="forecast",
                metric_name="forecast_7d_bundle",
                metric_value=None,
                metric_unit="n/a",
                observed_at=fetched_at,
                fetched_at=fetched_at,
                quality_status="unavailable",
                raw_notes=f"Forecast upstream unavailable: {type(exc).__name__}",
            )
        )
        return observations, forecast_series, metrics, "7-day weather forecast endpoint could not be reached; weather hazard indicators may lack full fidelity."


async def _fetch_flood(
    client: httpx.AsyncClient,
    lat: float,
    lon: float,
    fetched_at: datetime,
) -> tuple[list[ObservationRecord], dict[str, float | None], str | None]:
    observations: list[ObservationRecord] = []
    metrics: dict[str, float | None] = {
        "glofas_peak_river_discharge_m3s": None,
        "glofas_mean_river_discharge_m3s": None,
        "glofas_discharge_ratio": None,
    }
    try:
        flood_params = {
                "latitude": lat,
                "longitude": lon,
                "daily": "river_discharge,river_discharge_mean,river_discharge_max",
                "forecast_days": 7,
            }
        request_url, request_params = _request_target(FLOOD_URL, flood_params)
        resp = await client.get(request_url, params=request_params)
        resp.raise_for_status()
        daily = resp.json().get("daily", {})
        discharge = _safe_numbers(daily.get("river_discharge"))
        mean_vals = _safe_numbers(daily.get("river_discharge_mean"))

        peak_q = round(max(discharge), 3) if discharge else None
        mean_q = round(sum(mean_vals) / len(mean_vals), 3) if mean_vals else None
        ratio = round(peak_q / max(mean_q, 0.1), 2) if (peak_q is not None and mean_q is not None) else None

        metrics["glofas_peak_river_discharge_m3s"] = peak_q
        metrics["glofas_mean_river_discharge_m3s"] = mean_q
        metrics["glofas_discharge_ratio"] = ratio

        quality = "ok" if peak_q is not None else "unavailable"
        note_extra = "" if peak_q is not None else "No river channel grid value at coordinates (coastal/urban cell)."
        for metric_key, unit, desc in [
            ("glofas_peak_river_discharge_m3s", "m³/s", "GloFAS 7-day peak modeled river discharge"),
            ("glofas_discharge_ratio", "ratio", "Peak-to-baseline river discharge ratio"),
        ]:
            observations.append(
                ObservationRecord(
                    provider_name="Open-Meteo GloFAS Flood API",
                    provider_url=FLOOD_URL,
                    license=OPEN_METEO_LICENSE,
                    data_category="modeled_indicator",
                    metric_name=metric_key,
                    metric_value=metrics[metric_key],
                    metric_unit=unit,
                    observed_at=fetched_at,
                    fetched_at=fetched_at,
                    quality_status=quality if metrics[metric_key] is not None else "unavailable",
                    raw_notes=note_extra or desc,
                )
            )
        uncertainty = (
            "GloFAS gridded river discharge is unavailable for this grid cell; flood indicator relies on precipitation and site drainage profile."
            if peak_q is None
            else None
        )
        return observations, metrics, uncertainty
    except Exception as exc:
        observations.append(
            ObservationRecord(
                provider_name="Open-Meteo GloFAS Flood API",
                provider_url=FLOOD_URL,
                license=OPEN_METEO_LICENSE,
                data_category="modeled_indicator",
                metric_name="glofas_river_discharge",
                metric_value=None,
                metric_unit="m³/s",
                observed_at=fetched_at,
                fetched_at=fetched_at,
                quality_status="unavailable",
                raw_notes=f"GloFAS upstream unavailable: {type(exc).__name__}",
            )
        )
        return observations, metrics, "GloFAS hydrological discharge feed was unavailable during this run."


async def _fetch_historical_baseline(
    client: httpx.AsyncClient,
    lat: float,
    lon: float,
    fetched_at: datetime,
) -> tuple[list[ObservationRecord], dict[str, float | None], str | None]:
    observations: list[ObservationRecord] = []
    metrics: dict[str, float | None] = {
        "historical_30d_precipitation_mm": None,
        "historical_30d_et0_mm": None,
        "historical_30d_dry_days": None,
    }
    end_day = date.today() - timedelta(days=5)
    start_day = end_day - timedelta(days=29)
    try:
        archive_params = {
                "latitude": lat,
                "longitude": lon,
                "start_date": start_day.isoformat(),
                "end_date": end_day.isoformat(),
                "daily": "precipitation_sum,et0_fao_evapotranspiration",
                "timezone": "UTC",
            }
        request_url, request_params = _request_target(ARCHIVE_URL, archive_params)
        resp = await client.get(request_url, params=request_params)
        resp.raise_for_status()
        daily = resp.json().get("daily", {})
        precip = _safe_numbers(daily.get("precipitation_sum"))
        et0 = _safe_numbers(daily.get("et0_fao_evapotranspiration"))

        metrics["historical_30d_precipitation_mm"] = round(sum(precip), 2) if precip else None
        metrics["historical_30d_et0_mm"] = round(sum(et0), 2) if et0 else None
        metrics["historical_30d_dry_days"] = float(sum(1 for p in precip if p < 1.0)) if precip else None

        obs_dt = datetime.combine(end_day, datetime.min.time(), tzinfo=timezone.utc)
        for key, unit, desc in [
            ("historical_30d_precipitation_mm", "mm", f"Trailing 30d reanalysis rainfall ({start_day} to {end_day})"),
            ("historical_30d_et0_mm", "mm", f"Trailing 30d reference evapotranspiration ({start_day} to {end_day})"),
            ("historical_30d_dry_days", "days", "Trailing 30d count of dry days (<1mm)"),
        ]:
            val = metrics[key]
            observations.append(
                ObservationRecord(
                    provider_name="Open-Meteo ERA5 Historical Archive",
                    provider_url=ARCHIVE_URL,
                    license=OPEN_METEO_LICENSE,
                    data_category="historical_reanalysis",
                    metric_name=key,
                    metric_value=val,
                    metric_unit=unit,
                    observed_at=obs_dt,
                    fetched_at=fetched_at,
                    quality_status="ok" if val is not None else "unavailable",
                    raw_notes=desc,
                )
            )
        return observations, metrics, None
    except Exception as exc:
        observations.append(
            ObservationRecord(
                provider_name="Open-Meteo ERA5 Historical Archive",
                provider_url=ARCHIVE_URL,
                license=OPEN_METEO_LICENSE,
                data_category="historical_reanalysis",
                metric_name="historical_30d_bundle",
                metric_value=None,
                metric_unit="n/a",
                observed_at=fetched_at,
                fetched_at=fetched_at,
                quality_status="unavailable",
                raw_notes=f"Historical archive unavailable: {type(exc).__name__}",
            )
        )
        return observations, metrics, "Trailing 30-day historical baseline could not be retrieved; drought/saturation context is limited."


async def fetch_open_meteo_bundle(
    lat: float,
    lon: float,
    client: httpx.AsyncClient | None = None,
) -> IngestionBundle:
    """Fetch 7-day forecast, GloFAS flood discharge, and 30-day historical baseline in parallel."""
    settings = get_settings()
    fetched_at = datetime.now(timezone.utc)

    async def _run(http_client: httpx.AsyncClient) -> IngestionBundle:
        (f_obs, f_series, f_metrics, f_note), (fl_obs, fl_metrics, fl_note), (h_obs, h_metrics, h_note) = (
            await asyncio.gather(
                _fetch_forecast(http_client, lat, lon, fetched_at),
                _fetch_flood(http_client, lat, lon, fetched_at),
                _fetch_historical_baseline(http_client, lat, lon, fetched_at),
            )
        )
        bundle = IngestionBundle(
            observations=[*f_obs, *fl_obs, *h_obs],
            forecast_series=f_series,
            summary_metrics={**f_metrics, **fl_metrics, **h_metrics},
            uncertainty_notes=[n for n in (f_note, fl_note, h_note) if n],
        )
        return bundle

    if client is not None:
        return await _run(client)

    async with httpx.AsyncClient(timeout=settings.HTTP_TIMEOUT_SECONDS) as owned_client:
        return await _run(owned_client)
