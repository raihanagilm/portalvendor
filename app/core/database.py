"""Konfigurasi engine dan session SQLAlchemy untuk MySQL PortalVendor (Laragon)."""
import re
import pymysql
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core.config import settings

_SAFE_DB_NAME_RE = re.compile(r"^[a-zA-Z0-9_]{2,64}$")


def ensure_mysql_database_exists() -> None:
    """Membuat database MySQL secara otomatis jika belum ada di server Laragon."""
    db_name = settings.DB_NAME.strip()
    if not _SAFE_DB_NAME_RE.match(db_name):
        raise ValueError(f"Nama database tidak valid: {db_name}")

    conn = pymysql.connect(
        host=settings.DB_HOST,
        port=settings.DB_PORT,
        user=settings.DB_USER,
        password=settings.DB_PASSWORD,
        charset="utf8mb4",
    )
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                f"CREATE DATABASE IF NOT EXISTS `{db_name}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
        conn.commit()
    finally:
        conn.close()


def _build_engine():
    connect_args = {}
    if settings.DB_HOST not in ["127.0.0.1", "localhost", "::1"]:
        connect_args["ssl_verify_cert"] = False
    return create_engine(
        settings.database_url,
        connect_args=connect_args,
        pool_pre_ping=True,
        pool_recycle=1800,
        pool_size=10,
        max_overflow=20,
    )


engine = _build_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """Dependency generator sesi database dengan penutupan deterministik."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
