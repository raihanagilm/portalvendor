"""Layanan penerbitan dan verifikasi Signed Policy Ed25519."""
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import verify_sync_token
from app.core.signing import ensure_ed25519_keypair, sign_policy_payload
from app.Models.models import (
    KebijakanTenant,
    LogAuditKebijakan,
    TenantISP,
    allocate_unique_id,
)
from app.Repositories.tenant_repository import TenantRepository
from database.seeders.initial_seeder import CANONICAL_FEATURES


def build_features_map(tenant: TenantISP) -> Dict[str, Dict[str, bool]]:
    result = {
        "portalnoc": {k: True for k in CANONICAL_FEATURES["portalnoc"]},
        "portalpelanggan": {k: True for k in CANONICAL_FEATURES["portalpelanggan"]},
    }
    for row in tenant.fitur_list:
        if row.produk in result and row.kode_fitur in result[row.produk]:
            result[row.produk][row.kode_fitur] = bool(row.is_enabled)
    return result


class PolicyService:
    @staticmethod
    def issue_signed_policy(
        db: Session,
        tenant: TenantISP,
        actor_id: Optional[str] = None,
        aksi: str = "POLICY_ISSUED",
        ringkasan: str = "Penerbitan signed policy baru.",
    ) -> Dict[str, Any]:
        latest = TenantRepository.get_latest_policy(db, tenant.id_tenant)
        next_version = (latest.versi_policy + 1) if latest else 1

        now_utc = datetime.now(timezone.utc)
        expires_utc = now_utc + timedelta(hours=settings.POLICY_TTL_HOURS)
        features = build_features_map(tenant)
        is_active_tenant = tenant.status_langganan != "SUSPENDED"

        payload: Dict[str, Any] = {
            "tenant_id": tenant.slug_tenant,
            "status": tenant.status_langganan.lower(),
            "products": {
                "portalnoc": {
                    "enabled": is_active_tenant and tenant.paket_langganan in ("FULL_SUITE", "NOC_ONLY"),
                    "features": features["portalnoc"],
                },
                "portalpelanggan": {
                    "enabled": is_active_tenant and tenant.paket_langganan in ("FULL_SUITE", "PORTAL_ONLY"),
                    "features": features["portalpelanggan"],
                },
            },
            "allow_local_logo_override": True,
            "key_id": settings.ED25519_KEY_ID,
            "version": next_version,
            "issued_at": now_utc.replace(microsecond=0).isoformat(),
            "expires_at": expires_utc.replace(microsecond=0).isoformat(),
        }

        private_key, _ = ensure_ed25519_keypair()
        signature = sign_policy_payload(payload, private_key)
        signed_payload = {**payload, "signature": signature}

        record = KebijakanTenant(
            id_kebijakan=allocate_unique_id(db, KebijakanTenant.id_kebijakan, "pol"),
            id_tenant=tenant.id_tenant,
            versi_policy=next_version,
            payload_json=signed_payload,
            signature_ed25519=signature,
            key_id=settings.ED25519_KEY_ID,
            issued_at=now_utc.replace(tzinfo=None),
            expires_at=expires_utc.replace(tzinfo=None),
        )
        audit = LogAuditKebijakan(
            id_audit=allocate_unique_id(db, LogAuditKebijakan.id_audit, "aud"),
            id_tenant=tenant.id_tenant,
            id_pengguna=actor_id,
            aksi=aksi,
            ringkasan_perubahan=ringkasan,
        )
        db.add_all([record, audit])
        db.flush()
        return signed_payload

    @staticmethod
    def get_policy_for_sync(
        db: Session,
        slug_tenant: str,
        bearer_token: Optional[str],
    ) -> Optional[Dict[str, Any]]:
        tenant = TenantRepository.get_tenant_by_slug(db, slug_tenant)
        if not tenant:
            return None
        if not bearer_token or not verify_sync_token(bearer_token, tenant.token_sync_hash):
            raise PermissionError("Token sinkronisasi tenant tidak valid.")

        latest = TenantRepository.get_latest_policy(db, tenant.id_tenant)
        if latest and isinstance(latest.payload_json, dict) and "theme" not in latest.payload_json:
            return latest.payload_json

        try:
            signed = PolicyService.issue_signed_policy(
                db,
                tenant,
                aksi="POLICY_INITIAL_SYNC",
                ringkasan="Penerbitan policy awal saat sinkronisasi perdana.",
            )
            db.commit()
            return signed
        except Exception:
            db.rollback()
            raise

    @staticmethod
    def get_public_key_info() -> Dict[str, str]:
        _, pub_pem = ensure_ed25519_keypair()
        return {
            "key_id": settings.ED25519_KEY_ID,
            "algorithm": "Ed25519",
            "public_key_pem": pub_pem,
        }

    @staticmethod
    def get_audits_and_policy(db: Session, slug: str) -> Optional[Dict[str, Any]]:
        tenant = TenantRepository.get_tenant_by_slug(db, slug)
        if not tenant:
            return None
        latest = TenantRepository.get_latest_policy(db, tenant.id_tenant)
        needs_reissue = (
            not latest
            or not isinstance(latest.payload_json, dict)
            or "theme" in latest.payload_json
        )
        if needs_reissue:
            try:
                signed_payload = PolicyService.issue_signed_policy(
                    db,
                    tenant,
                    aksi="POLICY_PREVIEW_INIT",
                    ringkasan="Inisialisasi signed policy tanpa field tema.",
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
