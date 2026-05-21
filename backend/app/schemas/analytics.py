from typing import List
from pydantic import BaseModel


class DashboardStats(BaseModel):
    total_articles: int
    approved_articles: int
    pending_approvals: int
    draft_articles: int
    archived_articles: int
    total_users: int
    active_users: int
    total_categories: int
    total_tags: int
    total_comments: int


class TopArticle(BaseModel):
    id: int
    title: str
    view_count: int
    avg_rating: float | None = None
    comment_count: int


class CategoryStats(BaseModel):
    category_id: int
    category_name: str
    article_count: int


class UserActivityStats(BaseModel):
    user_id: int
    name: str
    article_count: int
    comment_count: int
