import shutil
import uuid
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app import models, schemas
from app.storage import get_uploads_dir

router = APIRouter(prefix="/api/attachments", tags=["attachments"])

@router.post("", response_model=schemas.AttachmentResponse)
async def upload_attachment(
    file: UploadFile = File(...),
    shortcut_id: Optional[str] = Form(None),
    secure_note_id: Optional[str] = Form(None),
    db: Session = Depends(get_db)
):
    if not shortcut_id and not secure_note_id:
        raise HTTPException(status_code=400, detail="Must specify shortcut_id or secure_note_id")

    uploads_dir = get_uploads_dir()
    file_id = str(uuid.uuid4())
    ext = Path(file.filename).suffix
    safe_filename = f"{file_id}_{file.filename}"
    saved_path = uploads_dir / safe_filename

    with open(saved_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size = saved_path.stat().st_size

    attachment = models.Attachment(
        id=file_id,
        shortcut_id=shortcut_id,
        secure_note_id=secure_note_id,
        file_name=file.filename,
        file_path=str(saved_path),
        file_size=file_size,
        file_type=file.content_type
    )
    db.add(attachment)
    db.commit()
    db.refresh(attachment)

    return attachment

@router.get("/{attachment_id}/download")
def download_attachment(attachment_id: str, db: Session = Depends(get_db)):
    att = db.query(models.Attachment).filter(models.Attachment.id == attachment_id).first()
    if not att or not Path(att.file_path).exists():
        raise HTTPException(status_code=404, detail="Attachment file not found")
    return FileResponse(
        path=att.file_path,
        filename=att.file_name,
        media_type=att.file_type or "application/octet-stream"
    )

@router.delete("/{attachment_id}")
def delete_attachment(attachment_id: str, db: Session = Depends(get_db)):
    att = db.query(models.Attachment).filter(models.Attachment.id == attachment_id).first()
    if not att:
        raise HTTPException(status_code=404, detail="Attachment not found")

    p = Path(att.file_path)
    if p.exists():
        try:
            p.unlink()
        except Exception:
            pass

    db.delete(att)
    db.commit()
    return {"message": "Attachment deleted"}
