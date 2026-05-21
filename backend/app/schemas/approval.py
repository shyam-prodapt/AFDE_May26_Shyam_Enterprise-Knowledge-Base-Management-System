from datetime import datetime
from typing import Optional
from pydantic import BaseModel

from app.models.approval import ApprovalStatus
from app.schemas.user import UserSummary


class ApprovalAction(BaseModel):
    status: ApprovalStatus
    comments: Optional[str] = None


class ApprovalOut(BaseModel):
    id: int
    article_id: int
    reviewer: Optional[UserSummary] = None
    status: ApprovalStatus
    comments: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    created_at: datetime

    model_config = {"from_attributes": True}
