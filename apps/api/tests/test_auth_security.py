from tests.conftest import register_org


def test_register_login_and_security_headers(client):
    reg = register_org(client, email="owner@alpha.com", org_name="Alpha Warehousing")
    assert reg["role"] == "owner"
    assert reg["organization"]["name"] == "Alpha Warehousing"
    token = reg["access_token"]

    # Duplicate registration rejected
    dup = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Duplicate",
            "email": "owner@alpha.com",
            "password": "StrongPass123!",
            "organization_name": "Alpha Two",
        },
    )
    assert dup.status_code == 409

    # Login succeeds & sets security headers
    login_resp = client.post(
        "/api/v1/auth/login",
        json={"email": "owner@alpha.com", "password": "StrongPass123!"},
    )
    assert login_resp.status_code == 200
    assert login_resp.headers["X-Content-Type-Options"] == "nosniff"
    assert login_resp.headers["X-Frame-Options"] == "DENY"
    assert login_resp.headers["Cache-Control"] == "no-store"

    # Bad password rejected
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"email": "owner@alpha.com", "password": "WrongPassword!"},
    )
    assert bad_login.status_code == 401

    # Me endpoint
    me_resp = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me_resp.status_code == 200
    assert me_resp.json()["user"]["email"] == "owner@alpha.com"

    # Audit log recorded both registration and failed login / login
    audit_resp = client.get(
        "/api/v1/audit-logs",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert audit_resp.status_code == 200
    actions = [entry["action"] for entry in audit_resp.json()]
    assert "user.registered" in actions
    assert "user.logged_in" in actions
