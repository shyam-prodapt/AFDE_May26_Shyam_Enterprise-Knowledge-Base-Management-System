def test_list_categories(client):
    r = client.get("/api/v1/categories/")
    assert r.status_code == 200
    # Pre-seeded from init.sql / startup if using the real DB
    # With test SQLite DB they start empty — that's fine
    assert isinstance(r.json(), list)


def test_create_category_admin_only(client, admin_token, author_token):
    # Author cannot create
    r = client.post(
        "/api/v1/categories/",
        json={"name": "TestCat", "description": "Test"},
        headers={"Authorization": f"Bearer {author_token}"},
    )
    assert r.status_code == 403

    # Admin can create
    r = client.post(
        "/api/v1/categories/",
        json={"name": "TestCat", "description": "Test"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 201
    assert r.json()["name"] == "TestCat"


def test_duplicate_category(client, admin_token):
    client.post(
        "/api/v1/categories/",
        json={"name": "DupCat"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    r = client.post(
        "/api/v1/categories/",
        json={"name": "DupCat"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert r.status_code == 409


def test_hierarchical_category(client, admin_token):
    parent = client.post(
        "/api/v1/categories/",
        json={"name": "ParentCat"},
        headers={"Authorization": f"Bearer {admin_token}"},
    ).json()

    child = client.post(
        "/api/v1/categories/",
        json={"name": "ChildCat", "parent_id": parent["id"]},
        headers={"Authorization": f"Bearer {admin_token}"},
    ).json()

    assert child["parent_id"] == parent["id"]

    tree = client.get("/api/v1/categories/tree").json()
    parent_node = next((c for c in tree if c["id"] == parent["id"]), None)
    assert parent_node is not None
    assert any(c["id"] == child["id"] for c in parent_node["children"])
