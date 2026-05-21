def test_create_article(client, author_token):
    r = client.post(
        "/api/v1/articles/",
        json={"title": "My First Article", "content": "Some content here.", "tag_ids": []},
        headers={"Authorization": f"Bearer {author_token}"},
    )
    assert r.status_code == 201
    data = r.json()
    assert data["title"] == "My First Article"
    assert data["status"] == "draft"
    return data["id"]


def test_employee_cannot_create_article(client):
    client.post("/api/v1/auth/register", json={
        "name": "Emp", "email": "emp@example.com", "password": "password1", "role_id": 4,
    })
    login = client.post("/api/v1/auth/login", json={"email": "emp@example.com", "password": "password1"})
    token = login.json()["access_token"]

    r = client.post(
        "/api/v1/articles/",
        json={"title": "Emp Article", "content": "x", "tag_ids": []},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert r.status_code == 403


def test_submit_and_approve_article(client, author_token, admin_token):
    # Create
    r = client.post(
        "/api/v1/articles/",
        json={"title": "Workflow Test", "content": "Content.", "tag_ids": []},
        headers={"Authorization": f"Bearer {author_token}"},
    )
    article_id = r.json()["id"]

    # Submit
    r = client.post(
        f"/api/v1/articles/{article_id}/submit",
        headers={"Authorization": f"Bearer {author_token}"},
    )
    assert r.status_code == 200
    assert r.json()["status"] == "pending_approval"

    # Approve
    r = client.post(
        f"/api/v1/approvals/{article_id}/review",
        json={"status": "approved", "comments": "Looks good!"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 200
    assert r.json()["status"] == "approved"


def test_search_articles(client, author_token, admin_token):
    # Create and approve an article first
    r = client.post(
        "/api/v1/articles/",
        json={"title": "Searchable Knowledge Guide", "content": "Detailed content.", "tag_ids": []},
        headers={"Authorization": f"Bearer {author_token}"},
    )
    article_id = r.json()["id"]
    client.post(f"/api/v1/articles/{article_id}/submit", headers={"Authorization": f"Bearer {author_token}"})
    client.post(
        f"/api/v1/approvals/{article_id}/review",
        json={"status": "approved"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    r = client.get(
        "/api/v1/search/?q=Searchable",
        headers={"Authorization": f"Bearer {author_token}"},
    )
    assert r.status_code == 200
    assert r.json()["meta"]["total"] >= 1
