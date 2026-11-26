"""Pengujian model database MySQL, ID terstruktur, seeder, dan tanda tangan Ed25519."""
from copy import deepcopy
import pymysql
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.config import settings
from app.core.database import Base
from app.core.signing import (
    ensure_ed25519_keypair,
    sign_policy_payload,
    verify_policy_signature,
)
from app.Models.models import (
    DeploymentTenant,
    FiturTenant,
    TenantISP,
    allocate_unique_id,
)
from database.seeders.initial_seeder import (
    CANONICAL_FEATURES,
    seed_initial_tenant,
    seed_vendor_user,
)

TEST_DB_NAME = "portalvendor_test"


def _mysql_test_session():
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

    url = (
        f"mysql+pymysql://{settings.DB_USER}:{settings.DB_PASSWORD}"
        f"@{settings.DB_HOST}:{settings.DB_PORT}/{TEST_DB_NAME}?charset=utf8mb4"
    )
    engine = create_engine(url, pool_pre_ping=True)
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    return engine, sessionmaker(bind=engine)()


def test_ed25519_sign_verify_and_tamper_detection(tmp_path):
    priv_path = tmp_path / "ed_priv.pem"
    pub_path = tmp_path / "ed_pub.pem"
    priv_key, pub_pem = ensure_ed25519_keypair(str(priv_path), str(pub_path))

    payload = {
        "tenant_id": "isp-teknoindo",
        "status": "active",
        "products": {
            "portalnoc": {"enabled": True, "features": {"monitoring_ont": True}},
            "portalpelanggan": {"enabled": True, "features": {"speedtest": False}},
        },
        "key_id": "kid-2026-01",
    }
    payload["signature"] = sign_policy_payload(payload, priv_key)

    assert verify_policy_signature(payload, pub_pem) is True

    tampered = deepcopy(payload)
    tampered["products"]["portalpelanggan"]["features"]["speedtest"] = True
    assert verify_policy_signature(tampered, pub_pem) is False


def test_structured_id_allocation_and_initial_seeder():
    engine, db = _mysql_test_session()
    try:
        user = seed_vendor_user(db, initial_password="VendorTestPassword123!")
        assert user.id_pengguna.startswith("vnd")
        assert len(user.id_pengguna) == 15

        tenant = seed_initial_tenant(db)
        assert tenant.id_tenant.startswith("isp")
        assert tenant.slug_tenant == "isp-teknoindo"
        assert tenant.url_portalnoc == "https://portal.teknoindo.net/"
        assert tenant.url_portalpelanggan == "https://portal.teknoindo.net/portal/"

        tenant_again = seed_initial_tenant(db)
        assert tenant_again.id_tenant == tenant.id_tenant

        deployments = db.query(DeploymentTenant).filter(
            DeploymentTenant.id_tenant == tenant.id_tenant
        ).all()
        assert len(deployments) == 2

        features = db.query(FiturTenant).filter(
            FiturTenant.id_tenant == tenant.id_tenant
        ).all()
        expected_total = len(CANONICAL_FEATURES["portalnoc"]) + len(CANONICAL_FEATURES["portalpelanggan"])
        assert len(features) == expected_total

        reserved = {f.id_fitur for f in features}
        extra_id = allocate_unique_id(db, FiturTenant.id_fitur, "ftr", reserved)
        assert extra_id.startswith("ftr")
        assert extra_id not in {f.id_fitur for f in features}
    finally:
        db.close()
        engine.dispose()
