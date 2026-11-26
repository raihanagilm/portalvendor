"""Pengujian model database, ID terstruktur, seeder, dan tanda tangan Ed25519."""
from copy import deepcopy
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import Base
from app.core.signing import (
    ensure_ed25519_keypair,
    sign_policy_payload,
    verify_policy_signature,
)
from app.Models.models import (
    DeploymentTenant,
    FiturTenant,
    PenggunaVendor,
    TenantISP,
    allocate_unique_id,
)
from database.seeders.initial_seeder import (
    CANONICAL_FEATURES,
    seed_initial_tenant,
    seed_vendor_user,
)


def _memory_session():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(bind=engine)
    return sessionmaker(bind=engine)()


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
    db = _memory_session()
    try:
        user = seed_vendor_user(db, initial_password="VendorTestPassword123!")
        assert user.id_pengguna.startswith("vnd")
        assert len(user.id_pengguna) == 15

        tenant = seed_initial_tenant(db)
        assert tenant.id_tenant.startswith("isp")
        assert tenant.slug_tenant == "isp-teknoindo"
        assert tenant.url_portalnoc == "https://portal.teknoindo.net/"
        assert tenant.url_portalpelanggan == "https://portal.teknoindo.net/portal/"

        # Pemanggilan ulang harus idempoten tanpa menduplikasi data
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
