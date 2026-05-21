import os
import uuid
import mimetypes
from pathlib import Path

from fastapi import UploadFile
from sqlalchemy.orm import Session

from app.models.attachment import Attachment
from app.models.article import Article
from app.models.user import User, RoleEnum
from app.config import get_settings
from app.core.exceptions import BadRequestException, ForbiddenException, NotFoundException

settings = get_settings()

UPLOAD_PATH = Path(settings.UPLOAD_DIR)
MAX_BYTES = settings.MAX_FILE_SIZE_MB * 1024 * 1024


def _ensure_upload_dir() -> None:
    UPLOAD_PATH.mkdir(parents=True, exist_ok=True)


def _validate_file(file: UploadFile) -> str:
    ext = Path(file.filename).suffix.lstrip(".").lower()
    if ext not in settings.ALLOWED_EXTENSIONS:
        raise BadRequestException(
            f"File type '{ext}' not allowed. Allowed: {', '.join(settings.ALLOWED_EXTENSIONS)}"
        )
    return ext


async def upload_attachment(
    db: Session,
    article_id: int,
    file: UploadFile,
    current_user: User,
) -> Attachment:
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise NotFoundException(f"Article {article_id} not found")

    if article.author_id != current_user.id and current_user.role.name != RoleEnum.admin:
        raise ForbiddenException("You can only upload to your own articles")

    ext = _validate_file(file)

    content = await file.read()
    if len(content) > MAX_BYTES:
        raise BadRequestException(f"File exceeds {settings.MAX_FILE_SIZE_MB}MB limit")

    _ensure_upload_dir()
    stored_filename = f"{uuid.uuid4().hex}.{ext}"
    file_path = UPLOAD_PATH / stored_filename

    with open(file_path, "wb") as f:
        f.write(content)

    mime_type, _ = mimetypes.guess_type(file.filename)

    attachment = Attachment(
        original_filename=file.filename,
        stored_filename=stored_filename,
        file_path=str(file_path),
        file_size=len(content),
        file_type=ext,
        mime_type=mime_type,
        article_id=article_id,
        uploaded_by=current_user.id,
    )
    db.add(attachment)
    db.commit()
    db.refresh(attachment)
    return attachment


def delete_attachment(db: Session, attachment_id: int, current_user: User) -> None:
    attachment = db.query(Attachment).filter(Attachment.id == attachment_id).first()
    if not attachment:
        raise NotFoundException("Attachment not found")

    article = db.query(Article).filter(Article.id == attachment.article_id).first()
    if article.author_id != current_user.id and current_user.role.name != RoleEnum.admin:
        raise ForbiddenException("Access denied")

    file_path = Path(attachment.file_path)
    if file_path.exists():
        file_path.unlink()

    db.delete(attachment)
    db.commit()


def get_attachment_path(db: Session, attachment_id: int, current_user: User) -> Path:
    attachment = db.query(Attachment).filter(Attachment.id == attachment_id).first()
    if not attachment:
        raise NotFoundException("Attachment not found")
    return Path(attachment.file_path)
