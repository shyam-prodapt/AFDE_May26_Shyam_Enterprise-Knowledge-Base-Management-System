from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.comment import Comment
from app.models.article import Article
from app.schemas.comment import CommentCreate, CommentUpdate, CommentOut
from app.schemas.common import MessageResponse
from app.core.dependencies import get_current_active_user
from app.core.exceptions import NotFoundException, ForbiddenException

router = APIRouter(prefix="/comments", tags=["Comments"])


@router.get("/articles/{article_id}", response_model=List[CommentOut])
def list_comments(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """List top-level comments on an article (replies are nested)."""
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise NotFoundException("Article not found")
    return (
        db.query(Comment)
        .filter(Comment.article_id == article_id, Comment.parent_id == None)
        .order_by(Comment.created_at.asc())
        .all()
    )


@router.post("/articles/{article_id}", response_model=CommentOut, status_code=201)
def add_comment(
    article_id: int,
    payload: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Add a comment or reply to an article."""
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise NotFoundException("Article not found")

    if payload.parent_id:
        parent = db.query(Comment).filter(
            Comment.id == payload.parent_id,
            Comment.article_id == article_id,
        ).first()
        if not parent:
            raise NotFoundException("Parent comment not found")

    comment = Comment(
        content=payload.content,
        user_id=current_user.id,
        article_id=article_id,
        parent_id=payload.parent_id,
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment


@router.put("/{comment_id}", response_model=CommentOut)
def update_comment(
    comment_id: int,
    payload: CommentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Edit your own comment."""
    comment = db.query(Comment).filter(Comment.id == comment_id).first()
    if not comment:
        raise NotFoundException("Comment not found")
    if comment.user_id != current_user.id:
        raise ForbiddenException("You can only edit your own comments")
    comment.content = payload.content
    db.commit()
    db.refresh(comment)
    return comment


@router.delete("/{comment_id}", status_code=204)
def delete_comment(
    comment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Delete your own comment (or admin deletes any)."""
    from app.models.user import RoleEnum
    comment = db.query(Comment).filter(Comment.id == comment_id).first()
    if not comment:
        raise NotFoundException("Comment not found")
    if comment.user_id != current_user.id and current_user.role.name != RoleEnum.admin:
        raise ForbiddenException("You can only delete your own comments")
    db.delete(comment)
    db.commit()
