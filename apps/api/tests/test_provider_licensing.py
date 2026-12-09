from types import SimpleNamespace

from app.services.ingestion import open_meteo


def test_open_meteo_uses_public_endpoint_without_customer_key(monkeypatch):
    monkeypatch.setattr(open_meteo, "get_settings", lambda: SimpleNamespace(OPEN_METEO_API_KEY=""))
    url, params = open_meteo._request_target(open_meteo.FORECAST_URL, {"latitude": 1.0})
    assert url == open_meteo.FORECAST_URL
    assert params == {"latitude": 1.0}


def test_open_meteo_uses_customer_endpoint_and_key_when_configured(monkeypatch):
    monkeypatch.setattr(open_meteo, "get_settings", lambda: SimpleNamespace(OPEN_METEO_API_KEY="customer-key"))
    forecast_url, forecast_params = open_meteo._request_target(open_meteo.FORECAST_URL, {"latitude": 1.0})
    flood_url, flood_params = open_meteo._request_target(open_meteo.FLOOD_URL, {"latitude": 1.0})
    archive_url, archive_params = open_meteo._request_target(open_meteo.ARCHIVE_URL, {"latitude": 1.0})

    assert forecast_url.startswith("https://customer-api.")
    assert flood_url.startswith("https://customer-flood-api.")
    assert archive_url.startswith("https://customer-archive-api.")
    assert all(params["apikey"] == "customer-key" for params in (forecast_params, flood_params, archive_params))
