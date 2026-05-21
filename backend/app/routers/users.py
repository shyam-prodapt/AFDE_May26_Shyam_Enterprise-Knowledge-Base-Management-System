from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.user import UserOut, UserUpdate, PasswordChange, PasswordReset
from app.schemas.common import MessageResponse
from app.core.dependencies import get_current_active_user, require_admin
from app.core.exceptions import NotFoundException, ConflictException, UnauthorizedException
from app.core.security import verify_password, hash_password

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/", response_model=List[UserOut], dependencies=[Depends(require_admin)])
def list_users(
    page: int = 1,
    per_page: int = 20,
    db: Session = Depends(get_db),
):
    """Admin: list all users."""
    users = db.query(User).offset((page - 1) * per_page).limit(per_page).all()
    return users


@router.get("/{user_id}", response_model=UserOut)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get user profile. Admins can view any user; others only their own."""
    from app.models.user import RoleEnum
    if current_user.role.name != RoleEnum.admin and current_user.id != user_id:
        from app.core.exceptions import ForbiddenException
        raise ForbiddenException()
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise NotFoundException("User not found")
    return user


@router.put("/{user_id}", response_model=UserOut)
def update_user(
    user_id: int,
    payload: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Update your own profile (or admin updates any)."""
    from app.models.user import RoleEnum
    if current_user.role.name != RoleEnum.admin and current_user.id != user_id:
        from app.core.exceptions import ForbiddenException
        raise ForbiddenException()

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise NotFoundException("User not found")

    if payload.email and payload.email != user.email:
        if db.query(User).filter(User.email == payload.email).first():
            raise ConflictException("Email already in use")
        user.email = payload.email
    if payload.name:
        user.name = payload.name

    db.commit()
    db.refresh(user)
    return user


@router.post("/me/change-password", response_model=MessageResponse)
def change_password(
    payload: PasswordChange,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Change your own password."""
    if not verify_password(payload.current_password, current_user.hashed_password):
        raise UnauthorizedException("Current password is incorrect")
    current_user.hashed_password = hash_password(payload.new_password)
    db.commit()
    return MessageResponse(message="Password changed successfully")


@router.post("/reset-password", response_model=MessageResponse, dependencies=[Depends(require_admin)])
def reset_password(payload: PasswordReset, db: Session = Depends(get_db)):
    """Admin: reset any user's password."""
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        raise NotFoundException("User not found")
    user.hashed_password = hash_password(payload.new_password)
    db.commit()
    return MessageResponse(message="Password reset successfully")


@router.patch("/{user_id}/toggle-active", response_model=UserOut, dependencies=[Depends(require_admin)])
def toggle_user_active(user_id: int, db: Session = Depends(get_db)):
    """Admin: enable or disable a user account."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise NotFoundException("User not found")
    user.is_active = not user.is_active
    db.commit()
    db.refresh(user)
    return user
