"""Konfigurasi engine dan session SQLAlchemy untuk PortalVendor."""
from pathlib import Path
from sqlalchemy import create_engine, event
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core.config import settings


def _build_engine():
    url = settings.database_url
    if url.startswith("sqlite"):
        if not url.endswith(":memory:"):
            db_path = url.replace("sqlite:///", "", 1)
            Path(db_path).parent.mkdir(parents=True, exist_ok=True)
        eng = create_engine(
            url,
            connect_args={"check_same_thread": False},
        )

        # Aktifkan foreign key constraint pada SQLite agar identik dengan InnoDB
        @event.listens_for(eng, "connect")
        def _set_sqlite_pragma(dbapi_connection, _connection_record):
            cursor = dbapi_connection.cursor()
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.close()

        return eng

    connect_args = {}
    if settings.DB_HOST not in ["127.0.0.1", "localhost", "::1"]:
        connect_args["ssl_verify_cert"] = False
    return create_engine(
        url,
        connect_args=connect_args,
        pool_pre_ping=True,
        pool_recycle=1800,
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
