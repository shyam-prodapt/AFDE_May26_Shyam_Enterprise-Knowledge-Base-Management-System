from sqlalchemy.orm import Session

from app.models.user import User, Role, RoleEnum
from app.schemas.user import UserCreate
from app.schemas.auth import LoginRequest, TokenResponse
from app.core.security import (
    hash_password, verify_password,
    create_access_token, create_refresh_token, decode_token,
)
from app.core.exceptions import UnauthorizedException, ConflictException, NotFoundException


def register_user(db: Session, payload: UserCreate) -> User:
    if db.query(User).filter(User.email == payload.email).first():
        raise ConflictException("Email already registered")

    role = db.query(Role).filter(Role.id == payload.role_id).first()
    if not role:
        raise NotFoundException("Role not found")

    user = User(
        name=payload.name,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        role_id=payload.role_id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def login_user(db: Session, payload: LoginRequest) -> TokenResponse:
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise UnauthorizedException("Invalid email or password")
    if not user.is_active:
        raise UnauthorizedException("Account is disabled")

    return TokenResponse(
        access_token=create_access_token(user.id),
        refresh_token=create_refresh_token(user.id),
    )


def refresh_tokens(db: Session, refresh_token: str) -> TokenResponse:
    payload = decode_token(refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise UnauthorizedException("Invalid or expired refresh token")

    user_id = payload.get("sub")
    user = db.query(User).filter(User.id == int(user_id), User.is_active == True).first()
    if not user:
        raise UnauthorizedException("User not found")

    return TokenResponse(
        access_token=create_access_token(user.id),
        refresh_token=create_refresh_token(user.id),
    )


def seed_roles(db: Session) -> None:
    role_defs = [
        (RoleEnum.admin, "Full system access"),
        (RoleEnum.author, "Create and manage content"),
        (RoleEnum.reviewer, "Review and approve articles"),
        (RoleEnum.employee, "Read-only access to published articles"),
    ]
    for role_name, description in role_defs:
        if not db.query(Role).filter(Role.name == role_name).first():
            db.add(Role(name=role_name, description=description))
    db.commit()
