"""Controller HTTP untuk sinkronisasi Signed Policy ke Data Plane ISP."""
from typing import Optional
from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.Services.policy_service import PolicyService

router = APIRouter(prefix="/api/v1", tags=["Data Plane Policy Sync"])


def _extract_bearer(authorization: Optional[str]) -> Optional[str]:
    if not authorization:
        return None
    parts = authorization.strip().split(" ", 1)
    if len(parts) == 2 and parts[0].lower() == "bearer":
        return parts[1].strip()
    return None


@router.get("/tenants/{tenant_id}/policy")
def sync_tenant_policy(
    tenant_id: str,
    authorization: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    token = _extract_bearer(authorization)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Header Authorization Bearer wajib disertakan.",
        )
    try:
        policy = PolicyService.get_policy_for_sync(db, tenant_id, token)
    except PermissionError as exc:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(exc))

    if policy is None:
        raise HTTPException(status_code=404, detail="Tenant ISP tidak ditemukan.")
    return policy


@router.get("/public-key")
def get_ed25519_public_key():
    return {"ok": True, **PolicyService.get_public_key_info()}
