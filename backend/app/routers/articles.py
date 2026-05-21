from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.article import ArticleStatus
from app.schemas.article import (
    ArticleCreate, ArticleUpdate, ArticleOut, ArticleSummary, ArticleVersionOut,
)
from app.schemas.common import MessageResponse, PaginationMeta
from app.core.dependencies import get_current_active_user, require_author_or_admin
from app.services import article_service
from pydantic import BaseModel


class ArticleListResponse(BaseModel):
    data: List[ArticleSummary]
    meta: PaginationMeta


router = APIRouter(prefix="/articles", tags=["Articles"])


@router.get("/", response_model=ArticleListResponse)
def list_articles(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    status: Optional[ArticleStatus] = None,
    category_id: Optional[int] = None,
    author_id: Optional[int] = None,
    tag_id: Optional[int] = None,
    sort_by: str = Query("created_at", pattern="^(created_at|view_count|updated_at)$"),
    sort_order: str = Query("desc", pattern="^(asc|desc)$"),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_active_user),
):
    articles, total = article_service.get_articles(
        db, current_user, page, per_page, status,
        category_id, author_id, tag_id, sort_by, sort_order,
    )
    total_pages = (total + per_page - 1) // per_page
    return ArticleListResponse(
        data=articles,
        meta=PaginationMeta(total=total, page=page, per_page=per_page, total_pages=total_pages),
    )


@router.get("/{article_id}", response_model=ArticleOut)
def get_article(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_active_user),
):
    return article_service.get_article(db, article_id, current_user)


@router.post("/", response_model=ArticleOut, status_code=201)
def create_article(
    payload: ArticleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_author_or_admin),
):
    return article_service.create_article(db, payload, current_user)


@router.put("/{article_id}", response_model=ArticleOut)
def update_article(
    article_id: int,
    payload: ArticleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_author_or_admin),
):
    return article_service.update_article(db, article_id, payload, current_user)


@router.delete("/{article_id}", status_code=204)
def delete_article(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_author_or_admin),
):
    article_service.delete_article(db, article_id, current_user)


@router.post("/{article_id}/submit", response_model=ArticleOut)
def submit_for_approval(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_author_or_admin),
):
    """Submit a draft article for reviewer approval."""
    return article_service.submit_for_approval(db, article_id, current_user)


@router.post("/{article_id}/archive", response_model=ArticleOut)
def archive_article(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_author_or_admin),
):
    """Archive an article to remove it from public view."""
    return article_service.archive_article(db, article_id, current_user)


@router.get("/{article_id}/versions", response_model=List[ArticleVersionOut])
def list_versions(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """List all saved versions of an article."""
    from app.models.article import ArticleVersion
    from app.core.exceptions import NotFoundException
    article = db.query(__import__("app.models.article", fromlist=["Article"]).Article).filter_by(id=article_id).first()
    if not article:
        raise NotFoundException("Article not found")
    return (
        db.query(ArticleVersion)
        .filter(ArticleVersion.article_id == article_id)
        .order_by(ArticleVersion.version_number.desc())
        .all()
    )
