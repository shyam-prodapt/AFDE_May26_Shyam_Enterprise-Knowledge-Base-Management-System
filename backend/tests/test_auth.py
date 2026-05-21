def test_register_and_login(client):
    r = client.post("/api/v1/auth/register", json={
        "name": "Test User",
        "email": "test@example.com",
        "password": "password123",
        "role_id": 4,
    })
    assert r.status_code == 201
    data = r.json()
    assert data["email"] == "test@example.com"
    assert data["role"]["name"] == "employee"


def test_duplicate_email(client):
    payload = {"name": "A", "email": "dup@example.com", "password": "pass1234", "role_id": 4}
    client.post("/api/v1/auth/register", json=payload)
    r = client.post("/api/v1/auth/register", json=payload)
    assert r.status_code == 409


def test_login_success(client):
    client.post("/api/v1/auth/register", json={
        "name": "Login Test",
        "email": "login@example.com",
        "password": "mypassword",
        "role_id": 4,
    })
    r = client.post("/api/v1/auth/login", json={"email": "login@example.com", "password": "mypassword"})
    assert r.status_code == 200
    assert "access_token" in r.json()
    assert "refresh_token" in r.json()


def test_login_wrong_password(client):
    r = client.post("/api/v1/auth/login", json={"email": "login@example.com", "password": "wrong"})
    assert r.status_code == 401


def test_me_endpoint(client, author_token):
    r = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {author_token}"})
    assert r.status_code == 200
    assert r.json()["role"]["name"] == "author"


def test_refresh_token(client):
    client.post("/api/v1/auth/register", json={
        "name": "Refresh Test",
        "email": "refresh@example.com",
        "password": "refreshpass",
        "role_id": 4,
    })
    login = client.post("/api/v1/auth/login", json={"email": "refresh@example.com", "password": "refreshpass"})
    refresh_token = login.json()["refresh_token"]
    r = client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_token})
    assert r.status_code == 200
    assert "access_token" in r.json()
