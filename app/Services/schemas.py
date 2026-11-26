"""Skema validasi Pydantic untuk API PortalVendor."""
import re
from typing import Dict, Optional
from urllib.parse import urlparse

from pydantic import BaseModel, Field, field_validator

from database.seeders.initial_seeder import CANONICAL_FEATURES

_SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9-]{2,62}$")
_HEX_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")


def _clean_http_url(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    cleaned = value.strip()
    if not cleaned:
        return None
    parsed = urlparse(cleaned)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise ValueError("URL harus diawali http:// atau https:// dan memiliki host yang valid.")
    return cleaned


class LoginRequest(BaseModel):
    username: str = Field(..., min_length=2, max_length=80)
    password: str = Field(..., min_length=4, max_length=128)


class DeploymentInput(BaseModel):
    produk: str = Field(..., pattern="^(portalnoc|portalpelanggan)$")
    repo_url: Optional[str] = Field(default=None, max_length=255)
    branch_name: str = Field(default="main", min_length=1, max_length=80)
    vps_host: Optional[str] = Field(default=None, max_length=120)
    ssh_user: Optional[str] = Field(default=None, max_length=64)
    ssh_port: int = Field(default=22, ge=1, le=65535)
    vps_folder_path: Optional[str] = Field(default=None, max_length=255)
    catatan_maintenance: Optional[str] = Field(default=None, max_length=2000)

    @field_validator("repo_url")
    @classmethod
    def validate_repo_url(cls, v: Optional[str]) -> Optional[str]:
        return _clean_http_url(v)

    @field_validator("vps_host", "ssh_user", "vps_folder_path", "branch_name")
    @classmethod
    def sanitize_single_line(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        if any(ch in cleaned for ch in ("\n", "\r", ";", "|", "&")):
            raise ValueError("Input metadata server mengandung karakter yang tidak diizinkan.")
        return cleaned or None


class TenantCreateRequest(BaseModel):
    slug_tenant: str = Field(..., min_length=3, max_length=64)
    kode_urutan: str = Field(..., min_length=2, max_length=32)
    nama_isp: str = Field(..., min_length=2, max_length=150)
    paket_langganan: str = Field(default="FULL_SUITE", pattern="^(FULL_SUITE|NOC_ONLY|PORTAL_ONLY)$")
    status_langganan: str = Field(default="ACTIVE", pattern="^(ACTIVE|TRIAL|SUSPENDED)$")
    url_portalnoc: Optional[str] = Field(default=None, max_length=255)
    url_portalpelanggan: Optional[str] = Field(default=None, max_length=255)
    warna_primer: str = Field(default="#026AA7")
    warna_aksen: str = Field(default="#0EA5E9")
    deskripsi: Optional[str] = Field(default=None, max_length=1000)
    kontak_pic: Optional[str] = Field(default=None, max_length=120)
    deployments: list[DeploymentInput] = Field(default_factory=list)

    @field_validator("slug_tenant")
    @classmethod
    def validate_slug(cls, v: str) -> str:
        val = v.strip().lower()
        if not _SLUG_RE.match(val):
            raise ValueError("Slug tenant harus huruf kecil, angka, atau tanda hubung (3-64 karakter).")
        return val

    @field_validator("url_portalnoc", "url_portalpelanggan")
    @classmethod
    def validate_urls(cls, v: Optional[str]) -> Optional[str]:
        return _clean_http_url(v)

    @field_validator("warna_primer", "warna_aksen")
    @classmethod
    def validate_hex(cls, v: str) -> str:
        val = v.strip()
        if not _HEX_RE.match(val):
            raise ValueError("Warna harus berformat hex #RRGGBB.")
        return val.upper()


class TenantUpdateRequest(BaseModel):
    kode_urutan: Optional[str] = Field(default=None, min_length=2, max_length=32)
    nama_isp: Optional[str] = Field(default=None, min_length=2, max_length=150)
    paket_langganan: Optional[str] = Field(default=None, pattern="^(FULL_SUITE|NOC_ONLY|PORTAL_ONLY)$")
    status_langganan: Optional[str] = Field(default=None, pattern="^(ACTIVE|TRIAL|SUSPENDED)$")
    url_portalnoc: Optional[str] = Field(default=None, max_length=255)
    url_portalpelanggan: Optional[str] = Field(default=None, max_length=255)
    warna_primer: Optional[str] = None
    warna_aksen: Optional[str] = None
    deskripsi: Optional[str] = Field(default=None, max_length=1000)
    kontak_pic: Optional[str] = Field(default=None, max_length=120)
    deployments: Optional[list[DeploymentInput]] = None

    @field_validator("url_portalnoc", "url_portalpelanggan")
    @classmethod
    def validate_urls(cls, v: Optional[str]) -> Optional[str]:
        return _clean_http_url(v)

    @field_validator("warna_primer", "warna_aksen")
    @classmethod
    def validate_hex(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        val = v.strip()
        if not _HEX_RE.match(val):
            raise ValueError("Warna harus berformat hex #RRGGBB.")
        return val.upper()


class FeatureMatrixUpdateRequest(BaseModel):
    portalnoc: Dict[str, bool] = Field(default_factory=dict)
    portalpelanggan: Dict[str, bool] = Field(default_factory=dict)
    status_langganan: Optional[str] = Field(default=None, pattern="^(ACTIVE|TRIAL|SUSPENDED)$")
    warna_primer: Optional[str] = None
    warna_aksen: Optional[str] = None

    @field_validator("portalnoc")
    @classmethod
    def validate_noc_keys(cls, v: Dict[str, bool]) -> Dict[str, bool]:
        allowed = set(CANONICAL_FEATURES["portalnoc"])
        unknown = set(v.keys()) - allowed
        if unknown:
            raise ValueError(f"Feature key portalnoc tidak dikenal: {', '.join(sorted(unknown))}")
        return v

    @field_validator("portalpelanggan")
    @classmethod
    def validate_pelanggan_keys(cls, v: Dict[str, bool]) -> Dict[str, bool]:
        allowed = set(CANONICAL_FEATURES["portalpelanggan"])
        unknown = set(v.keys()) - allowed
        if unknown:
            raise ValueError(f"Feature key portalpelanggan tidak dikenal: {', '.join(sorted(unknown))}")
        return v

    @field_validator("warna_primer", "warna_aksen")
    @classmethod
    def validate_hex(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        val = v.strip()
        if not _HEX_RE.match(val):
            raise ValueError("Warna harus berformat hex #RRGGBB.")
        return val.upper()
