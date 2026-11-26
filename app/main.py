"""Entry point FastAPI PortalVendor Control Plane."""
from contextlib import asynccontextmanager
import logging
from pathlib import Path
import socket

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.config import settings
from app.core.signing import ensure_ed25519_keypair
from app.middleware.security_middleware import (
    LoginRateLimitMiddleware,
    SecurityHeadersMiddleware,
)
from database.seeders.initial_seeder import run_seeders
from routes.api import register_api_routes

logger = logging.getLogger("portalvendor.main")


def find_available_port(preferred_port: int, host: str = "127.0.0.1", max_offset: int = 20) -> int:
    """Memeriksa ketersediaan port sebelum server dinyalakan untuk mencegah bentrok."""
    for offset in range(max_offset):
        candidate = preferred_port + offset
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.settimeout(0.5)
            if sock.connect_ex((host, candidate)) != 0:
                if offset > 0:
                    logger.warning(
                        "Port %d sedang dipakai; otomatis beralih ke port %d.",
                        preferred_port,
                        candidate,
                    )
                return candidate
    raise RuntimeError(f"Tidak ditemukan port kosong mulai dari {preferred_port}.")


def create_app(init_db_on_startup: bool = True) -> FastAPI:
    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        if init_db_on_startup:
            ensure_ed25519_keypair()
            run_seeders()
        yield

    application = FastAPI(
        title=settings.APP_NAME,
        description="Vendor Control Plane untuk Manajemen Web ISP & Signed Policy",
        version="1.0.0",
        lifespan=lifespan,
    )

    application.add_middleware(SecurityHeadersMiddleware)
    application.add_middleware(
        LoginRateLimitMiddleware,
        max_attempts=settings.LOGIN_RATE_LIMIT_MAX_ATTEMPTS,
        window_seconds=settings.LOGIN_RATE_LIMIT_WINDOW_SECONDS,
    )
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization"],
    )

    @application.exception_handler(StarletteHTTPException)
    async def custom_http_exception_handler(_request: Request, exc: StarletteHTTPException):
        return JSONResponse(
            status_code=exc.status_code,
            content={"ok": False, "status_code": exc.status_code, "detail": exc.detail},
        )

    register_api_routes(application)

    dist_dir = Path("frontend/dist")
    if dist_dir.exists() and (dist_dir / "assets").exists():
        application.mount("/assets", StaticFiles(directory=str(dist_dir / "assets")), name="pv_assets")

    @application.get("/{full_path:path}")
    def serve_frontend_spa(full_path: str = ""):
        if full_path.startswith("api"):
            return JSONResponse(status_code=404, content={"ok": False, "detail": "Endpoint tidak ditemukan."})
        index_file = dist_dir / "index.html"
        if index_file.exists():
            return FileResponse(str(index_file))
        return JSONResponse(
            status_code=200,
            content={
                "ok": True,
                "service": settings.APP_NAME,
                "message": f"Backend API siap. Jalankan frontend dev di port {settings.VITE_PORT} atau build frontend/dist.",
            },
        )

    return application


app = create_app(init_db_on_startup=True)


if __name__ == "__main__":
    import uvicorn

    logging.basicConfig(level=logging.INFO)
    port = find_available_port(settings.APP_PORT)
    is_dev = str(settings.APP_ENV).lower().strip() != "production"
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=is_dev)
