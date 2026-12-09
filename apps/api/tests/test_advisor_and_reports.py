import httpx

from app.services import assessment_service
from tests.conftest import register_org


_RealAsyncClient = httpx.AsyncClient


def _mock_client_factory(*args, **kwargs):
    def handler(request: httpx.Request) -> httpx.Response:
        url = str(request.url)
        if "api.open-meteo.com/v1/forecast" in url:
            return httpx.Response(
                200,
                json={
                    "daily": {
                        "time": ["2026-12-09", "2026-12-10"],
                        "temperature_2m_max": [38.0, 36.0],
                        "temperature_2m_min": [27.0, 26.0],
                        "precipitation_sum": [90.0, 45.0],
                        "wind_gusts_10m_max": [72.0, 48.0],
                        "et0_fao_evapotranspiration": [5.0, 4.8],
                    }
                },
            )
        if "flood-api.open-meteo.com" in url:
            return httpx.Response(
                200,
                json={
                    "daily": {
                        "time": ["2026-12-09", "2026-12-10"],
                        "river_discharge": [250.0, 310.0],
                        "river_discharge_mean": [150.0, 150.0],
                        "river_discharge_max": [280.0, 340.0],
                    }
                },
            )
        if "archive-api.open-meteo.com" in url:
            return httpx.Response(
                200,
                json={
                    "daily": {
                        "time": ["2026-11-10", "2026-11-11"],
                        "precipitation_sum": [12.0, 0.0],
                        "et0_fao_evapotranspiration": [4.5, 4.9],
                    }
                },
            )
        if "overpass-api.de" in url:
            return httpx.Response(
                200,
                json={"elements": [{"tags": {"nodes": "3", "ways": "2"}}]},
            )
        return httpx.Response(404)

    return _RealAsyncClient(transport=httpx.MockTransport(handler))


def test_end_to_end_assessment_advisor_actions_and_reports(client, monkeypatch):
    # Patch httpx.AsyncClient inside ingestion modules so no external network calls occur in CI
    monkeypatch.setattr("app.services.ingestion.open_meteo.httpx.AsyncClient", _mock_client_factory)
    monkeypatch.setattr("app.services.ingestion.osm.httpx.AsyncClient", _mock_client_factory)

    org = register_org(client, email="ops@globalbiz.com", org_name="Global Retail Partners")
    headers = {"Authorization": f"Bearer {org['access_token']}"}

    prop = client.post(
        "/api/v1/properties",
        headers=headers,
        json={
            "name": "Central Cold Storage",
            "building_type": "warehouse",
            "city": "Dhaka",
            "country": "Bangladesh",
            "latitude": 23.8103,
            "longitude": 90.4125,
            "has_basement": True,
            "ground_floor_elevation_m": 0.1,
            "drainage_condition": "poor",
            "roof_type": "metal_uninsulated",
            "backup_power": False,
            "critical_assets": ["electrical_panels", "ground_inventory"],
        },
    ).json()
    prop_id = prop["id"]

    # Run assessment
    assess_resp = client.post(f"/api/v1/properties/{prop_id}/assessments", headers=headers)
    assert assess_resp.status_code == 201, assess_resp.text
    assessment = assess_resp.json()
    assert assessment["overall_score"] > 0
    assert len(assessment["observations"]) >= 8
    assert assessment["nearby_context"]["emergency_facilities_2km"] == 3

    # Map GeoJSON includes the assessed property
    geo_resp = client.get("/api/v1/assessments/map-geojson", headers=headers)
    assert geo_resp.status_code == 200
    features = geo_resp.json()["features"]
    assert len(features) == 1
    assert features[0]["properties"]["property_id"] == prop_id

    # Actions auto-generated and can be marked completed with evidence
    actions_resp = client.get(f"/api/v1/actions?property_id={prop_id}", headers=headers)
    assert actions_resp.status_code == 200
    actions = actions_resp.json()
    assert len(actions) >= 3

    first_action_id = actions[0]["id"]
    patch_action = client.patch(
        f"/api/v1/actions/{first_action_id}",
        headers=headers,
        json={"status": "completed", "evidence_notes": "Cleared street catch basin and photographed grate."},
    )
    assert patch_action.status_code == 200
    assert patch_action.json()["status"] == "completed"
    assert patch_action.json()["completed_at"] is not None

    # Grounded AI Advisor answers with citations & observed metrics
    advisor_resp = client.post(
        f"/api/v1/properties/{prop_id}/advisor/ask",
        headers=headers,
        json={"question": "How can I protect inventory and electrical panels against flooding here?"},
    )
    assert advisor_resp.status_code == 200, advisor_resp.text
    adv = advisor_resp.json()
    assert adv["synthesis_mode"] == "deterministic_grounded_rag"
    assert len(adv["citations"]) >= 2
    assert len(adv["observed_metrics_used"]) >= 1
    assert "does not issue official forecasts" in adv["disclaimer"]

    # PDF & CSV report exports
    pdf_resp = client.get(f"/api/v1/properties/{prop_id}/reports/pdf", headers=headers)
    assert pdf_resp.status_code == 200
    assert pdf_resp.headers["content-type"] == "application/pdf"
    assert pdf_resp.content.startswith(b"%PDF-")

    csv_resp = client.get(f"/api/v1/properties/{prop_id}/reports/csv", headers=headers)
    assert csv_resp.status_code == 200
    assert "Central Cold Storage" in csv_resp.text
    assert "Flood Score" in csv_resp.text
