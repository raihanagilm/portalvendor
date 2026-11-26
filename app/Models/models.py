"""Model SQLAlchemy PortalVendor dalam standar Bahasa Indonesia, 3NF, dan PK terstruktur."""
from datetime import datetime, timezone
import secrets
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def generate_structured_id(prefix: str) -> str:
    """Membuat ID terstruktur <prefix><YYYYMMDD><4_random_digits>."""
    date_part = datetime.now(timezone.utc).strftime("%Y%m%d")
    rand_part = f"{secrets.randbelow(10000):04d}"
    return f"{prefix}{date_part}{rand_part}"


def allocate_unique_id(
    db,
    pk_column,
    prefix: str,
    reserved: set[str] | None = None,
    max_attempts: int = 32,
) -> str:
    """Menjamin ID terstruktur unik terhadap set lokal maupun baris di database."""
    seen = reserved if reserved is not None else set()
    for _ in range(max_attempts):
        candidate = generate_structured_id(prefix)
        if candidate in seen:
            continue
        exists = db.query(pk_column).filter(pk_column == candidate).first()
        if not exists:
            seen.add(candidate)
            return candidate
    raise RuntimeError(f"Gagal menghasilkan ID unik untuk prefix '{prefix}'.")


class PenggunaVendor(Base):
    __tablename__ = "pengguna_vendor"

    id_pengguna = Column(String(24), primary_key=True)
    username = Column(String(80), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    nama_lengkap = Column(String(120), nullable=False)
    role = Column(String(40), nullable=False, default="super_admin")
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, nullable=False, default=utc_now)
    updated_at = Column(DateTime, nullable=False, default=utc_now, onupdate=utc_now)

    audit_logs = relationship("LogAuditKebijakan", back_populates="pengguna")


class TenantISP(Base):
    __tablename__ = "tenant_isp"

    id_tenant = Column(String(24), primary_key=True)
    slug_tenant = Column(String(64), unique=True, nullable=False, index=True)
    kode_urutan = Column(String(32), nullable=False)
    nama_isp = Column(String(150), nullable=False)
    paket_langganan = Column(String(40), nullable=False, default="FULL_SUITE")
    status_langganan = Column(String(24), nullable=False, default="ACTIVE", index=True)
    url_portalnoc = Column(String(255), nullable=True)
    url_portalpelanggan = Column(String(255), nullable=True)
    warna_primer = Column(String(16), nullable=False, default="#026AA7")
    warna_aksen = Column(String(16), nullable=False, default="#0EA5E9")
    token_sync_hash = Column(String(128), nullable=False)
    token_sync_prefix = Column(String(24), nullable=False)
    deskripsi = Column(Text, nullable=True)
    kontak_pic = Column(String(120), nullable=True)
    masa_aktif_hingga = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, default=utc_now)
    updated_at = Column(DateTime, nullable=False, default=utc_now, onupdate=utc_now)

    deployments = relationship(
        "DeploymentTenant",
        back_populates="tenant",
        cascade="all, delete-orphan",
    )
    fitur_list = relationship(
        "FiturTenant",
        back_populates="tenant",
        cascade="all, delete-orphan",
    )
    kebijakan_list = relationship(
        "KebijakanTenant",
        back_populates="tenant",
        cascade="all, delete-orphan",
    )
    audit_logs = relationship(
        "LogAuditKebijakan",
        back_populates="tenant",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        Index("idx_tenant_status_kode", "status_langganan", "kode_urutan"),
    )


class DeploymentTenant(Base):
    """Metadata deployment per produk (tanpa menyimpan password/private key SSH)."""

    __tablename__ = "deployment_tenant"

    id_deployment = Column(String(24), primary_key=True)
    id_tenant = Column(
        String(24),
        ForeignKey("tenant_isp.id_tenant", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    produk = Column(String(32), nullable=False)
    repo_url = Column(String(255), nullable=True)
    branch_name = Column(String(80), nullable=False, default="main")
    vps_host = Column(String(120), nullable=True)
    ssh_user = Column(String(64), nullable=True)
    ssh_port = Column(Integer, nullable=False, default=22)
    vps_folder_path = Column(String(255), nullable=True)
    catatan_maintenance = Column(Text, nullable=True)
    updated_at = Column(DateTime, nullable=False, default=utc_now, onupdate=utc_now)

    tenant = relationship("TenantISP", back_populates="deployments")

    __table_args__ = (
        UniqueConstraint("id_tenant", "produk", name="uq_deployment_tenant_produk"),
    )


class FiturTenant(Base):
    __tablename__ = "fitur_tenant"

    id_fitur = Column(String(24), primary_key=True)
    id_tenant = Column(
        String(24),
        ForeignKey("tenant_isp.id_tenant", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    produk = Column(String(32), nullable=False)
    kode_fitur = Column(String(64), nullable=False)
    is_enabled = Column(Boolean, nullable=False, default=True)
    updated_at = Column(DateTime, nullable=False, default=utc_now, onupdate=utc_now)

    tenant = relationship("TenantISP", back_populates="fitur_list")

    __table_args__ = (
        UniqueConstraint("id_tenant", "produk", "kode_fitur", name="uq_fitur_tenant_kode"),
        Index("idx_fitur_tenant_produk", "id_tenant", "produk"),
    )


class KebijakanTenant(Base):
    __tablename__ = "kebijakan_tenant"

    id_kebijakan = Column(String(24), primary_key=True)
    id_tenant = Column(
        String(24),
        ForeignKey("tenant_isp.id_tenant", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    versi_policy = Column(Integer, nullable=False, default=1)
    payload_json = Column(JSON, nullable=False)
    signature_ed25519 = Column(Text, nullable=False)
    key_id = Column(String(40), nullable=False)
    issued_at = Column(DateTime, nullable=False, default=utc_now)
    expires_at = Column(DateTime, nullable=False)

    tenant = relationship("TenantISP", back_populates="kebijakan_list")

    __table_args__ = (
        Index("idx_kebijakan_tenant_versi", "id_tenant", "versi_policy"),
    )


class LogAuditKebijakan(Base):
    __tablename__ = "log_audit_kebijakan"

    id_audit = Column(String(24), primary_key=True)
    id_tenant = Column(
        String(24),
        ForeignKey("tenant_isp.id_tenant", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    id_pengguna = Column(
        String(24),
        ForeignKey("pengguna_vendor.id_pengguna", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    aksi = Column(String(64), nullable=False, index=True)
    ringkasan_perubahan = Column(Text, nullable=False)
    created_at = Column(DateTime, nullable=False, default=utc_now, index=True)

    tenant = relationship("TenantISP", back_populates="audit_logs")
    pengguna = relationship("PenggunaVendor", back_populates="audit_logs")
