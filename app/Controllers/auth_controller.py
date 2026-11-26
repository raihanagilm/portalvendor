"""Controller HTTP untuk autentikasi Super Admin Vendor."""
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    MAX_SESSION_AGE,
    SESSION_COOKIE_NAME,
    get_current_vendor_optional,
    is_https_request,
)
from app.Services.auth_service import AuthService
from app.Services.schemas import LoginRequest

router = APIRouter(prefix="/api/auth", tags=["Vendor Auth"])


@router.post("/login")
def login_vendor(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    result = AuthService.authenticate_vendor(db, payload.username, payload.password)
    if not result:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Username atau kata sandi Super Admin Vendor salah.",
        )

    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=result["token"],
        max_age=MAX_SESSION_AGE,
        httponly=True,
        samesite="lax",
        secure=is_https_request(request),
        path="/",
    )
    return {"ok": True, "user": result["user"]}


@router.post("/logout")
def logout_vendor(response: Response):
    response.delete_cookie(key=SESSION_COOKIE_NAME, path="/")
    return {"ok": True}


@router.get("/me")
def get_me(request: Request):
    user = get_current_vendor_optional(request)
    if not user:
        return {"ok": True, "authenticated": False, "user": None}
    return {
        "ok": True,
        "authenticated": True,
        "user": {
            "id_pengguna": user.get("id_pengguna"),
            "username": user.get("username"),
            "nama_lengkap": user.get("nama_lengkap"),
            "role": user.get("role"),
        },
    }
