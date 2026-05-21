from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.bookmark import Bookmark
from app.models.article import Article, ArticleStatus
from app.schemas.article import ArticleSummary
from app.schemas.common import MessageResponse
from app.core.dependencies import get_current_active_user
from app.core.exceptions import NotFoundException, ConflictException, BadRequestException

router = APIRouter(prefix="/bookmarks", tags=["Bookmarks"])


@router.get("/", response_model=List[ArticleSummary])
def list_bookmarks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """List all articles bookmarked by the current user."""
    bookmarks = (
        db.query(Bookmark)
        .filter(Bookmark.user_id == current_user.id)
        .order_by(Bookmark.created_at.desc())
        .all()
    )
    return [b.article for b in bookmarks]


@router.post("/{article_id}", response_model=MessageResponse, status_code=201)
def add_bookmark(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Bookmark an article."""
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise NotFoundException("Article not found")
    if article.status != ArticleStatus.approved:
        raise BadRequestException("Can only bookmark approved articles")

    existing = db.query(Bookmark).filter(
        Bookmark.user_id == current_user.id,
        Bookmark.article_id == article_id,
    ).first()
    if existing:
        raise ConflictException("Article already bookmarked")

    db.add(Bookmark(user_id=current_user.id, article_id=article_id))
    db.commit()
    return MessageResponse(message="Article bookmarked")


@router.delete("/{article_id}", status_code=204)
def remove_bookmark(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Remove a bookmark."""
    bookmark = db.query(Bookmark).filter(
        Bookmark.user_id == current_user.id,
        Bookmark.article_id == article_id,
    ).first()
    if not bookmark:
        raise NotFoundException("Bookmark not found")
    db.delete(bookmark)
    db.commit()
