"""Database seeder idempoten untuk Super Admin Vendor dan tenant awal PT Tekno Indo Jaya."""
import logging
import secrets
from sqlalchemy import inspect, text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import Base, SessionLocal, engine, ensure_mysql_database_exists
from app.core.security import generate_sync_token, get_password_hash, verify_password
from app.Models.models import (
    DeploymentTenant,
    FiturTenant,
    PenggunaVendor,
    TenantISP,
    allocate_unique_id,
)

logger = logging.getLogger("portalvendor.seeder")

CANONICAL_FEATURES = {
    "portalnoc": [
        "monitoring_ont",
        "mikrotik_sync",
        "billing_overview",
        "quota_fup",
        "tickets",
        "multi_office",
        "customer_logs",
        "push_notifications",
    ],
    "portalpelanggan": [
        "dashboard_ont",
        "billing_va",
        "quota_fup",
        "wifi_management",
        "connected_devices",
        "speedtest",
        "tickets",
        "gps_lock",
    ],
}


def seed_vendor_user(db: Session, initial_password: str | None = None) -> PenggunaVendor:
    existing = db.query(PenggunaVendor).filter(
        PenggunaVendor.username == settings.VENDOR_INITIAL_USERNAME
    ).first()
    pwd_override = (initial_password or settings.VENDOR_INITIAL_PASSWORD or "").strip()
    if existing:
        # Di mode development, sinkronkan perubahan VENDOR_INITIAL_PASSWORD dari .env agar login lokal tetap selaras
        is_prod = str(settings.APP_ENV).lower().strip() == "production"
        if not is_prod and pwd_override and not verify_password(pwd_override, existing.password_hash):
            existing.password_hash = get_password_hash(pwd_override)
            existing.nama_lengkap = settings.VENDOR_INITIAL_NAME
            existing.is_active = True
            db.commit()
            db.refresh(existing)
        return existing

    pwd = pwd_override
    if not pwd:
        if str(settings.APP_ENV).lower().strip() == "production":
            raise RuntimeError(
                "VENDOR_INITIAL_PASSWORD wajib disetel pada environment produksi sebelum seeding."
            )
        pwd = secrets.token_urlsafe(12)
        logger.warning(
            "VENDOR_INITIAL_PASSWORD kosong; akun dev '%s' dibuat dengan sandi sementara: %s",
            settings.VENDOR_INITIAL_USERNAME,
            pwd,
        )

    user = PenggunaVendor(
        id_pengguna=allocate_unique_id(db, PenggunaVendor.id_pengguna, "vnd"),
        username=settings.VENDOR_INITIAL_USERNAME,
        password_hash=get_password_hash(pwd),
        nama_lengkap=settings.VENDOR_INITIAL_NAME,
        role="super_admin",
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def seed_initial_tenant(db: Session) -> TenantISP:
    existing = db.query(TenantISP).filter(TenantISP.slug_tenant == "isp-teknoindo").first()
    if existing:
        return existing

    raw_token, token_hash, token_prefix = generate_sync_token()
    tenant = TenantISP(
        id_tenant=allocate_unique_id(db, TenantISP.id_tenant, "isp"),
        slug_tenant="isp-teknoindo",
        kode_urutan="01. ISP-001",
        nama_isp="PT Tekno Indo Jaya",
        paket_langganan="FULL_SUITE",
        status_langganan="ACTIVE",
        url_portalnoc="https://portal.teknoindo.net/",
        url_portalpelanggan="https://portal.teknoindo.net/portal/",
        token_sync_hash=token_hash,
        token_sync_prefix=token_prefix,
        deskripsi="Tenant produksi referensi dengan PortalNOC (TeknoGuard) dan PortalPelanggan (MyTekno).",
        kontak_pic="Tim NOC Tekno Indo",
    )
    db.add(tenant)
    db.flush()

    reserved_dep: set[str] = set()
    deployments = [
        DeploymentTenant(
            id_deployment=allocate_unique_id(db, DeploymentTenant.id_deployment, "dep", reserved_dep),
            id_tenant=tenant.id_tenant,
            produk="portalnoc",
            repo_url="https://github.com/raihanagilm/portalnoc",
            branch_name="main",
            vps_host="portal.teknoindo.net",
            ssh_user="root",
            ssh_port=22,
            vps_folder_path="/var/www/portalnoc",
            catatan_maintenance="Instance produksi berjalan statik (jangan disentuh saat dev Tahap 1).",
        ),
        DeploymentTenant(
            id_deployment=allocate_unique_id(db, DeploymentTenant.id_deployment, "dep", reserved_dep),
            id_tenant=tenant.id_tenant,
            produk="portalpelanggan",
            repo_url="https://github.com/raihanagilm/portalpelanggan",
            branch_name="main",
            vps_host="portal.teknoindo.net",
            ssh_user="root",
            ssh_port=22,
            vps_folder_path="/var/www/portalpelanggan",
            catatan_maintenance="Dilayani di sub-path /portal/ melalui reverse proxy Nginx.",
        ),
    ]
    db.add_all(deployments)

    reserved_ftr: set[str] = set()
    for produk, keys in CANONICAL_FEATURES.items():
        for code in keys:
            db.add(
                FiturTenant(
                    id_fitur=allocate_unique_id(db, FiturTenant.id_fitur, "ftr", reserved_ftr),
                    id_tenant=tenant.id_tenant,
                    produk=produk,
                    kode_fitur=code,
                    is_enabled=True,
                )
            )

    db.commit()
    db.refresh(tenant)
    logger.info("Seeder tenant awal selesai. Prefix token sync: %s (simpan token baru via rotasi jika diperlukan)", token_prefix)
    _ = raw_token
    return tenant


def _drop_legacy_theme_columns() -> None:
    """Menghapus kolom warna lama bila DB MySQL sudah terlanjur dibuat sebelum Contract v1.3."""
    inspector = inspect(engine)
    if not inspector.has_table("tenant_isp"):
        return
    cols = {c["name"] for c in inspector.get_columns("tenant_isp")}
    drop_statements = {
        "warna_primer": "ALTER TABLE tenant_isp DROP COLUMN warna_primer",
        "warna_aksen": "ALTER TABLE tenant_isp DROP COLUMN warna_aksen",
    }
    with engine.begin() as conn:
        for col_name, ddl in drop_statements.items():
            if col_name in cols:
                conn.execute(text(ddl))


def run_seeders(db: Session | None = None) -> None:
    if db is None:
        ensure_mysql_database_exists()
    Base.metadata.create_all(bind=engine)
    _drop_legacy_theme_columns()
    own_session = db is None
    session = db or SessionLocal()
    try:
        seed_vendor_user(session)
        seed_initial_tenant(session)
    finally:
        if own_session:
            session.close()


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    run_seeders()
