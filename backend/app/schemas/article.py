from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel

from app.models.article import ArticleStatus
from app.schemas.tag import TagOut
from app.schemas.user import UserSummary
from app.schemas.category import CategoryOut


class ArticleCreate(BaseModel):
    title: str
    description: Optional[str] = None
    content: str
    category_id: Optional[int] = None
    tag_ids: List[int] = []


class ArticleUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    content: Optional[str] = None
    category_id: Optional[int] = None
    tag_ids: Optional[List[int]] = None


class ArticleStatusUpdate(BaseModel):
    status: ArticleStatus


class ArticleOut(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    content: str
    status: ArticleStatus
    view_count: int
    author: UserSummary
    category: Optional[CategoryOut] = None
    tags: List[TagOut] = []
    published_at: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    avg_rating: Optional[float] = None
    comment_count: Optional[int] = None

    model_config = {"from_attributes": True}


class ArticleSummary(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    status: ArticleStatus
    view_count: int
    author: UserSummary
    category: Optional[CategoryOut] = None
    tags: List[TagOut] = []
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class ArticleVersionOut(BaseModel):
    id: int
    article_id: int
    version_number: int
    title: str
    content: str
    description: Optional[str] = None
    changed_by_user: UserSummary
    created_at: datetime

    model_config = {"from_attributes": True}
