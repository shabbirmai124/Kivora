import pytest
from pydantic import ValidationError

from app.core.config import Settings


def _production_settings(**overrides) -> dict:
    values = {
        "KIVORA_ENVIRONMENT": "production",
        "KIVORA_SECRET_KEY": "x" * 48,
        "DATABASE_URL": "postgresql+psycopg://user:password@db:5432/kivora",
        "KIVORA_CORS_ORIGINS": "https://app.example.com",
        "OPEN_METEO_API_KEY": "commercial-customer-key",
    }
    values.update(overrides)
    return values


def test_production_requires_open_meteo_commercial_key():
    with pytest.raises(ValidationError, match="commercial customer API key"):
        Settings(**_production_settings(OPEN_METEO_API_KEY=""))


def test_production_rejects_insecure_cors_origin():
    with pytest.raises(ValidationError, match="HTTPS web origins"):
        Settings(**_production_settings(KIVORA_CORS_ORIGINS="http://app.example.com"))


def test_valid_production_configuration_is_accepted():
    settings = Settings(**_production_settings())
    assert settings.KIVORA_ENVIRONMENT == "production"
    assert settings.KIVORA_ACCESS_TOKEN_EXPIRE_MINUTES == 60
