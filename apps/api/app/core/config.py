from functools import lru_cache
from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables or .env file."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    PROJECT_NAME: str = "Kivora Climate Intelligence API"
    VERSION: str = "0.1.0"
    API_V1_PREFIX: str = "/api/v1"
    KIVORA_ENVIRONMENT: str = "development"
    KIVORA_SECRET_KEY: str = "kivora-dev-only-secret-key-change-in-production-min-32-chars"
    KIVORA_ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    DATABASE_URL: str = "sqlite:///./kivora_dev.db"
    KIVORA_CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o-mini"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.0-flash"
    OPEN_METEO_API_KEY: str = ""
    KIVORA_NOMINATIM_URL: str = "https://nominatim.openstreetmap.org/search"

    HTTP_TIMEOUT_SECONDS: float = 12.0
    RATE_LIMIT_WINDOW_SECONDS: int = 60
    RATE_LIMIT_MAX_REQUESTS: int = 40

    @field_validator("KIVORA_SECRET_KEY")
    @classmethod
    def validate_secret_key(cls, value: str, info) -> str:
        env = info.data.get("KIVORA_ENVIRONMENT", "development")
        if env == "production" and (
            len(value) < 32 or "change-in-production" in value
        ):
            raise ValueError(
                "Production KIVORA_SECRET_KEY must be at least 32 characters and non-default."
            )
        return value

    @field_validator("KIVORA_ACCESS_TOKEN_EXPIRE_MINUTES")
    @classmethod
    def validate_access_token_lifetime(cls, value: int) -> int:
        if not 5 <= value <= 1440:
            raise ValueError("Access tokens must expire between 5 minutes and 24 hours.")
        return value

    @model_validator(mode="after")
    def validate_production_configuration(self):
        if self.KIVORA_ENVIRONMENT == "production":
            if not self.DATABASE_URL.startswith("postgresql"):
                raise ValueError("Production requires PostgreSQL; SQLite is for local development only.")
            if not self.OPEN_METEO_API_KEY.strip():
                raise ValueError(
                    "Production requires an Open-Meteo commercial customer API key. "
                    "The free endpoint is limited to non-commercial use."
                )
            origins = self.cors_origins_list
            if not origins or any(not origin.startswith("https://") for origin in origins):
                raise ValueError("Production CORS origins must be deployed HTTPS web origins.")
            if "*" in origins:
                raise ValueError("Production CORS origins cannot be wildcarded.")
        return self

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.KIVORA_CORS_ORIGINS.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
