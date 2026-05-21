from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.article import Article, ArticleStatus, ArticleVersion
from app.models.tag import Tag
from app.models.user import User, RoleEnum
from app.models.approval import ApprovalWorkflow, ApprovalStatus
from app.schemas.article import ArticleCreate, ArticleUpdate
from app.core.exceptions import NotFoundException, ForbiddenException, BadRequestException


def _get_article_or_404(db: Session, article_id: int) -> Article:
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise NotFoundException(f"Article {article_id} not found")
    return article


def _resolve_tags(db: Session, tag_ids: List[int]) -> List[Tag]:
    tags = db.query(Tag).filter(Tag.id.in_(tag_ids)).all()
    if len(tags) != len(tag_ids):
        raise NotFoundException("One or more tags not found")
    return tags


def _snapshot_version(db: Session, article: Article, changed_by: int) -> None:
    last_version = (
        db.query(ArticleVersion)
        .filter(ArticleVersion.article_id == article.id)
        .order_by(ArticleVersion.version_number.desc())
        .first()
    )
    version_number = (last_version.version_number + 1) if last_version else 1
    db.add(ArticleVersion(
        article_id=article.id,
        version_number=version_number,
        title=article.title,
        content=article.content,
        description=article.description,
        changed_by=changed_by,
    ))


def create_article(db: Session, payload: ArticleCreate, author: User) -> Article:
    tags = _resolve_tags(db, payload.tag_ids)
    article = Article(
        title=payload.title,
        description=payload.description,
        content=payload.content,
        category_id=payload.category_id,
        author_id=author.id,
        status=ArticleStatus.draft,
        tags=tags,
    )
    db.add(article)
    db.commit()
    db.refresh(article)
    return article


def update_article(db: Session, article_id: int, payload: ArticleUpdate, current_user: User) -> Article:
    article = _get_article_or_404(db, article_id)

    if article.author_id != current_user.id and current_user.role.name != RoleEnum.admin:
        raise ForbiddenException("You can only edit your own articles")

    if article.status == ArticleStatus.archived:
        raise BadRequestException("Cannot edit an archived article")

    # Save version before modifying
    _snapshot_version(db, article, current_user.id)

    if payload.title is not None:
        article.title = payload.title
    if payload.description is not None:
        article.description = payload.description
    if payload.content is not None:
        article.content = payload.content
    if payload.category_id is not None:
        article.category_id = payload.category_id
    if payload.tag_ids is not None:
        article.tags = _resolve_tags(db, payload.tag_ids)

    # Editing an approved/rejected article resets it to draft
    if article.status in (ArticleStatus.approved, ArticleStatus.rejected):
        article.status = ArticleStatus.draft

    db.commit()
    db.refresh(article)
    return article


def delete_article(db: Session, article_id: int, current_user: User) -> None:
    article = _get_article_or_404(db, article_id)
    if article.author_id != current_user.id and current_user.role.name != RoleEnum.admin:
        raise ForbiddenException("You can only delete your own articles")
    db.delete(article)
    db.commit()


def submit_for_approval(db: Session, article_id: int, current_user: User) -> Article:
    article = _get_article_or_404(db, article_id)
    if article.author_id != current_user.id and current_user.role.name != RoleEnum.admin:
        raise ForbiddenException("Not your article")
    if article.status != ArticleStatus.draft:
        raise BadRequestException(f"Only draft articles can be submitted. Current status: {article.status}")

    article.status = ArticleStatus.pending_approval
    db.add(ApprovalWorkflow(article_id=article.id, status=ApprovalStatus.pending))
    db.commit()
    db.refresh(article)
    return article


def get_article(db: Session, article_id: int, current_user: Optional[User] = None) -> Article:
    article = _get_article_or_404(db, article_id)

    # Non-authenticated users and employees can only see approved articles
    if current_user is None or current_user.role.name == RoleEnum.employee:
        if article.status != ArticleStatus.approved:
            raise NotFoundException(f"Article {article_id} not found")

    # Authors can only see their own non-approved articles
    elif current_user.role.name == RoleEnum.author:
        if article.status != ArticleStatus.approved and article.author_id != current_user.id:
            raise ForbiddenException("Access denied")

    # Increment view count for approved articles
    if article.status == ArticleStatus.approved:
        article.view_count += 1
        db.commit()
        db.refresh(article)

    return article


def get_articles(
    db: Session,
    current_user: Optional[User],
    page: int = 1,
    per_page: int = 20,
    status: Optional[ArticleStatus] = None,
    category_id: Optional[int] = None,
    author_id: Optional[int] = None,
    tag_id: Optional[int] = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
) -> tuple[List[Article], int]:
    query = db.query(Article)

    # Scope filtering by role
    if current_user is None or current_user.role.name == RoleEnum.employee:
        query = query.filter(Article.status == ArticleStatus.approved)
    elif current_user.role.name == RoleEnum.author:
        query = query.filter(
            (Article.status == ArticleStatus.approved) |
            (Article.author_id == current_user.id)
        )
    # Reviewers and admins see all

    if status and current_user and current_user.role.name in (RoleEnum.admin, RoleEnum.reviewer):
        query = query.filter(Article.status == status)
    elif status == ArticleStatus.approved:
        query = query.filter(Article.status == ArticleStatus.approved)

    if category_id:
        query = query.filter(Article.category_id == category_id)
    if author_id:
        query = query.filter(Article.author_id == author_id)
    if tag_id:
        query = query.filter(Article.tags.any(Tag.id == tag_id))

    sort_col = getattr(Article, sort_by, Article.created_at)
    if sort_order == "desc":
        query = query.order_by(sort_col.desc())
    else:
        query = query.order_by(sort_col.asc())

    total = query.count()
    articles = query.offset((page - 1) * per_page).limit(per_page).all()
    return articles, total


def archive_article(db: Session, article_id: int, current_user: User) -> Article:
    article = _get_article_or_404(db, article_id)
    if article.author_id != current_user.id and current_user.role.name != RoleEnum.admin:
        raise ForbiddenException("Not your article")
    article.status = ArticleStatus.archived
    db.commit()
    db.refresh(article)
    return article
