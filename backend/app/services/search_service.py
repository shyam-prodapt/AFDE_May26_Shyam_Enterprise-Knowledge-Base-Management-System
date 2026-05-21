from typing import List, Optional, Tuple

from sqlalchemy.orm import Session
from sqlalchemy import or_, func

from app.models.article import Article, ArticleStatus
from app.models.tag import Tag
from app.models.user import User, RoleEnum


def search_articles(
    db: Session,
    query: str,
    current_user: Optional[User] = None,
    category_id: Optional[int] = None,
    tag_id: Optional[int] = None,
    author_id: Optional[int] = None,
    sort_by: str = "relevance",
    page: int = 1,
    per_page: int = 20,
) -> Tuple[List[Article], int]:
    stmt = db.query(Article)

    # Visibility scoping
    if current_user is None or current_user.role.name == RoleEnum.employee:
        stmt = stmt.filter(Article.status == ArticleStatus.approved)
    elif current_user.role.name == RoleEnum.author:
        stmt = stmt.filter(
            (Article.status == ArticleStatus.approved) |
            (Article.author_id == current_user.id)
        )

    # Full-text / LIKE search on title, description, content
    if query:
        search_term = f"%{query}%"
        stmt = stmt.filter(
            or_(
                Article.title.ilike(search_term),
                Article.description.ilike(search_term),
                Article.content.ilike(search_term),
            )
        )

    if category_id:
        stmt = stmt.filter(Article.category_id == category_id)
    if tag_id:
        stmt = stmt.filter(Article.tags.any(Tag.id == tag_id))
    if author_id:
        stmt = stmt.filter(Article.author_id == author_id)

    if sort_by == "views":
        stmt = stmt.order_by(Article.view_count.desc())
    elif sort_by == "oldest":
        stmt = stmt.order_by(Article.created_at.asc())
    else:
        # Default: newest first (relevance approximation without FTS engine)
        stmt = stmt.order_by(Article.created_at.desc())

    total = stmt.count()
    articles = stmt.offset((page - 1) * per_page).limit(per_page).all()
    return articles, total


def get_search_suggestions(
    db: Session,
    query: str,
    current_user: Optional[User] = None,
    limit: int = 10,
) -> List[str]:
    stmt = db.query(Article.title).filter(Article.title.ilike(f"%{query}%"))

    if current_user is None or current_user.role.name == RoleEnum.employee:
        stmt = stmt.filter(Article.status == ArticleStatus.approved)

    rows = stmt.limit(limit).all()
    return [row[0] for row in rows]
