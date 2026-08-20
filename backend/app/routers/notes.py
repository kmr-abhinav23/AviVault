import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app import models, schemas
from app.crypto import encrypt_text, decrypt_text
from app.routers.tabs import log_activity

router = APIRouter(prefix="/api/notes", tags=["notes"])

def prepare_note_response(n: models.SecureNote) -> schemas.SecureNoteResponse:
    content_plain = decrypt_text(n.content_encrypted)
    tags_list = json.loads(n.tags) if n.tags else []

    cf_resps = []
    for cf in n.custom_fields:
        val = decrypt_text(cf.field_value) if cf.is_secret else cf.field_value
        cf_resps.append(schemas.CustomFieldResponse(
            id=cf.id,
            field_name=cf.field_name,
            field_value=val or "",
            is_secret=cf.is_secret
        ))

    return schemas.SecureNoteResponse(
        id=n.id,
        title=n.title,
        icon=n.icon,
        color=n.color,
        description=n.description,
        content=content_plain,
        tags=tags_list,
        is_favorite=n.is_favorite,
        is_pinned=n.is_pinned,
        sort_order=n.sort_order,
        created_at=n.created_at,
        updated_at=n.updated_at,
        custom_fields=cf_resps,
        attachments=[schemas.AttachmentResponse.model_validate(a) for a in n.attachments]
    )

@router.get("", response_model=List[schemas.SecureNoteResponse])
def get_notes(
    favorites_only: bool = False,
    pinned_only: bool = False,
    db: Session = Depends(get_db)
):
    query = db.query(models.SecureNote)
    if favorites_only:
        query = query.filter(models.SecureNote.is_favorite == True)
    if pinned_only:
        query = query.filter(models.SecureNote.is_pinned == True)

    notes = query.order_by(models.SecureNote.is_pinned.desc(), models.SecureNote.sort_order.asc(), models.SecureNote.created_at.desc()).all()
    return [prepare_note_response(n) for n in notes]

@router.get("/{note_id}", response_model=schemas.SecureNoteResponse)
def get_note(note_id: str, db: Session = Depends(get_db)):
    n = db.query(models.SecureNote).filter(models.SecureNote.id == note_id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Secure note not found")
    return prepare_note_response(n)

@router.post("", response_model=schemas.SecureNoteResponse)
def create_note(n_in: schemas.SecureNoteCreate, db: Session = Depends(get_db)):
    note = models.SecureNote(
        title=n_in.title,
        icon=n_in.icon,
        color=n_in.color,
        description=n_in.description,
        content_encrypted=encrypt_text(n_in.content),
        tags=json.dumps(n_in.tags),
        is_favorite=n_in.is_favorite,
        is_pinned=n_in.is_pinned,
        sort_order=n_in.sort_order
    )
    db.add(note)
    db.flush()

    for cf in n_in.custom_fields:
        cf_val = encrypt_text(cf.field_value) if cf.is_secret else cf.field_value
        db.add(models.CustomField(
            secure_note_id=note.id,
            field_name=cf.field_name,
            field_value=cf_val or "",
            is_secret=cf.is_secret
        ))

    db.commit()
    db.refresh(note)

    log_activity(db, "added", "note", note.id, note.title, f"Created secure note '{note.title}'")
    db.commit()

    return prepare_note_response(note)

@router.put("/{note_id}", response_model=schemas.SecureNoteResponse)
def update_note(note_id: str, n_in: schemas.SecureNoteUpdate, db: Session = Depends(get_db)):
    note = db.query(models.SecureNote).filter(models.SecureNote.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Secure note not found")

    up_data = n_in.model_dump(exclude_unset=True)

    for field in ["title", "icon", "color", "description", "is_favorite", "is_pinned", "sort_order"]:
        if field in up_data and up_data[field] is not None:
            setattr(note, field, up_data[field])

    if "content" in up_data:
        note.content_encrypted = encrypt_text(up_data["content"])

    if "tags" in up_data and up_data["tags"] is not None:
        note.tags = json.dumps(up_data["tags"])

    if "custom_fields" in up_data and up_data["custom_fields"] is not None:
        db.query(models.CustomField).filter(models.CustomField.secure_note_id == note.id).delete()
        for cf in up_data["custom_fields"]:
            cf_val = encrypt_text(cf["field_value"]) if cf.get("is_secret") else cf["field_value"]
            db.add(models.CustomField(
                secure_note_id=note.id,
                field_name=cf["field_name"],
                field_value=cf_val or "",
                is_secret=cf.get("is_secret", False)
            ))

    db.commit()
    db.refresh(note)

    log_activity(db, "edited", "note", note.id, note.title, f"Updated secure note '{note.title}'")
    db.commit()

    return prepare_note_response(note)

@router.post("/{note_id}/duplicate", response_model=schemas.SecureNoteResponse)
def duplicate_note(note_id: str, db: Session = Depends(get_db)):
    orig = db.query(models.SecureNote).filter(models.SecureNote.id == note_id).first()
    if not orig:
        raise HTTPException(status_code=404, detail="Secure note not found")

    new_n = models.SecureNote(
        title=f"{orig.title} (Copy)",
        icon=orig.icon,
        color=orig.color,
        description=orig.description,
        content_encrypted=orig.content_encrypted,
        tags=orig.tags,
        sort_order=orig.sort_order + 1
    )
    db.add(new_n)
    db.flush()

    for cf in orig.custom_fields:
        db.add(models.CustomField(
            secure_note_id=new_n.id,
            field_name=cf.field_name,
            field_value=cf.field_value,
            is_secret=cf.is_secret
        ))

    db.commit()
    db.refresh(new_n)

    log_activity(db, "added", "note", new_n.id, new_n.title, f"Duplicated secure note '{orig.title}'")
    db.commit()

    return prepare_note_response(new_n)

@router.delete("/{note_id}")
def delete_note(note_id: str, db: Session = Depends(get_db)):
    n = db.query(models.SecureNote).filter(models.SecureNote.id == note_id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Secure note not found")

    note_data = {
        "note": {
            "id": n.id,
            "title": n.title,
            "icon": n.icon,
            "color": n.color,
            "description": n.description,
            "content_encrypted": n.content_encrypted,
            "tags": n.tags,
            "is_favorite": n.is_favorite,
            "is_pinned": n.is_pinned,
            "sort_order": n.sort_order,
            "custom_fields": [{"field_name": cf.field_name, "field_value": cf.field_value, "is_secret": cf.is_secret} for cf in n.custom_fields]
        }
    }

    trash = models.TrashItem(
        item_type="secure_note",
        title=n.title,
        original_data=json.dumps(note_data)
    )
    db.add(trash)

    log_activity(db, "deleted", "note", n.id, n.title, f"Moved secure note '{n.title}' to Trash")

    db.delete(n)
    db.commit()

    return {"message": f"Secure note '{n.title}' moved to Trash", "trash_id": trash.id}
