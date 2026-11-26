"""Gerbang registrasi seluruh rute API PortalVendor."""
from fastapi import FastAPI

from app.Controllers.auth_controller import router as auth_router
from app.Controllers.policy_controller import router as policy_router
from app.Controllers.tenant_controller import router as tenant_router


def register_api_routes(app: FastAPI) -> None:
    @app.get("/api/health", tags=["Health"])
    def health_check():
        return {"ok": True, "service": "portalvendor-control-plane"}

    app.include_router(auth_router)
    app.include_router(tenant_router)
    app.include_router(policy_router)
