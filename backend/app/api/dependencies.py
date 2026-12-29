from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User, RevokedToken
from app.core.security import verify_access_token


security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
):
    token = credentials.credentials

    # Verify JWT token
    payload = verify_access_token(token)

    user_id = payload.get("sub")
    token_jti = payload.get("jti")
    token_version = payload.get("token_version")

    # Check whether token is revoked
    revoked_token = (
        db.query(RevokedToken).filter(RevokedToken.token_jti == token_jti).first()
    )

    if revoked_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has been revoked. Please login again.",
        )

    # Find user in database
    user = db.query(User).filter(User.user_id == int(user_id)).first()

    if not user or user.account_status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found"
        )

    # Compare JWT version with database version
    if token_version != user.token_version:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token is no longer valid. Please login again.",
        )

    return user
