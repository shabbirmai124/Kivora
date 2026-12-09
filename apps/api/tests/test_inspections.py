from tests.conftest import register_org


def _create_property(client, token: str, name: str) -> dict:
    response = client.post(
        "/api/v1/properties",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "name": name,
            "building_type": "warehouse",
            "city": "Dhaka",
            "country": "Bangladesh",
            "latitude": 23.8103,
            "longitude": 90.4125,
        },
    )
    assert response.status_code == 201, response.text
    return response.json()


def test_inspection_schedule_complete_and_audit(client):
    org = register_org(client)
    headers = {"Authorization": f"Bearer {org['access_token']}"}
    prop = _create_property(client, org["access_token"], "North Warehouse")

    create = client.post(
        "/api/v1/inspections",
        headers=headers,
        json={"property_id": prop["id"], "findings": "Check drainage grates", "next_due_at": "2027-01-15T09:00:00Z"},
    )
    assert create.status_code == 201, create.text
    inspection = create.json()
    assert inspection["status"] == "scheduled"
    assert inspection["property_name"] == "North Warehouse"

    complete = client.patch(
        f"/api/v1/inspections/{inspection['id']}",
        headers=headers,
        json={"status": "completed", "findings": "Grates cleared and checked."},
    )
    assert complete.status_code == 200, complete.text
    assert complete.json()["status"] == "completed"
    assert complete.json()["inspected_at"] is not None
    assert complete.json()["findings"] == "Grates cleared and checked."

    listed = client.get("/api/v1/inspections", headers=headers)
    assert listed.status_code == 200
    assert [row["id"] for row in listed.json()] == [inspection["id"]]

    logs = client.get("/api/v1/audit-logs?limit=30", headers=headers)
    assert "inspection.scheduled" in [row["action"] for row in logs.json()]
    assert "inspection.updated" in [row["action"] for row in logs.json()]


def test_inspection_records_are_scoped_to_organization(client):
    owner = register_org(client, email="inspection-owner@example.com")
    outsider = register_org(client, email="inspection-outsider@example.com", org_name="Other Workspace")
    owner_headers = {"Authorization": f"Bearer {owner['access_token']}"}
    outsider_headers = {"Authorization": f"Bearer {outsider['access_token']}"}
    prop = _create_property(client, owner["access_token"], "Private Facility")
    created = client.post(
        "/api/v1/inspections",
        headers=owner_headers,
        json={"property_id": prop["id"]},
    )
    inspection_id = created.json()["id"]

    assert client.get("/api/v1/inspections", headers=outsider_headers).json() == []
    patch = client.patch(
        f"/api/v1/inspections/{inspection_id}",
        headers=outsider_headers,
        json={"status": "completed"},
    )
    assert patch.status_code == 404


def test_inspection_requires_editor_role(client):
    owner = register_org(client, email="inspection-role-owner@example.com")
    owner_headers = {"Authorization": f"Bearer {owner['access_token']}"}
    invite = client.post(
        "/api/v1/organizations/members",
        headers=owner_headers,
        json={
            "email": "inspection-viewer@example.com",
            "full_name": "Read Only Member",
            "role": "viewer",
            "temporary_password": "Temporary123!",
        },
    )
    assert invite.status_code == 201, invite.text
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "inspection-viewer@example.com", "password": "Temporary123!"},
    )
    assert login.status_code == 200, login.text
    viewer_headers = {"Authorization": f"Bearer {login.json()['access_token']}"}
    prop = _create_property(client, owner["access_token"], "Read Only Site")

    response = client.post(
        "/api/v1/inspections",
        headers=viewer_headers,
        json={"property_id": prop["id"]},
    )
    assert response.status_code == 403
