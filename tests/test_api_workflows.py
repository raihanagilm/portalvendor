"""Pengujian integrasi alur REST API PortalVendor pada MySQL Laragon."""
import pymysql
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import settings
from app.core.database import Base, get_db
from app.core.signing import verify_policy_signature
from app.main import create_app
from database.seeders.initial_seeder import seed_initial_tenant, seed_vendor_user

TEST_DB_NAME = "portalvendor_test"


@pytest.fixture()
def api_client(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "ED25519_PRIVATE_KEY_PATH", str(tmp_path / "priv.pem"))
    monkeypatch.setattr(settings, "ED25519_PUBLIC_KEY_PATH", str(tmp_path / "pub.pem"))

    conn = pymysql.connect(
        host=settings.DB_HOST,
        port=settings.DB_PORT,
        user=settings.DB_USER,
        password=settings.DB_PASSWORD,
        charset="utf8mb4",
    )
    try:
        with conn.cursor() as cur:
            cur.execute(
                f"CREATE DATABASE IF NOT EXISTS `{TEST_DB_NAME}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
        conn.commit()
    finally:
        conn.close()

    test_url = (
        f"mysql+pymysql://{settings.DB_USER}:{settings.DB_PASSWORD}"
        f"@{settings.DB_HOST}:{settings.DB_PORT}/{TEST_DB_NAME}?charset=utf8mb4"
    )
    engine = create_engine(test_url, pool_pre_ping=True)
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

    db = TestingSessionLocal()
    try:
        seed_vendor_user(db, initial_password="VendorStrongPass2026!")
        seed_initial_tenant(db)
    finally:
        db.close()

    test_app = create_app(init_db_on_startup=False)

    def _override_get_db():
        session = TestingSessionLocal()
        try:
            yield session
        finally:
            session.close()

    test_app.dependency_overrides[get_db] = _override_get_db
    with TestClient(test_app) as client:
        yield client
    engine.dispose()


def _login_vendor(client: TestClient):
    res = client.post(
        "/api/auth/login",
        json={"username": settings.VENDOR_INITIAL_USERNAME, "password": "VendorStrongPass2026!"},
    )
    assert res.status_code == 200
    assert res.json()["ok"] is True


def test_auth_required_and_login_flow(api_client: TestClient):
    unauth = api_client.get("/api/tenants")
    assert unauth.status_code == 401

    bad = api_client.post(
        "/api/auth/login",
        json={"username": settings.VENDOR_INITIAL_USERNAME, "password": "wrong-password"},
    )
    assert bad.status_code == 401

    _login_vendor(api_client)
    me = api_client.get("/api/auth/me")
    assert me.status_code == 200
    assert me.json()["authenticated"] is True

    tenants_res = api_client.get("/api/tenants")
    assert tenants_res.status_code == 200
    body = tenants_res.json()
    assert body["total"] == 1
    assert body["items"][0]["slug_tenant"] == "isp-teknoindo"
    assert len(body["items"][0]["deployments"]) == 2


def test_tenant_crud_deployments_feature_toggle_and_signed_policy_sync(api_client: TestClient):
    _login_vendor(api_client)

    # Tolak skema URL berbahaya (javascript:)
    bad_url = api_client.post(
        "/api/tenants",
        json={
            "slug_tenant": "isp-xss",
            "kode_urutan": "09. ISP-009",
            "nama_isp": "ISP Bad URL",
            "url_portalnoc": "javascript:alert(1)",
        },
    )
    assert bad_url.status_code == 422

    create_res = api_client.post(
        "/api/tenants",
        json={
            "slug_tenant": "isp-nusantara",
            "kode_urutan": "02. ISP-002",
            "nama_isp": "PT Nusantara Fiber",
            "paket_langganan": "FULL_SUITE",
            "status_langganan": "ACTIVE",
            "url_portalnoc": "https://noc.nusantarafiber.id/",
            "url_portalpelanggan": "https://my.nusantarafiber.id/",
            "deskripsi": "ISP uji integrasi",
            "deployments": [
                {
                    "produk": "portalnoc",
                    "repo_url": "https://github.com/raihanagilm/portalnoc",
                    "branch_name": "isp-nusantara",
                    "vps_host": "103.10.20.30",
                    "ssh_user": "deploy",
                    "ssh_port": 2222,
                    "vps_folder_path": "/opt/nusantara/portalnoc",
                    "catatan_maintenance": "Pakai driver Huawei HG8546M",
                }
            ],
        },
    )
    assert create_res.status_code == 201
    created = create_res.json()["tenant"]
    assert "warna_primer" not in created
    assert "warna_aksen" not in created
    sync_token = created["issued_sync_token"]
    assert sync_token.startswith("pv_sync_")
    assert created["deployments"][0]["ssh_command"] == "ssh deploy@103.10.20.30 -p 2222"

    # Toggle speedtest OFF dan suspend status uji
    feat_res = api_client.put(
        "/api/tenants/isp-nusantara/features",
        json={
            "portalnoc": {"mikrotik_sync": False},
            "portalpelanggan": {"speedtest": False},
        },
    )
    assert feat_res.status_code == 200
    signed = feat_res.json()["signed_policy"]
    assert signed["products"]["portalnoc"]["features"]["mikrotik_sync"] is False
    assert signed["products"]["portalpelanggan"]["features"]["speedtest"] is False

    # Verifikasi sinkronisasi Data Plane memakai Bearer token dan kunci publik Ed25519
    assert api_client.get("/api/v1/tenants/isp-nusantara/policy").status_code == 401
    assert api_client.get(
        "/api/v1/tenants/isp-nusantara/policy",
        headers={"Authorization": "Bearer wrong-token"},
    ).status_code == 403

    sync_res = api_client.get(
        "/api/v1/tenants/isp-nusantara/policy",
        headers={"Authorization": f"Bearer {sync_token}"},
    )
    assert sync_res.status_code == 200
    synced_policy = sync_res.json()
    assert synced_policy["status"] == "active"
    assert "theme" not in synced_policy
    pub_res = api_client.get("/api/v1/public-key")
    assert pub_res.status_code == 200
    pub_pem = pub_res.json()["public_key_pem"]
    assert verify_policy_signature(synced_policy, pub_pem) is True

    # Uji rotasi token sync + clear url_portalpelanggan via PATCH
    rot_res = api_client.post("/api/tenants/isp-nusantara/rotate-token")
    assert rot_res.status_code == 200
    new_token = rot_res.json()["sync_token"]
    assert api_client.get(
        "/api/v1/tenants/isp-nusantara/policy",
        headers={"Authorization": f"Bearer {sync_token}"},
    ).status_code == 403
    assert api_client.get(
        "/api/v1/tenants/isp-nusantara/policy",
        headers={"Authorization": f"Bearer {new_token}"},
    ).status_code == 200

    patch_res = api_client.patch(
        "/api/tenants/isp-nusantara",
        json={"url_portalpelanggan": "", "status_langganan": "SUSPENDED"},
    )
    assert patch_res.status_code == 200
    patched = patch_res.json()["tenant"]
    assert patched["url_portalpelanggan"] is None
    assert patched["status_langganan"] == "SUSPENDED"

    suspended_policy = api_client.get(
        "/api/v1/tenants/isp-nusantara/policy",
        headers={"Authorization": f"Bearer {new_token}"},
    ).json()
    assert suspended_policy["status"] == "suspended"
    assert suspended_policy["products"]["portalnoc"]["enabled"] is False
    assert suspended_policy["products"]["portalpelanggan"]["enabled"] is False

    preview = api_client.get("/api/tenants/isp-nusantara/policy-preview")
    assert preview.status_code == 200
    assert len(preview.json()["audits"]) >= 3

    dup_res = api_client.post(
        "/api/tenants",
        json={
            "slug_tenant": "isp-nusantara",
            "kode_urutan": "02. ISP-002",
            "nama_isp": "Duplikat",
        },
    )
    assert dup_res.status_code == 409

    del_res = api_client.delete("/api/tenants/isp-nusantara")
    assert del_res.status_code == 200
    assert api_client.get("/api/tenants/isp-nusantara").status_code == 404


def test_short_password_dev_sync_and_rate_limiter_reset(tmp_path, monkeypatch):
    monkeypatch.setattr(settings, "ED25519_PRIVATE_KEY_PATH", str(tmp_path / "priv.pem"))
    monkeypatch.setattr(settings, "ED25519_PUBLIC_KEY_PATH", str(tmp_path / "pub.pem"))
    monkeypatch.setattr(settings, "APP_ENV", "development")
    monkeypatch.setattr(settings, "VENDOR_INITIAL_USERNAME", "vendoradmin")
    monkeypatch.setattr(settings, "VENDOR_INITIAL_PASSWORD", "123")
    monkeypatch.setattr(settings, "LOGIN_RATE_LIMIT_MAX_ATTEMPTS", 2)
    monkeypatch.setattr(settings, "LOGIN_RATE_LIMIT_WINDOW_SECONDS", 60)

    test_url = (
        f"mysql+pymysql://{settings.DB_USER}:{settings.DB_PASSWORD}"
        f"@{settings.DB_HOST}:{settings.DB_PORT}/{TEST_DB_NAME}?charset=utf8mb4"
    )
    engine = create_engine(test_url, pool_pre_ping=True)
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    SessionLocalTest = sessionmaker(autocommit=False, autoflush=False, bind=engine)

    db = SessionLocalTest()
    try:
        seed_vendor_user(db, initial_password="oldpassword")
        # Panggil ulang tanpa override agar memakai settings.VENDOR_INITIAL_PASSWORD ("123")
        synced = seed_vendor_user(db)
        assert synced.username == "vendoradmin"
    finally:
        db.close()

    limited_app = create_app(init_db_on_startup=False)

    def _override():
        s = SessionLocalTest()
        try:
            yield s
        finally:
            s.close()

    limited_app.dependency_overrides[get_db] = _override
    with TestClient(limited_app) as client:
        # Percobaan gagal 1 & 2 dihitung, ke-3 harus diblokir HTTP 429
        assert client.post("/api/auth/login", json={"username": "vendoradmin", "password": "bad"}).status_code == 401
        assert client.post("/api/auth/login", json={"username": "vendoradmin", "password": "bad"}).status_code == 401
        blocked = client.post("/api/auth/login", json={"username": "vendoradmin", "password": "123"})
        assert blocked.status_code == 429
        assert "60 detik" in blocked.json()["detail"]

        # Uji reset counter ketika login berhasil pada batas ulang
        monkeypatch.setattr(settings, "LOGIN_RATE_LIMIT_MAX_ATTEMPTS", 5)
        fresh_app = create_app(init_db_on_startup=False)
        fresh_app.dependency_overrides[get_db] = _override
        with TestClient(fresh_app) as ok_client:
            assert ok_client.post("/api/auth/login", json={"username": "vendoradmin", "password": "bad"}).status_code == 401
            ok_res = ok_client.post("/api/auth/login", json={"username": "vendoradmin", "password": "123"})
            assert ok_res.status_code == 200
            assert ok_res.json()["ok"] is True
    engine.dispose()
