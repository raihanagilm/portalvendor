"""Konfigurasi terpusat PortalVendor berbasis environment variables."""
from typing import List
from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_WEAK_SECRET_KEYS = {
    "",
    "change-me",
    "portalvendor-dev-secret-change-in-production-2026",
    "secret",
}


class Settings(BaseSettings):
    APP_NAME: str = "PortalVendor"
    APP_ENV: str = "development"
    APP_PORT: int = 9000
    APP_URL: str = "http://127.0.0.1:9000"
    VITE_PORT: int = 5175
    SECRET_KEY: str = "portalvendor-dev-secret-change-in-production-2026"
    CORS_ORIGINS: str = ""

    DB_DRIVER: str = "mysql"
    DB_HOST: str = "127.0.0.1"
    DB_PORT: int = 33070
    DB_USER: str = "root"
    DB_PASSWORD: str = ""
    DB_NAME: str = "portalvendor"
    DATABASE_URL: str = ""

    VENDOR_INITIAL_USERNAME: str = "vendor_admin"
    VENDOR_INITIAL_PASSWORD: str = ""
    VENDOR_INITIAL_NAME: str = "Super Admin Vendor"

    ED25519_KEY_ID: str = "kid-2026-01"
    ED25519_PRIVATE_KEY_PATH: str = "data/keys/ed25519_private.pem"
    ED25519_PUBLIC_KEY_PATH: str = "data/keys/ed25519_public.pem"
    POLICY_TTL_HOURS: int = 24

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @model_validator(mode="after")
    def validate_production_secret(self):
        if str(self.APP_ENV).lower().strip() == "production":
            key = (self.SECRET_KEY or "").strip()
            if key in _WEAK_SECRET_KEYS or len(key) < 32:
                raise ValueError(
                    "SECRET_KEY produksi tidak boleh memakai nilai bawaan dan minimal 32 karakter."
                )
        return self

    @property
    def cors_origins_list(self) -> List[str]:
        origins: List[str] = []
        if self.APP_URL:
            origins.append(self.APP_URL.rstrip("/"))
        if self.CORS_ORIGINS:
            for item in self.CORS_ORIGINS.split(","):
                cleaned = item.strip().rstrip("/")
                if cleaned:
                    origins.append(cleaned)
        if str(self.APP_ENV).lower().strip() != "production":
            origins.extend([
                f"http://127.0.0.1:{self.VITE_PORT}",
                f"http://localhost:{self.VITE_PORT}",
                f"http://127.0.0.1:{self.APP_PORT}",
                f"http://localhost:{self.APP_PORT}",
            ])
        return list(dict.fromkeys(origins))

    @property
    def database_url(self) -> str:
        if self.DATABASE_URL.strip():
            return self.DATABASE_URL.strip()
        if self.DB_DRIVER.strip().lower() == "sqlite":
            return f"sqlite:///./data/{self.DB_NAME}.db"
        return (
            f"mysql+pymysql://{self.DB_USER}:{self.DB_PASSWORD}"
            f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}?charset=utf8mb4"
        )


settings = Settings()
