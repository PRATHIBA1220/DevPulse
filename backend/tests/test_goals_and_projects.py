def _auth_headers(client, email="goals@example.com"):
    client.post("/api/auth/register", json={"name": "Goal User", "email": email, "password": "supersecret1"})
    r = client.post("/api/auth/login", json={"email": email, "password": "supersecret1"})
    return {"Authorization": f"Bearer {r.get_json()['data']['access_token']}"}


def test_goal_and_task_crud(client):
    headers = _auth_headers(client)

    r = client.post("/api/goals", json={"title": "Master Flask"}, headers=headers)
    assert r.status_code == 201
    goal = r.get_json()["data"]
    assert goal["tasks"] == []

    r = client.post(f"/api/goals/{goal['id']}/tasks", json={"title": "Build the auth module"}, headers=headers)
    assert r.status_code == 201
    task = r.get_json()["data"]["tasks"][0]
    assert task["is_done"] is False

    r = client.put(f"/api/goals/{goal['id']}/tasks/{task['id']}", headers=headers)
    assert r.get_json()["data"]["tasks"][0]["is_done"] is True

    r = client.put(f"/api/goals/{goal['id']}", json={"status": "completed"}, headers=headers)
    assert r.get_json()["data"]["status"] == "completed"

    r = client.delete(f"/api/goals/{goal['id']}", headers=headers)
    assert r.status_code == 200
    assert client.get("/api/goals", headers=headers).get_json()["data"] == []


def test_project_crud(client):
    headers = _auth_headers(client, email="proj@example.com")

    r = client.post("/api/projects", json={"name": "DevPulse API", "github_url": "https://github.com/x/devpulse"}, headers=headers)
    assert r.status_code == 201
    project_id = r.get_json()["data"]["id"]

    r = client.put(f"/api/projects/{project_id}", json={"status": "completed", "completion_pct": 100}, headers=headers)
    assert r.status_code == 200
    assert r.get_json()["data"]["completion_pct"] == 100

    r = client.delete(f"/api/projects/{project_id}", headers=headers)
    assert r.status_code == 200
