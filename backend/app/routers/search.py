from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.article import ArticleSummary
from app.schemas.common import PaginationMeta
from app.core.dependencies import get_current_active_user
from app.services import search_service
from pydantic import BaseModel


class SearchResponse(BaseModel):
    data: List[ArticleSummary]
    meta: PaginationMeta
    query: str


router = APIRouter(prefix="/search", tags=["Search"])


@router.get("/", response_model=SearchResponse)
def search(
    q: str = Query(..., min_length=1, description="Search query"),
    category_id: Optional[int] = None,
    tag_id: Optional[int] = None,
    author_id: Optional[int] = None,
    sort_by: str = Query("relevance", pattern="^(relevance|views|oldest)$"),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_active_user),
):
    """Full-text search across articles."""
    articles, total = search_service.search_articles(
        db, q, current_user, category_id, tag_id, author_id, sort_by, page, per_page,
    )
    total_pages = (total + per_page - 1) // per_page
    return SearchResponse(
        data=articles,
        meta=PaginationMeta(total=total, page=page, per_page=per_page, total_pages=total_pages),
        query=q,
    )


@router.get("/suggestions", response_model=List[str])
def suggestions(
    q: str = Query(..., min_length=1),
    limit: int = Query(10, ge=1, le=20),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_active_user),
):
    """Return title suggestions for autocomplete."""
    return search_service.get_search_suggestions(db, q, current_user, limit)
