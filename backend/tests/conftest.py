import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database import Base, get_db
from app.services.auth_service import seed_roles

SQLALCHEMY_TEST_URL = "sqlite:///./test.db"

engine = create_engine(SQLALCHEMY_TEST_URL, connect_args={"check_same_thread": False})
TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSession()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="session", autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    db = TestingSession()
    seed_roles(db)
    db.close()
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client():
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def admin_token(client):
    client.post("/api/v1/auth/register", json={
        "name": "Admin User",
        "email": "admin@test.com",
        "password": "admin1234",
        "role_id": 1,
    })
    r = client.post("/api/v1/auth/login", json={"email": "admin@test.com", "password": "admin1234"})
    return r.json()["access_token"]


@pytest.fixture
def author_token(client):
    client.post("/api/v1/auth/register", json={
        "name": "Author User",
        "email": "author@test.com",
        "password": "author1234",
        "role_id": 2,
    })
    r = client.post("/api/v1/auth/login", json={"email": "author@test.com", "password": "author1234"})
    return r.json()["access_token"]
