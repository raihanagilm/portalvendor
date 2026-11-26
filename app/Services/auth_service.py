"""Layanan autentikasi sesi Super Admin Vendor."""
from typing import Dict, Optional
from sqlalchemy.orm import Session

from app.core.security import create_vendor_session_token, verify_password
from app.Repositories.tenant_repository import TenantRepository


class AuthService:
    @staticmethod
    def authenticate_vendor(db: Session, username: str, password: str) -> Optional[Dict[str, str]]:
        user = TenantRepository.get_vendor_by_username(db, username.strip())
        if not user or not user.is_active:
            return None
        if not verify_password(password, user.password_hash):
            return None

        token = create_vendor_session_token(
            id_pengguna=user.id_pengguna,
            username=user.username,
            nama_lengkap=user.nama_lengkap,
            role=user.role,
        )
        return {
            "token": token,
            "user": {
                "id_pengguna": user.id_pengguna,
                "username": user.username,
                "nama_lengkap": user.nama_lengkap,
                "role": user.role,
            },
        }
