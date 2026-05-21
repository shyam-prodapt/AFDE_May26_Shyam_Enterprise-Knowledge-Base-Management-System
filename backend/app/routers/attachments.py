from typing import List
from pathlib import Path

from fastapi import APIRouter, Depends, UploadFile, File
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.attachment import Attachment
from app.schemas.attachment import AttachmentOut
from app.core.dependencies import get_current_active_user
from app.services import file_service
from app.core.exceptions import NotFoundException

router = APIRouter(prefix="/attachments", tags=["Attachments"])


@router.post("/articles/{article_id}", response_model=AttachmentOut, status_code=201)
async def upload_file(
    article_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Upload a file attachment to an article."""
    return await file_service.upload_attachment(db, article_id, file, current_user)


@router.get("/articles/{article_id}", response_model=List[AttachmentOut])
def list_attachments(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """List all attachments for an article."""
    return db.query(Attachment).filter(Attachment.article_id == article_id).all()


@router.get("/{attachment_id}/download")
def download_file(
    attachment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Download an attachment by ID."""
    attachment = db.query(Attachment).filter(Attachment.id == attachment_id).first()
    if not attachment:
        raise NotFoundException("Attachment not found")
    file_path = Path(attachment.file_path)
    if not file_path.exists():
        raise NotFoundException("File not found on disk")
    return FileResponse(
        path=str(file_path),
        filename=attachment.original_filename,
        media_type=attachment.mime_type or "application/octet-stream",
    )


@router.delete("/{attachment_id}", status_code=204)
def delete_attachment(
    attachment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Delete an attachment."""
    file_service.delete_attachment(db, attachment_id, current_user)
