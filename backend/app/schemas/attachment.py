from datetime import datetime
from pydantic import BaseModel

from app.schemas.user import UserSummary


class AttachmentOut(BaseModel):
    id: int
    original_filename: str
    file_size: int
    file_type: str
    mime_type: str | None = None
    article_id: int
    uploaded_by_user: UserSummary
    created_at: datetime

    model_config = {"from_attributes": True}
