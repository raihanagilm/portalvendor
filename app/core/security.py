"""Utilitas keamanan autentikasi Super Admin Vendor, IP proxy, dan sync token tenant."""
import hashlib
import hmac
import ipaddress
import secrets
from typing import Any, Dict, Optional, Tuple

import bcrypt
from fastapi import HTTPException, Request, status
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

from app.core.config import settings

SESSION_COOKIE_NAME = "portalvendor_session"
MAX_SESSION_AGE = max(1, settings.SESSION_MAX_AGE_DAYS) * 86400
_TOKEN_TYPE = "vendor_super_admin"

_serializer = URLSafeTimedSerializer(
    settings.SECRET_KEY,
    salt="portalvendor-superadmin-session",
)

_TRUSTED_PROXY_NETWORKS = (
    ipaddress.ip_network("127.0.0.0/8"),
    ipaddress.ip_network("10.0.0.0/8"),
    ipaddress.ip_network("172.16.0.0/12"),
    ipaddress.ip_network("192.168.0.0/16"),
    ipaddress.ip_network("::1/128"),
    ipaddress.ip_network("fc00::/7"),
)


def _is_trusted_proxy_peer(peer_host: Optional[str]) -> bool:
    if not peer_host:
        return False
    if peer_host in ("127.0.0.1", "::1", "localhost", "testclient"):
        return True
    try:
        ip_obj = ipaddress.ip_address(peer_host)
        return any(ip_obj in net for net in _TRUSTED_PROXY_NETWORKS)
    except ValueError:
        return False


def get_trusted_client_ip(request: Request) -> str:
    """Mengambil IP klien secara aman tanpa rentan spoofing header proxy."""
    peer_host = request.client.host if getattr(request, "client", None) else ""
    if not _is_trusted_proxy_peer(peer_host):
        return peer_host or "unknown"

    for header in ("cf-connecting-ip", "x-real-ip"):
        val = (request.headers.get(header) or "").strip()
        if val:
            return val

    xff = (request.headers.get("x-forwarded-for") or "").strip()
    if xff:
        parts = [p.strip() for p in xff.split(",") if p.strip()]
        if parts:
            return parts[-1]
    return peer_host or "unknown"


def is_https_request(request: Request) -> bool:
    proto = (request.headers.get("x-forwarded-proto") or "").split(",")[0].strip().lower()
    if proto == "https":
        return True
    scheme = getattr(getattr(request, "url", None), "scheme", "")
    return str(scheme).lower() == "https"


def get_password_hash(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
    except ValueError:
        return False


def generate_sync_token() -> Tuple[str, str, str]:
    """Menghasilkan (raw_token, sha256_hash, display_prefix) untuk sinkronisasi Data Plane."""
    raw = f"pv_sync_{secrets.token_urlsafe(32)}"
    digest = hash_sync_token(raw)
    return raw, digest, raw[:16]


def hash_sync_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def verify_sync_token(raw_token: str, stored_hash: str) -> bool:
    if not raw_token or not stored_hash:
        return False
    return hmac.compare_digest(hash_sync_token(raw_token), stored_hash)


def create_vendor_session_token(id_pengguna: str, username: str, nama_lengkap: str, role: str) -> str:
    payload = {
        "token_type": _TOKEN_TYPE,
        "id_pengguna": id_pengguna,
        "username": username,
        "nama_lengkap": nama_lengkap,
        "role": role,
    }
    return _serializer.dumps(payload)


def decode_vendor_session_token(token: str) -> Optional[Dict[str, Any]]:
    if not token:
        return None
    try:
        data = _serializer.loads(token, max_age=MAX_SESSION_AGE)
    except (BadSignature, SignatureExpired):
        return None
    if not isinstance(data, dict) or data.get("token_type") != _TOKEN_TYPE:
        return None
    return data


def get_current_vendor_optional(request: Request) -> Optional[Dict[str, Any]]:
    token = request.cookies.get(SESSION_COOKIE_NAME)
    return decode_vendor_session_token(token)


def require_vendor_admin(request: Request) -> Dict[str, Any]:
    """Dependency wajib untuk endpoint kontrol Vendor Super Admin."""
    user = get_current_vendor_optional(request)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sesi Super Admin Vendor tidak aktif. Silakan login terlebih dahulu.",
        )
    return user
