"""Controller HTTP manajemen tenant ISP, deployment notes, dan feature flags."""
from typing import Any, Dict, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_vendor_admin
from app.Services.policy_service import PolicyService
from app.Services.schemas import (
    FeatureMatrixUpdateRequest,
    TenantCreateRequest,
    TenantUpdateRequest,
)
from app.Services.tenant_service import TenantService

router = APIRouter(prefix="/api/tenants", tags=["Vendor Tenants"])


@router.get("")
def list_tenants(
    status_filter: Optional[str] = Query(default="ALL", alias="status"),
    search: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    _user: Dict[str, Any] = Depends(require_vendor_admin),
    db: Session = Depends(get_db),
):
    data = TenantService.list_tenants(
        db, status_filter=status_filter, search=search, limit=limit, offset=offset
    )
    return {"ok": True, **data}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_tenant(
    payload: TenantCreateRequest,
    user: Dict[str, Any] = Depends(require_vendor_admin),
    db: Session = Depends(get_db),
):
    try:
        created = TenantService.create_tenant(db, payload, actor_id=user["id_pengguna"])
        return {"ok": True, "tenant": created}
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc))


@router.get("/{slug}")
def get_tenant(
    slug: str,
    _user: Dict[str, Any] = Depends(require_vendor_admin),
    db: Session = Depends(get_db),
):
    tenant = TenantService.get_tenant(db, slug)
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant ISP tidak ditemukan.")
    return {"ok": True, "tenant": tenant}


@router.patch("/{slug}")
def update_tenant(
    slug: str,
    payload: TenantUpdateRequest,
    user: Dict[str, Any] = Depends(require_vendor_admin),
    db: Session = Depends(get_db),
):
    updated = TenantService.update_tenant(db, slug, payload, actor_id=user["id_pengguna"])
    if not updated:
        raise HTTPException(status_code=404, detail="Tenant ISP tidak ditemukan.")
    return {"ok": True, "tenant": updated}


@router.put("/{slug}/features")
def update_features(
    slug: str,
    payload: FeatureMatrixUpdateRequest,
    user: Dict[str, Any] = Depends(require_vendor_admin),
    db: Session = Depends(get_db),
):
    updated = TenantService.update_features(db, slug, payload, actor_id=user["id_pengguna"])
    if not updated:
        raise HTTPException(status_code=404, detail="Tenant ISP tidak ditemukan.")
    return {"ok": True, **updated}


@router.post("/{slug}/rotate-token")
def rotate_sync_token(
    slug: str,
    user: Dict[str, Any] = Depends(require_vendor_admin),
    db: Session = Depends(get_db),
):
    rotated = TenantService.rotate_sync_token(db, slug, actor_id=user["id_pengguna"])
    if not rotated:
        raise HTTPException(status_code=404, detail="Tenant ISP tidak ditemukan.")
    return {"ok": True, **rotated}


@router.get("/{slug}/policy-preview")
def preview_policy_and_audits(
    slug: str,
    _user: Dict[str, Any] = Depends(require_vendor_admin),
    db: Session = Depends(get_db),
):
    res = PolicyService.get_audits_and_policy(db, slug)
    if not res:
        raise HTTPException(status_code=404, detail="Tenant ISP tidak ditemukan.")
    return {"ok": True, **res}


@router.delete("/{slug}")
def delete_tenant(
    slug: str,
    _user: Dict[str, Any] = Depends(require_vendor_admin),
    db: Session = Depends(get_db),
):
    deleted = TenantService.delete_tenant(db, slug)
    if not deleted:
        raise HTTPException(status_code=404, detail="Tenant ISP tidak ditemukan.")
    return {"ok": True}
