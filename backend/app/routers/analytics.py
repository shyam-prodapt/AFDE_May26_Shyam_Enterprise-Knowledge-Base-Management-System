from typing import List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.analytics import DashboardStats, TopArticle, CategoryStats, UserActivityStats
from app.core.dependencies import require_admin, get_current_active_user
from app.services import analytics_service

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/dashboard", response_model=DashboardStats, dependencies=[Depends(require_admin)])
def dashboard_stats(db: Session = Depends(get_db)):
    """Admin: overall system statistics."""
    return analytics_service.get_dashboard_stats(db)


@router.get("/top-articles", response_model=List[TopArticle])
def top_articles(
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Top articles by view count with ratings."""
    return analytics_service.get_top_articles(db, limit)


@router.get("/categories", response_model=List[CategoryStats])
def category_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Article count per category."""
    return analytics_service.get_category_stats(db)


@router.get("/user-activity", response_model=List[UserActivityStats], dependencies=[Depends(require_admin)])
def user_activity(
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    """Admin: most active users by article and comment count."""
    return analytics_service.get_user_activity(db, limit)
