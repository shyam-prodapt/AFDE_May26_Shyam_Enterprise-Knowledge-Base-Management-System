from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel

from app.schemas.user import UserSummary


class CommentCreate(BaseModel):
    content: str
    parent_id: Optional[int] = None


class CommentUpdate(BaseModel):
    content: str


class CommentOut(BaseModel):
    id: int
    content: str
    user: UserSummary
    article_id: int
    parent_id: Optional[int] = None
    replies: List["CommentOut"] = []
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


CommentOut.model_rebuild()
