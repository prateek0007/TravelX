import os
import secrets

from fastapi import Header, HTTPException, status


def require_admin(x_admin_key: str | None = Header(default=None)) -> None:
    """Allow the request only if the X-Admin-Key header matches ADMIN_API_KEY."""
    expected = os.getenv("ADMIN_API_KEY")

    if not expected:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Admin access is not configured. Set ADMIN_API_KEY in backend/.env"
        )

    if not x_admin_key or not secrets.compare_digest(x_admin_key, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin key"
        )
