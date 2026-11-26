"""Akses data SQLAlchemy untuk entitas PortalVendor (zero DB queries di Controller)."""
from typing import Dict, List, Optional, Tuple
from sqlalchemy import or_
from sqlalchemy.orm import Session, selectinload

from app.Models.models import (
    DeploymentTenant,
    FiturTenant,
    KebijakanTenant,
    LogAuditKebijakan,
    PenggunaVendor,
    TenantISP,
)


class TenantRepository:
    @staticmethod
    def get_vendor_by_username(db: Session, username: str) -> Optional[PenggunaVendor]:
        return db.query(PenggunaVendor).filter(PenggunaVendor.username == username).first()

    @staticmethod
    def list_tenants(
        db: Session,
        status_filter: Optional[str] = None,
        search: Optional[str] = None,
        limit: int = 50,
        offset: int = 0,
    ) -> Tuple[int, List[TenantISP], Dict[str, int]]:
        base_q = db.query(TenantISP)

        # Hitung agregasi ringkas per status untuk filter UI
        counts = {
            "ALL": base_q.count(),
            "ACTIVE": base_q.filter(TenantISP.status_langganan == "ACTIVE").count(),
            "TRIAL": base_q.filter(TenantISP.status_langganan == "TRIAL").count(),
            "SUSPENDED": base_q.filter(TenantISP.status_langganan == "SUSPENDED").count(),
        }

        filtered = base_q.options(
            selectinload(TenantISP.deployments),
            selectinload(TenantISP.fitur_list),
        )
        if status_filter and status_filter.upper() != "ALL":
            filtered = filtered.filter(TenantISP.status_langganan == status_filter.upper())
        if search and search.strip():
            term = f"%{search.strip()}%"
            filtered = filtered.filter(
                or_(
                    TenantISP.nama_isp.ilike(term),
                    TenantISP.slug_tenant.ilike(term),
                    TenantISP.kode_urutan.ilike(term),
                    TenantISP.url_portalnoc.ilike(term),
                    TenantISP.url_portalpelanggan.ilike(term),
                )
            )

        total = filtered.count()
        items = (
            filtered.order_by(TenantISP.kode_urutan.asc(), TenantISP.created_at.asc())
            .offset(offset)
            .limit(limit)
            .all()
        )
        return total, items, counts

    @staticmethod
    def get_tenant_by_slug(db: Session, slug: str) -> Optional[TenantISP]:
        return (
            db.query(TenantISP)
            .options(
                selectinload(TenantISP.deployments),
                selectinload(TenantISP.fitur_list),
            )
            .filter(TenantISP.slug_tenant == slug)
            .first()
        )

    @staticmethod
    def get_latest_policy(db: Session, id_tenant: str) -> Optional[KebijakanTenant]:
        return (
            db.query(KebijakanTenant)
            .filter(KebijakanTenant.id_tenant == id_tenant)
            .order_by(KebijakanTenant.versi_policy.desc())
            .first()
        )

    @staticmethod
    def list_audit_logs(db: Session, id_tenant: str, limit: int = 30) -> List[LogAuditKebijakan]:
        return (
            db.query(LogAuditKebijakan)
            .filter(LogAuditKebijakan.id_tenant == id_tenant)
            .order_by(LogAuditKebijakan.created_at.desc())
            .limit(limit)
            .all()
        )
