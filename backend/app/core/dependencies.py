from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.security import decode_token
from app.core.exceptions import UnauthorizedException, ForbiddenException
from app.models.user import User, RoleEnum

bearer_scheme = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    token = credentials.credentials
    payload = decode_token(token)

    if not payload or payload.get("type") != "access":
        raise UnauthorizedException("Invalid or expired token")

    user_id = payload.get("sub")
    if not user_id:
        raise UnauthorizedException("Invalid token payload")

    user = db.query(User).filter(User.id == int(user_id), User.is_active == True).first()
    if not user:
        raise UnauthorizedException("User not found or inactive")

    return user


def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_active:
        raise ForbiddenException("Account is disabled")
    return current_user


def require_roles(*roles: RoleEnum):
    def role_checker(current_user: User = Depends(get_current_active_user)) -> User:
        if current_user.role.name not in roles:
            raise ForbiddenException(
                f"Required role(s): {', '.join(r.value for r in roles)}"
            )
        return current_user
    return role_checker


def require_admin(current_user: User = Depends(get_current_active_user)) -> User:
    if current_user.role.name != RoleEnum.admin:
        raise ForbiddenException("Admin access required")
    return current_user


def require_author_or_admin(current_user: User = Depends(get_current_active_user)) -> User:
    if current_user.role.name not in (RoleEnum.admin, RoleEnum.author):
        raise ForbiddenException("Author or Admin access required")
    return current_user


def require_reviewer_or_admin(current_user: User = Depends(get_current_active_user)) -> User:
    if current_user.role.name not in (RoleEnum.admin, RoleEnum.reviewer):
        raise ForbiddenException("Reviewer or Admin access required")
    return current_user
