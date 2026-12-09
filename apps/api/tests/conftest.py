from collections.abc import Generator
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.database import Base, get_db
from app.core.rate_limit import rate_limiter
from app.main import create_app


@pytest.fixture()
def db_session(tmp_path) -> Generator[Session, None, None]:
    db_file = tmp_path / "kivora_test.db"
    engine = create_engine(
        f"sqlite:///{db_file}",
        connect_args={"check_same_thread": False},
    )
    from app import models  # noqa: F401

    Base.metadata.create_all(bind=engine)
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


@pytest.fixture()
def client(db_session: Session) -> Generator[TestClient, None, None]:
    rate_limiter.reset()
    app = create_app()

    def _override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = _override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def register_org(
    client: TestClient,
    *,
    email: str = "founder@kivora-test.org",
    org_name: str = "Dhaka Logistics Co",
    password: str = "StrongPass123!",
) -> dict:
    resp = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Test Founder",
            "email": email,
            "password": password,
            "organization_name": org_name,
            "industry": "logistics",
            "country_code": "BD",
            "currency_code": "USD",
        },
    )
    assert resp.status_code == 201, resp.text
    return resp.json()
