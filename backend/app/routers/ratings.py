from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models.user import User
from app.models.rating import Rating
from app.models.article import Article, ArticleStatus
from app.schemas.rating import RatingCreate, RatingOut, ArticleRatingSummary
from app.core.dependencies import get_current_active_user
from app.core.exceptions import NotFoundException, BadRequestException

router = APIRouter(prefix="/ratings", tags=["Ratings"])


@router.get("/articles/{article_id}", response_model=ArticleRatingSummary)
def get_article_rating(article_id: int, db: Session = Depends(get_db)):
    """Get average rating and total count for an article."""
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise NotFoundException("Article not found")
    result = (
        db.query(func.avg(Rating.score).label("avg"), func.count(Rating.id).label("total"))
        .filter(Rating.article_id == article_id)
        .first()
    )
    return ArticleRatingSummary(
        article_id=article_id,
        avg_score=round(float(result.avg), 2) if result.avg else 0.0,
        total_ratings=result.total,
    )


@router.post("/articles/{article_id}", response_model=RatingOut, status_code=201)
def rate_article(
    article_id: int,
    payload: RatingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Rate an article (1-5). Updates existing rating if user already rated."""
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise NotFoundException("Article not found")
    if article.status != ArticleStatus.approved:
        raise BadRequestException("Can only rate approved articles")

    existing = db.query(Rating).filter(
        Rating.user_id == current_user.id,
        Rating.article_id == article_id,
    ).first()

    if existing:
        existing.score = payload.score
        db.commit()
        db.refresh(existing)
        return existing

    rating = Rating(score=payload.score, user_id=current_user.id, article_id=article_id)
    db.add(rating)
    db.commit()
    db.refresh(rating)
    return rating


@router.delete("/articles/{article_id}", status_code=204)
def remove_rating(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Remove your rating from an article."""
    rating = db.query(Rating).filter(
        Rating.user_id == current_user.id,
        Rating.article_id == article_id,
    ).first()
    if not rating:
        raise NotFoundException("Rating not found")
    db.delete(rating)
    db.commit()
