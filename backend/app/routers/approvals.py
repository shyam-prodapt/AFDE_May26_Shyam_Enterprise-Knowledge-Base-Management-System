from typing import List, Optional
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User, RoleEnum
from app.models.article import Article, ArticleStatus
from app.models.approval import ApprovalWorkflow, ApprovalStatus
from app.schemas.approval import ApprovalAction, ApprovalOut
from app.core.dependencies import require_reviewer_or_admin, get_current_active_user
from app.core.exceptions import NotFoundException, BadRequestException

router = APIRouter(prefix="/approvals", tags=["Approval Workflow"])


@router.get("/queue", response_model=List[ApprovalOut])
def get_approval_queue(
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_reviewer_or_admin),
):
    """List all articles pending review."""
    records = (
        db.query(ApprovalWorkflow)
        .filter(ApprovalWorkflow.status == ApprovalStatus.pending)
        .order_by(ApprovalWorkflow.created_at.asc())
        .offset((page - 1) * per_page)
        .limit(per_page)
        .all()
    )
    return records


@router.post("/{article_id}/review", response_model=ApprovalOut)
def review_article(
    article_id: int,
    payload: ApprovalAction,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_reviewer_or_admin),
):
    """Approve or reject a pending article."""
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise NotFoundException("Article not found")

    if article.status != ArticleStatus.pending_approval:
        raise BadRequestException(f"Article is not pending approval. Current status: {article.status}")

    workflow = (
        db.query(ApprovalWorkflow)
        .filter(
            ApprovalWorkflow.article_id == article_id,
            ApprovalWorkflow.status == ApprovalStatus.pending,
        )
        .first()
    )
    if not workflow:
        raise NotFoundException("No pending approval record found")

    if payload.status not in (ApprovalStatus.approved, ApprovalStatus.rejected):
        raise BadRequestException("Status must be 'approved' or 'rejected'")

    workflow.reviewer_id = current_user.id
    workflow.status = payload.status
    workflow.comments = payload.comments
    workflow.reviewed_at = datetime.now(timezone.utc)

    if payload.status == ApprovalStatus.approved:
        article.status = ArticleStatus.approved
        article.published_at = datetime.now(timezone.utc)
    else:
        article.status = ArticleStatus.rejected

    db.commit()
    db.refresh(workflow)
    return workflow


@router.get("/article/{article_id}", response_model=List[ApprovalOut])
def get_article_approvals(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get approval history for a specific article."""
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise NotFoundException("Article not found")
    return (
        db.query(ApprovalWorkflow)
        .filter(ApprovalWorkflow.article_id == article_id)
        .order_by(ApprovalWorkflow.created_at.desc())
        .all()
    )
