def test_register_and_login(client):
    r = client.post("/api/auth/register", json={
        "name": "Ada Lovelace", "email": "ada@example.com", "password": "supersecret1"
    })
    assert r.status_code == 201
    assert r.get_json()["success"] is True

    r = client.post("/api/auth/register", json={
        "name": "Ada Lovelace", "email": "ada@example.com", "password": "supersecret1"
    })
    assert r.status_code == 409

    r = client.post("/api/auth/login", json={"email": "ada@example.com", "password": "wrong"})
    assert r.status_code == 401

    r = client.post("/api/auth/login", json={"email": "ada@example.com", "password": "supersecret1"})
    assert r.status_code == 200
    body = r.get_json()["data"]
    assert "access_token" in body and "refresh_token" in body


def test_me_requires_auth(client):
    r = client.get("/api/auth/me")
    assert r.status_code == 401
