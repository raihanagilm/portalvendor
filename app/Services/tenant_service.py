"""Layanan domain manajemen tenant ISP, metadata maintenance, dan fitur."""
from typing import Any, Dict, List, Optional
from sqlalchemy.orm import Session

from app.core.security import generate_sync_token
from app.Models.models import FiturTenant, TenantISP, allocate_unique_id
from app.Repositories.tenant_repository import TenantRepository
from app.Services.policy_service import PolicyService
from app.Services.schemas import (
    FeatureMatrixUpdateRequest,
    TenantCreateRequest,
    TenantUpdateRequest,
)
from app.Services.tenant_mapper import serialize_tenant, upsert_deployments
from database.seeders.initial_seeder import CANONICAL_FEATURES


class TenantService:
    @staticmethod
    def list_tenants(
        db: Session,
        status_filter: Optional[str] = None,
        search: Optional[str] = None,
        limit: int = 50,
        offset: int = 0,
    ) -> Dict[str, Any]:
        total, items, counts = TenantRepository.list_tenants(
            db, status_filter=status_filter, search=search, limit=limit, offset=offset
        )
        return {
            "total": total,
            "counts": counts,
            "items": [serialize_tenant(t) for t in items],
        }

    @staticmethod
    def get_tenant(db: Session, slug: str) -> Optional[Dict[str, Any]]:
        tenant = TenantRepository.get_tenant_by_slug(db, slug)
        if not tenant:
            return None
        return serialize_tenant(tenant)

    @staticmethod
    def create_tenant(db: Session, payload: TenantCreateRequest, actor_id: str) -> Dict[str, Any]:
        if TenantRepository.get_tenant_by_slug(db, payload.slug_tenant):
            raise ValueError(f"Slug tenant '{payload.slug_tenant}' sudah terdaftar.")

        raw_token, token_hash, token_prefix = generate_sync_token()
        try:
            tenant = TenantISP(
                id_tenant=allocate_unique_id(db, TenantISP.id_tenant, "isp"),
                slug_tenant=payload.slug_tenant,
                kode_urutan=payload.kode_urutan.strip(),
                nama_isp=payload.nama_isp.strip(),
                paket_langganan=payload.paket_langganan,
                status_langganan=payload.status_langganan,
                url_portalnoc=payload.url_portalnoc,
                url_portalpelanggan=payload.url_portalpelanggan,
                warna_primer=payload.warna_primer,
                warna_aksen=payload.warna_aksen,
                token_sync_hash=token_hash,
                token_sync_prefix=token_prefix,
                deskripsi=payload.deskripsi,
                kontak_pic=payload.kontak_pic,
            )
            db.add(tenant)
            db.flush()

            if payload.deployments:
                upsert_deployments(db, tenant, payload.deployments)

            reserved_ftr: set[str] = set()
            for produk, keys in CANONICAL_FEATURES.items():
                default_enabled = (
                    (produk == "portalnoc" and payload.paket_langganan in ("FULL_SUITE", "NOC_ONLY"))
                    or (produk == "portalpelanggan" and payload.paket_langganan in ("FULL_SUITE", "PORTAL_ONLY"))
                )
                for code in keys:
                    db.add(
                        FiturTenant(
                            id_fitur=allocate_unique_id(db, FiturTenant.id_fitur, "ftr", reserved_ftr),
                            id_tenant=tenant.id_tenant,
                            produk=produk,
                            kode_fitur=code,
                            is_enabled=default_enabled,
                        )
                    )
            db.flush()
            db.refresh(tenant)

            PolicyService.issue_signed_policy(
                db,
                tenant,
                actor_id=actor_id,
                aksi="TENANT_CREATED",
                ringkasan=f"Tenant baru '{tenant.nama_isp}' ({tenant.slug_tenant}) didaftarkan.",
            )
            db.commit()
            fresh = TenantRepository.get_tenant_by_slug(db, tenant.slug_tenant)
            data = serialize_tenant(fresh)
            data["issued_sync_token"] = raw_token
            return data
        except Exception:
            db.rollback()
            raise

    @staticmethod
    def update_tenant(db: Session, slug: str, payload: TenantUpdateRequest, actor_id: str) -> Optional[Dict[str, Any]]:
        tenant = TenantRepository.get_tenant_by_slug(db, slug)
        if not tenant:
            return None

        try:
            simple_fields = (
                "kode_urutan", "nama_isp", "paket_langganan", "status_langganan",
                "url_portalnoc", "url_portalpelanggan", "warna_primer", "warna_aksen",
                "deskripsi", "kontak_pic",
            )
            changed = []
            fields_set = payload.model_fields_set
            for field in simple_fields:
                if field not in fields_set:
                    continue
                val = getattr(payload, field)
                if getattr(tenant, field) != val:
                    setattr(tenant, field, val)
                    changed.append(field)

            if payload.deployments is not None:
                upsert_deployments(db, tenant, payload.deployments)
                changed.append("deployments")

            db.flush()
            db.refresh(tenant)
            summary = f"Pembaruan tenant ({', '.join(changed) if changed else 'metadata'})."
            PolicyService.issue_signed_policy(
                db,
                tenant,
                actor_id=actor_id,
                aksi="TENANT_UPDATED",
                ringkasan=summary,
            )
            db.commit()
            fresh = TenantRepository.get_tenant_by_slug(db, slug)
            return serialize_tenant(fresh)
        except Exception:
            db.rollback()
            raise

    @staticmethod
    def update_features(
        db: Session,
        slug: str,
        payload: FeatureMatrixUpdateRequest,
        actor_id: str,
    ) -> Optional[Dict[str, Any]]:
        tenant = TenantRepository.get_tenant_by_slug(db, slug)
        if not tenant:
            return None

        try:
            changes: List[str] = []
            if payload.status_langganan and payload.status_langganan != tenant.status_langganan:
                changes.append(f"status:{tenant.status_langganan}->{payload.status_langganan}")
                tenant.status_langganan = payload.status_langganan
            if payload.warna_primer and payload.warna_primer != tenant.warna_primer:
                changes.append(f"warna_primer:{payload.warna_primer}")
                tenant.warna_primer = payload.warna_primer
            if payload.warna_aksen and payload.warna_aksen != tenant.warna_aksen:
                changes.append(f"warna_aksen:{payload.warna_aksen}")
                tenant.warna_aksen = payload.warna_aksen

            existing_map = {(f.produk, f.kode_fitur): f for f in tenant.fitur_list}
            reserved_ftr: set[str] = set()
            for produk, updates in (("portalnoc", payload.portalnoc), ("portalpelanggan", payload.portalpelanggan)):
                for code, enabled in updates.items():
                    row = existing_map.get((produk, code))
                    if row:
                        if bool(row.is_enabled) != bool(enabled):
                            row.is_enabled = bool(enabled)
                            changes.append(f"{produk}.{code}={enabled}")
                    else:
                        db.add(
                            FiturTenant(
                                id_fitur=allocate_unique_id(db, FiturTenant.id_fitur, "ftr", reserved_ftr),
                                id_tenant=tenant.id_tenant,
                                produk=produk,
                                kode_fitur=code,
                                is_enabled=bool(enabled),
                            )
                        )
                        changes.append(f"{produk}.{code}={enabled}")

            db.flush()
            db.refresh(tenant)
            ringkasan = "Perubahan fitur/kebijakan: " + (", ".join(changes) if changes else "re-sign policy")
            signed_policy = PolicyService.issue_signed_policy(
                db,
                tenant,
                actor_id=actor_id,
                aksi="FEATURES_UPDATED",
                ringkasan=ringkasan,
            )
            db.commit()
            fresh = TenantRepository.get_tenant_by_slug(db, slug)
            return {
                "tenant": serialize_tenant(fresh),
                "signed_policy": signed_policy,
            }
        except Exception:
            db.rollback()
            raise

    @staticmethod
    def rotate_sync_token(db: Session, slug: str, actor_id: str) -> Optional[Dict[str, str]]:
        tenant = TenantRepository.get_tenant_by_slug(db, slug)
        if not tenant:
            return None
        raw_token, token_hash, token_prefix = generate_sync_token()
        try:
            tenant.token_sync_hash = token_hash
            tenant.token_sync_prefix = token_prefix
            PolicyService.issue_signed_policy(
                db,
                tenant,
                actor_id=actor_id,
                aksi="SYNC_TOKEN_ROTATED",
                ringkasan=f"Rotasi token sinkronisasi Data Plane (prefix baru: {token_prefix}).",
            )
            db.commit()
            return {"sync_token": raw_token, "token_sync_prefix": token_prefix}
        except Exception:
            db.rollback()
            raise

    @staticmethod
    def delete_tenant(db: Session, slug: str) -> bool:
        tenant = TenantRepository.get_tenant_by_slug(db, slug)
        if not tenant:
            return False
        try:
            db.delete(tenant)
            db.commit()
            return True
        except Exception:
            db.rollback()
            raise
