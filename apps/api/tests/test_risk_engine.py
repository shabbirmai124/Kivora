import httpx
import pytest

from app.services.ingestion.open_meteo import fetch_open_meteo_bundle
from app.services.risk_engine.scoring import compute_hazard_scores


def _mock_transport(*, fail_flood: bool = False) -> httpx.MockTransport:
    def handler(request: httpx.Request) -> httpx.Response:
        url = str(request.url)
        if "api.open-meteo.com/v1/forecast" in url:
            return httpx.Response(
                200,
                json={
                    "daily": {
                        "time": ["2026-12-09", "2026-12-10", "2026-12-11"],
                        "temperature_2m_max": [36.5, 37.0, 34.0],
                        "temperature_2m_min": [25.0, 26.0, 24.5],
                        "precipitation_sum": [82.0, 54.0, 18.0],
                        "wind_gusts_10m_max": [68.0, 52.0, 35.0],
                        "et0_fao_evapotranspiration": [4.2, 4.5, 3.8],
                    }
                },
            )
        if "flood-api.open-meteo.com" in url:
            if fail_flood:
                return httpx.Response(503, text="Service Unavailable")
            return httpx.Response(
                200,
                json={
                    "daily": {
                        "time": ["2026-12-09", "2026-12-10", "2026-12-11"],
                        "river_discharge": [180.0, 320.0, 240.0],
                        "river_discharge_mean": [120.0, 120.0, 120.0],
                        "river_discharge_max": [200.0, 350.0, 260.0],
                    }
                },
            )
        if "archive-api.open-meteo.com" in url:
            return httpx.Response(
                200,
                json={
                    "daily": {
                        "time": ["2026-11-10", "2026-11-11", "2026-11-12"],
                        "precipitation_sum": [95.0, 45.0, 20.0],
                        "et0_fao_evapotranspiration": [3.5, 3.8, 3.6],
                    }
                },
            )
        return httpx.Response(404)

    return httpx.MockTransport(handler)


@pytest.mark.asyncio
async def test_risk_engine_provenance_and_vulnerability_sensitivity():
    async with httpx.AsyncClient(transport=_mock_transport(fail_flood=False)) as mock_client:
        bundle = await fetch_open_meteo_bundle(23.8103, 90.4125, client=mock_client)

    assert len(bundle.forecast_series) == 3
    assert bundle.summary_metrics["forecast_7d_precipitation_mm"] == 154.0
    assert bundle.summary_metrics["glofas_discharge_ratio"] == 2.67
    assert all(obs.license for obs in bundle.observations)

    vulnerable = compute_hazard_scores(
        bundle,
        ground_floor_elevation_m=0.0,
        has_basement=True,
        drainage_condition="poor",
        roof_type="metal_uninsulated",
        backup_power=False,
    )
    hardened = compute_hazard_scores(
        bundle,
        ground_floor_elevation_m=1.5,
        has_basement=False,
        drainage_condition="good",
        roof_type="concrete",
        backup_power=True,
    )

    assert vulnerable.flood_score > hardened.flood_score
    assert vulnerable.heat_score > hardened.heat_score
    assert vulnerable.confidence_level == "high"


@pytest.mark.asyncio
async def test_degraded_upstream_marks_unavailable_and_lowers_confidence():
    async with httpx.AsyncClient(transport=_mock_transport(fail_flood=True)) as mock_client:
        bundle = await fetch_open_meteo_bundle(23.8103, 90.4125, client=mock_client)

    unavailable_obs = [o for o in bundle.observations if o.quality_status == "unavailable"]
    assert len(unavailable_obs) == 1
    assert "GloFAS" in unavailable_obs[0].provider_name

    scores = compute_hazard_scores(
        bundle,
        ground_floor_elevation_m=0.2,
        has_basement=False,
        drainage_condition="fair",
        roof_type="concrete",
        backup_power=False,
    )
    assert scores.confidence_level == "medium"
    assert any("GloFAS" in note for note in scores.uncertainty_notes)
