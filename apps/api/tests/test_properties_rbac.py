from tests.conftest import register_org


def test_tenant_isolation_and_rbac(client):
    org_a = register_org(client, email="owner@orga.com", org_name="Org A")
    org_b = register_org(client, email="owner@orgb.com", org_name="Org B")

    headers_a = {"Authorization": f"Bearer {org_a['access_token']}"}
    headers_b = {"Authorization": f"Bearer {org_b['access_token']}"}

    # Org A creates a property
    create_resp = client.post(
        "/api/v1/properties",
        headers=headers_a,
        json={
            "name": "Riverfront Depot",
            "building_type": "warehouse",
            "city": "Chattogram",
            "country": "Bangladesh",
            "latitude": 22.3569,
            "longitude": 91.7832,
            "has_basement": True,
            "ground_floor_elevation_m": 0.1,
            "drainage_condition": "poor",
            "critical_assets": ["ground_inventory", "electrical_panels"],
        },
    )
    assert create_resp.status_code == 201
    prop_id = create_resp.json()["id"]

    # Org B cannot access or mutate Org A's property (IDOR guard)
    assert client.get(f"/api/v1/properties/{prop_id}", headers=headers_b).status_code == 404
    assert (
        client.patch(
            f"/api/v1/properties/{prop_id}",
            headers=headers_b,
            json={"name": "Hijacked"},
        ).status_code
        == 404
    )
    assert client.delete(f"/api/v1/properties/{prop_id}", headers=headers_b).status_code == 404

    # Org A invites a viewer
    invite_resp = client.post(
        "/api/v1/organizations/members",
        headers=headers_a,
        json={
            "email": "viewer@orga.com",
            "full_name": "Viewer User",
            "role": "viewer",
            "temporary_password": "ViewerPassword123!",
        },
    )
    assert invite_resp.status_code == 201

    viewer_login = client.post(
        "/api/v1/auth/login",
        json={"email": "viewer@orga.com", "password": "ViewerPassword123!"},
    )
    assert viewer_login.status_code == 200
    viewer_headers = {"Authorization": f"Bearer {viewer_login.json()['access_token']}"}

    # Viewer can read properties, but cannot create properties or view audit logs
    assert client.get("/api/v1/properties", headers=viewer_headers).status_code == 200
    assert (
        client.post(
            "/api/v1/properties",
            headers=viewer_headers,
            json={"name": "Unauthorized", "latitude": 10.0, "longitude": 10.0},
        ).status_code
        == 403
    )
    assert client.get("/api/v1/audit-logs", headers=viewer_headers).status_code == 403

    # Cannot demote sole owner
    org_detail = client.get("/api/v1/organizations/current", headers=headers_a).json()
    owner_member = next(m for m in org_detail["members"] if m["role"] == "owner")
    demote_resp = client.patch(
        f"/api/v1/organizations/members/{owner_member['membership_id']}",
        headers=headers_a,
        json={"role": "admin"},
    )
    assert demote_resp.status_code == 400
