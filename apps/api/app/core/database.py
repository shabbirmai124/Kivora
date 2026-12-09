from collections.abc import Generator
from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import get_settings


class Base(DeclarativeBase):
    """SQLAlchemy declarative base for all Kivora ORM models."""


def _build_engine():
    settings = get_settings()
    connect_args = {}
    if settings.DATABASE_URL.startswith("sqlite"):
        connect_args["check_same_thread"] = False
    return create_engine(
        settings.DATABASE_URL,
        connect_args=connect_args,
        pool_pre_ping=not settings.DATABASE_URL.startswith("sqlite"),
    )


engine = _build_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    """Yield a scoped database session per HTTP request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """Create database tables and initialize PostGIS spatial structures on PostgreSQL."""
    # Import models so metadata discovers every table cleanly
    from app import models  # noqa: F401

    Base.metadata.create_all(bind=engine)

    if engine.dialect.name == "postgresql":
        with engine.begin() as conn:
            conn.execute(text("CREATE EXTENSION IF NOT EXISTS postgis;"))
            conn.execute(
                text(
                    "ALTER TABLE properties "
                    "ADD COLUMN IF NOT EXISTS location geography(POINT, 4326);"
                )
            )
            conn.execute(
                text(
                    "CREATE INDEX IF NOT EXISTS ix_properties_location_gist "
                    "ON properties USING GIST (location);"
                )
            )
            conn.execute(
                text(
                    """
                    CREATE OR REPLACE FUNCTION sync_property_location()
                    RETURNS TRIGGER AS $$
                    BEGIN
                        NEW.location := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
                        RETURN NEW;
                    END;
                    $$ LANGUAGE plpgsql;
                    """
                )
            )
            conn.execute(
                text(
                    """
                    DROP TRIGGER IF EXISTS trg_sync_property_location ON properties;
                    CREATE TRIGGER trg_sync_property_location
                    BEFORE INSERT OR UPDATE OF latitude, longitude ON properties
                    FOR EACH ROW EXECUTE FUNCTION sync_property_location();
                    """
                )
            )
