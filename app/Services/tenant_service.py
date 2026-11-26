"""Layanan domain manajemen tenant ISP, metadata maintenance, dan fitur."""
from typing import Any, Dict, List, Optional
from sqlalchemy.orm import Session

from app.core.security import generate_sync_token
from app.Models.models import (
    DeploymentTenant,
    FiturTenant,
    TenantISP,
    allocate_unique_id,
)
from app.Repositories.tenant_repository import TenantRepository
from app.Services.policy_service import PolicyService, _build_features_map
from app.Services.schemas import (
    DeploymentInput,
    FeatureMatrixUpdateRequest,
    TenantCreateRequest,
    TenantUpdateRequest,
)
from database.seeders.initial_seeder import CANONICAL_FEATURES


def serialize_tenant(tenant: TenantISP) -> Dict[str, Any]:
    deployments = []
    for dep in sorted(tenant.deployments, key=lambda d: d.produk):
        ssh_cmd = None
        if dep.vps_host and dep.ssh_user:
            port_part = f" -p {dep.ssh_port}" if dep.ssh_port != 22 else ""
            ssh_cmd = f"ssh {dep.ssh_user}@{dep.vps_host}{port_part}"
        deployments.append({
            "id_deployment": dep.id_deployment,
            "produk": dep.produk,
            "repo_url": dep.repo_url,
            "branch_name": dep.branch_name,
            "vps_host": dep.vps_host,
            "ssh_user": dep.ssh_user,
            "ssh_port": dep.ssh_port,
            "vps_folder_path": dep.vps_folder_path,
            "catatan_maintenance": dep.catatan_maintenance,
            "ssh_command": ssh_cmd,
        })

    return {
        "id_tenant": tenant.id_tenant,
        "slug_tenant": tenant.slug_tenant,
        "kode_urutan": tenant.kode_urutan,
        "nama_isp": tenant.nama_isp,
        "paket_langganan": tenant.paket_langganan,
        "status_langganan": tenant.status_langganan,
        "url_portalnoc": tenant.url_portalnoc,
        "url_portalpelanggan": tenant.url_portalpelanggan,
        "warna_primer": tenant.warna_primer,
        "warna_aksen": tenant.warna_aksen,
        "token_sync_prefix": tenant.token_sync_prefix,
        "deskripsi": tenant.deskripsi,
        "kontak_pic": tenant.kontak_pic,
        "created_at": tenant.created_at.isoformat() if tenant.created_at else None,
        "updated_at": tenant.updated_at.isoformat() if tenant.updated_at else None,
        "deployments": deployments,
        "features": _build_features_map(tenant),
    }


def _upsert_deployments(db: Session, tenant: TenantISP, items: List[DeploymentInput]) -> None:
    by_product = {d.produk: d for d in tenant.deployments}
    reserved: set[str] = set()
    for dep_in in items:
        existing = by_product.get(dep_in.produk)
        if existing:
            existing.repo_url = dep_in.repo_url
            existing.branch_name = dep_in.branch_name
            existing.vps_host = dep_in.vps_host
            existing.ssh_user = dep_in.ssh_user
            existing.ssh_port = dep_in.ssh_port
            existing.vps_folder_path = dep_in.vps_folder_path
            existing.catatan_maintenance = dep_in.catatan_maintenance
        else:
            db.add(
                DeploymentTenant(
                    id_deployment=allocate_unique_id(db, DeploymentTenant.id_deployment, "dep", reserved),
                    id_tenant=tenant.id_tenant,
                    produk=dep_in.produk,
                    repo_url=dep_in.repo_url,
                    branch_name=dep_in.branch_name,
                    vps_host=dep_in.vps_host,
                    ssh_user=dep_in.ssh_user,
                    ssh_port=dep_in.ssh_port,
                    vps_folder_path=dep_in.vps_folder_path,
                    catatan_maintenance=dep_in.catatan_maintenance,
                )
            )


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
                _upsert_deployments(db, tenant, payload.deployments)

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
                _upsert_deployments(db, tenant, payload.deployments)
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
    def get_audits_and_policy(db: Session, slug: str) -> Optional[Dict[str, Any]]:
        tenant = TenantRepository.get_tenant_by_slug(db, slug)
        if not tenant:
            return None
        latest = TenantRepository.get_latest_policy(db, tenant.id_tenant)
        if not latest:
            try:
                signed_payload = PolicyService.issue_signed_policy(
                    db,
                    tenant,
                    aksi="POLICY_PREVIEW_INIT",
                    ringkasan="Inisialisasi signed policy untuk pratinjau.",
                )
                db.commit()
            except Exception:
                db.rollback()
                raise
        else:
            signed_payload = latest.payload_json

        audits = TenantRepository.list_audit_logs(db, tenant.id_tenant)
        return {
            "signed_policy": signed_payload,
            "audits": [
                {
                    "id_audit": a.id_audit,
                    "aksi": a.aksi,
                    "ringkasan_perubahan": a.ringkasan_perubahan,
                    "created_at": a.created_at.isoformat() if a.created_at else None,
                }
                for a in audits
            ],
        }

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
