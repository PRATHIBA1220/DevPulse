from datetime import date, timedelta


def _auth_headers(client, email="dev@example.com"):
    client.post("/api/auth/register", json={"name": "Dev User", "email": email, "password": "supersecret1"})
    r = client.post("/api/auth/login", json={"email": email, "password": "supersecret1"})
    token = r.get_json()["data"]["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_skill_crud(client):
    headers = _auth_headers(client)

    r = client.post("/api/skills", json={"name": "Flask", "level": "intermediate", "progress": 40}, headers=headers)
    assert r.status_code == 201
    skill_id = r.get_json()["data"]["id"]

    r = client.get("/api/skills", headers=headers)
    assert r.status_code == 200
    assert len(r.get_json()["data"]) == 1

    r = client.put(f"/api/skills/{skill_id}", json={"progress": 75}, headers=headers)
    assert r.status_code == 200
    assert r.get_json()["data"]["progress"] == 75

    r = client.delete(f"/api/skills/{skill_id}", headers=headers)
    assert r.status_code == 200

    r = client.get("/api/skills", headers=headers)
    assert len(r.get_json()["data"]) == 0


def test_daily_log_upsert_and_analytics(client):
    headers = _auth_headers(client, email="ada@example.com")

    today = date.today()
    yesterday = today - timedelta(days=1)

    client.post("/api/daily-logs", json={"log_date": today.isoformat(), "study_hours": 2, "problems_solved": 3}, headers=headers)
    client.post("/api/daily-logs", json={"log_date": yesterday.isoformat(), "study_hours": 1.5, "problems_solved": 2}, headers=headers)

    # upsert: logging today again updates, doesn't duplicate
    r = client.post("/api/daily-logs", json={"log_date": today.isoformat(), "study_hours": 3, "problems_solved": 5}, headers=headers)
    assert r.status_code == 200

    r = client.get("/api/daily-logs", headers=headers)
    assert len(r.get_json()["data"]) == 2

    r = client.get("/api/analytics/overview", headers=headers)
    assert r.status_code == 200
    data = r.get_json()["data"]
    assert data["weekly_study_hours"]["value"] == 4.5  # 3 (today) + 1.5 (yesterday)
    assert data["problems_solved"]["value"] == 7  # 5 (today, updated) + 2 (yesterday)
    assert data["current_streak_days"] == 2
    assert len(data["study_hours_chart"]) == 7
