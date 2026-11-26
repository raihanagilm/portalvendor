"""Middleware keamanan HTTP headers dan rate limiter login."""
import time
from collections import defaultdict
from fastapi import Request, Response, status
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.security import get_trusted_client_ip


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Menambahkan HTTP security headers standar pada setiap response."""

    async def dispatch(self, request: Request, call_next):
        response: Response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "SAMEORIGIN"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response


class LoginRateLimitMiddleware(BaseHTTPMiddleware):
    """Sliding window rate limiter untuk mencegah brute-force pada endpoint login."""

    def __init__(self, app, max_attempts: int = 10, window_seconds: int = 60):
        super().__init__(app)
        self.max_attempts = max_attempts
        self.window_seconds = window_seconds
        self.attempts = defaultdict(list)
        self.last_cleanup = time.time()

    def _cleanup_old_entries(self, now: float):
        if now - self.last_cleanup > 300:
            threshold = now - self.window_seconds
            expired = []
            for ip, timestamps in self.attempts.items():
                self.attempts[ip] = [t for t in timestamps if t > threshold]
                if not self.attempts[ip]:
                    expired.append(ip)
            for ip in expired:
                del self.attempts[ip]
            self.last_cleanup = now

    async def dispatch(self, request: Request, call_next):
        path = request.url.path.rstrip("/")
        is_login = request.method == "POST" and path.endswith("/api/auth/login")
        if not is_login or self.max_attempts <= 0 or self.window_seconds <= 0:
            return await call_next(request)

        client_ip = get_trusted_client_ip(request)
        now = time.time()
        self._cleanup_old_entries(now)

        threshold = now - self.window_seconds
        recent = [t for t in self.attempts[client_ip] if t > threshold]
        self.attempts[client_ip] = recent

        if len(recent) >= self.max_attempts:
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={
                    "ok": False,
                    "detail": (
                        f"Terlalu banyak percobaan login gagal. "
                        f"Tunggu {self.window_seconds} detik sebelum mencoba lagi."
                    ),
                },
                headers={"Retry-After": str(self.window_seconds)},
            )

        response = await call_next(request)
        if response.status_code < 400:
            self.attempts.pop(client_ip, None)
        else:
            self.attempts[client_ip].append(time.time())
        return response
