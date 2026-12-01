from datetime import date


def _auth_headers(client, email="settings@example.com"):
    client.post("/api/auth/register", json={"name": "Set Tings", "email": email, "password": "supersecret1"})
    r = client.post("/api/auth/login", json={"email": email, "password": "supersecret1"})
    return {"Authorization": f"Bearer {r.get_json()['data']['access_token']}"}


def test_update_profile(client):
    headers = _auth_headers(client)
    r = client.put("/api/auth/me", json={"name": "New Name"}, headers=headers)
    assert r.status_code == 200
    assert r.get_json()["data"]["name"] == "New Name"


def test_email_conflict_on_profile_update(client):
    client.post("/api/auth/register", json={"name": "Alice A", "email": "taken@example.com", "password": "supersecret1"})
    headers = _auth_headers(client, email="me@example.com")
    r = client.put("/api/auth/me", json={"email": "taken@example.com"}, headers=headers)
    assert r.status_code == 409


def test_change_password(client):
    headers = _auth_headers(client, email="pw@example.com")

    r = client.put("/api/auth/me/password", json={"current_password": "wrong", "new_password": "brandnewpass1"}, headers=headers)
    assert r.status_code == 401

    r = client.put("/api/auth/me/password", json={"current_password": "supersecret1", "new_password": "brandnewpass1"}, headers=headers)
    assert r.status_code == 200

    r = client.post("/api/auth/login", json={"email": "pw@example.com", "password": "brandnewpass1"})
    assert r.status_code == 200


def test_detailed_analytics(client):
    headers = _auth_headers(client, email="detailed@example.com")
    client.post("/api/skills", json={"name": "Flask", "level": "advanced", "progress": 90}, headers=headers)
    client.post("/api/goals", json={"title": "Ship DevPulse", "status": "completed"}, headers=headers)
    client.post("/api/projects", json={"name": "DevPulse", "status": "completed"}, headers=headers)
    client.post("/api/daily-logs", json={"log_date": date.today().isoformat(), "study_hours": 2, "problems_solved": 4}, headers=headers)

    r = client.get("/api/analytics/detailed", headers=headers)
    assert r.status_code == 200
    data = r.get_json()["data"]
    assert len(data["trend_30d"]) == 30
    assert data["totals"]["total_goals"] == 1
    assert data["totals"]["total_projects"] == 1
    assert data["skill_progress"][0]["name"] == "Flask"
    completed_goals = [g["value"] for g in data["goal_status"] if g["name"] == "Completed"][0]
    assert completed_goals == 1
