from datetime import datetime

from pydantic import BaseModel


class ObservationOut(BaseModel):
    id: str
    provider_name: str
    provider_url: str
    license: str
    data_category: str
    metric_name: str
    metric_value: float | None
    metric_unit: str
    observed_at: datetime
    fetched_at: datetime
    quality_status: str
    raw_notes: str


class ForecastDayPoint(BaseModel):
    date: str
    temp_max_c: float | None = None
    temp_min_c: float | None = None
    precipitation_mm: float | None = None
    wind_gusts_kmh: float | None = None


class RiskAssessmentOut(BaseModel):
    id: str
    organization_id: str
    property_id: str
    assessed_at: datetime
    engine_version: str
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
    forecast_series: list[dict]
    nearby_context: dict
    observations: list[ObservationOut]
    disclaimer: str = (
        "Analytical environmental indicators only. Not a replacement for official "
        "government emergency warnings or licensed engineering surveys."
    )
