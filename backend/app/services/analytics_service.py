from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.article import Article, ArticleStatus
from app.models.user import User
from app.models.comment import Comment
from app.models.category import Category
from app.models.tag import Tag
from app.models.rating import Rating
from app.schemas.analytics import DashboardStats, TopArticle, CategoryStats, UserActivityStats


def get_dashboard_stats(db: Session) -> DashboardStats:
    total_articles = db.query(func.count(Article.id)).scalar()
    approved = db.query(func.count(Article.id)).filter(Article.status == ArticleStatus.approved).scalar()
    pending = db.query(func.count(Article.id)).filter(Article.status == ArticleStatus.pending_approval).scalar()
    draft = db.query(func.count(Article.id)).filter(Article.status == ArticleStatus.draft).scalar()
    archived = db.query(func.count(Article.id)).filter(Article.status == ArticleStatus.archived).scalar()

    total_users = db.query(func.count(User.id)).scalar()
    active_users = db.query(func.count(User.id)).filter(User.is_active == True).scalar()
    total_categories = db.query(func.count(Category.id)).scalar()
    total_tags = db.query(func.count(Tag.id)).scalar()
    total_comments = db.query(func.count(Comment.id)).scalar()

    return DashboardStats(
        total_articles=total_articles,
        approved_articles=approved,
        pending_approvals=pending,
        draft_articles=draft,
        archived_articles=archived,
        total_users=total_users,
        active_users=active_users,
        total_categories=total_categories,
        total_tags=total_tags,
        total_comments=total_comments,
    )


def get_top_articles(db: Session, limit: int = 10) -> list[TopArticle]:
    rows = (
        db.query(
            Article.id,
            Article.title,
            Article.view_count,
            func.avg(Rating.score).label("avg_rating"),
            func.count(Comment.id).label("comment_count"),
        )
        .outerjoin(Rating, Rating.article_id == Article.id)
        .outerjoin(Comment, Comment.article_id == Article.id)
        .filter(Article.status == ArticleStatus.approved)
        .group_by(Article.id, Article.title, Article.view_count)
        .order_by(Article.view_count.desc())
        .limit(limit)
        .all()
    )
    return [
        TopArticle(
            id=r.id,
            title=r.title,
            view_count=r.view_count,
            avg_rating=round(float(r.avg_rating), 2) if r.avg_rating else None,
            comment_count=r.comment_count,
        )
        for r in rows
    ]


def get_category_stats(db: Session) -> list[CategoryStats]:
    rows = (
        db.query(
            Category.id.label("category_id"),
            Category.name.label("category_name"),
            func.count(Article.id).label("article_count"),
        )
        .outerjoin(Article, Article.category_id == Category.id)
        .group_by(Category.id, Category.name)
        .order_by(func.count(Article.id).desc())
        .all()
    )
    return [
        CategoryStats(
            category_id=r.category_id,
            category_name=r.category_name,
            article_count=r.article_count,
        )
        for r in rows
    ]


def get_user_activity(db: Session, limit: int = 10) -> list[UserActivityStats]:
    rows = (
        db.query(
            User.id.label("user_id"),
            User.name,
            func.count(Article.id.distinct()).label("article_count"),
            func.count(Comment.id.distinct()).label("comment_count"),
        )
        .outerjoin(Article, Article.author_id == User.id)
        .outerjoin(Comment, Comment.user_id == User.id)
        .group_by(User.id, User.name)
        .order_by(func.count(Article.id.distinct()).desc())
        .limit(limit)
        .all()
    )
    return [
        UserActivityStats(
            user_id=r.user_id,
            name=r.name,
            article_count=r.article_count,
            comment_count=r.comment_count,
        )
        for r in rows
    ]
