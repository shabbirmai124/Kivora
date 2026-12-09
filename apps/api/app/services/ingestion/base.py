from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class ObservationRecord:
    """Normalized environmental observation carrying full source provenance."""

    provider_name: str
    provider_url: str
    license: str
    data_category: str
    metric_name: str
    metric_value: float | None
    metric_unit: str
    observed_at: datetime
    fetched_at: datetime
    quality_status: str = "ok"
    raw_notes: str = ""


@dataclass
class IngestionBundle:
    """Combined multi-provider environmental payload for a single property assessment."""

    observations: list[ObservationRecord] = field(default_factory=list)
    forecast_series: list[dict] = field(default_factory=list)
    nearby_context: dict = field(default_factory=dict)
    summary_metrics: dict[str, float | None] = field(default_factory=dict)
    uncertainty_notes: list[str] = field(default_factory=list)
