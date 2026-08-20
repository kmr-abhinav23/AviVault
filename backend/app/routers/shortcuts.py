import json
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app import models, schemas
from app.crypto import encrypt_text, decrypt_text
from app.routers.tabs import log_activity

router = APIRouter(prefix="/api/shortcuts", tags=["shortcuts"])

def prepare_shortcut_response(s: models.Shortcut) -> schemas.ShortcutResponse:
    # Decrypt credential password if present
    cred_resp = None
    if s.credentials:
        cred_resp = schemas.CredentialResponse(
            id=s.credentials.id,
            account_name=s.credentials.account_name,
            username=s.credentials.username,
            email=s.credentials.email,
            password=decrypt_text(s.credentials.password_encrypted),
            notes=decrypt_text(s.credentials.notes_encrypted)
        )
        
    # Decrypt custom field values if secret
    cf_resps = []
    for cf in s.custom_fields:
        val = decrypt_text(cf.field_value) if cf.is_secret else cf.field_value
        cf_resps.append(schemas.CustomFieldResponse(
            id=cf.id,
            field_name=cf.field_name,
            field_value=val or "",
            is_secret=cf.is_secret
        ))

    tags_list = json.loads(s.tags) if s.tags else []

    return schemas.ShortcutResponse(
        id=s.id,
        tab_id=s.tab_id,
        label_id=s.label_id,
        name=s.name,
        description=s.description,
        icon=s.icon,
        color=s.color,
        tags=tags_list,
        is_favorite=s.is_favorite,
        is_pinned=s.is_pinned,
        sort_order=s.sort_order,
        created_at=s.created_at,
        updated_at=s.updated_at,
        urls=[schemas.ShortcutURLResponse.model_validate(u) for u in s.urls],
        credentials=cred_resp,
        custom_fields=cf_resps,
        attachments=[schemas.AttachmentResponse.model_validate(a) for a in s.attachments]
    )

@router.get("", response_model=List[schemas.ShortcutResponse])
def get_shortcuts(
    tab_id: Optional[str] = None,
    label_id: Optional[str] = None,
    favorites_only: bool = False,
    pinned_only: bool = False,
    db: Session = Depends(get_db)
):
    query = db.query(models.Shortcut)
    if tab_id:
        query = query.filter(models.Shortcut.tab_id == tab_id)
    if label_id:
        query = query.filter(models.Shortcut.label_id == label_id)
    if favorites_only:
        query = query.filter(models.Shortcut.is_favorite == True)
    if pinned_only:
        query = query.filter(models.Shortcut.is_pinned == True)

    shortcuts = query.order_by(models.Shortcut.is_pinned.desc(), models.Shortcut.sort_order.asc(), models.Shortcut.created_at.asc()).all()
    return [prepare_shortcut_response(s) for s in shortcuts]

@router.get("/{shortcut_id}", response_model=schemas.ShortcutResponse)
def get_shortcut(shortcut_id: str, db: Session = Depends(get_db)):
    s = db.query(models.Shortcut).filter(models.Shortcut.id == shortcut_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Shortcut not found")
    return prepare_shortcut_response(s)

@router.post("", response_model=schemas.ShortcutResponse)
def create_shortcut(s_in: schemas.ShortcutCreate, db: Session = Depends(get_db)):
    shortcut = models.Shortcut(
        tab_id=s_in.tab_id,
        label_id=s_in.label_id,
        name=s_in.name,
        description=s_in.description,
        icon=s_in.icon,
        color=s_in.color,
        tags=json.dumps(s_in.tags),
        is_favorite=s_in.is_favorite,
        is_pinned=s_in.is_pinned,
        sort_order=s_in.sort_order
    )
    db.add(shortcut)
    db.flush()

    # Add URLs
    for idx, u in enumerate(s_in.urls):
        url_obj = models.ShortcutURL(
            shortcut_id=shortcut.id,
            title=u.title,
            url=u.url,
            is_primary=u.is_primary or (idx == 0),
            sort_order=u.sort_order or idx
        )
        db.add(url_obj)

    # Add Credentials if provided
    if s_in.credentials:
        cred = models.Credential(
            shortcut_id=shortcut.id,
            account_name=s_in.credentials.account_name,
            username=s_in.credentials.username,
            email=s_in.credentials.email,
            password_encrypted=encrypt_text(s_in.credentials.password),
            notes_encrypted=encrypt_text(s_in.credentials.notes)
        )
        db.add(cred)

    # Add Custom Fields
    for cf in s_in.custom_fields:
        cf_val = encrypt_text(cf.field_value) if cf.is_secret else cf.field_value
        db.add(models.CustomField(
            shortcut_id=shortcut.id,
            field_name=cf.field_name,
            field_value=cf_val or "",
            is_secret=cf.is_secret
        ))

    db.commit()
    db.refresh(shortcut)

    log_activity(db, "added", "shortcut", shortcut.id, shortcut.name, f"Created shortcut '{shortcut.name}'")
    db.commit()

    return prepare_shortcut_response(shortcut)

@router.put("/{shortcut_id}", response_model=schemas.ShortcutResponse)
def update_shortcut(shortcut_id: str, s_in: schemas.ShortcutUpdate, db: Session = Depends(get_db)):
    shortcut = db.query(models.Shortcut).filter(models.Shortcut.id == shortcut_id).first()
    if not shortcut:
        raise HTTPException(status_code=404, detail="Shortcut not found")

    up_data = s_in.model_dump(exclude_unset=True)
    
    # Handle scalar updates
    for field in ["tab_id", "label_id", "name", "description", "icon", "color", "is_favorite", "is_pinned", "sort_order"]:
        if field in up_data and up_data[field] is not None:
            setattr(shortcut, field, up_data[field])

    if "tags" in up_data and up_data["tags"] is not None:
        shortcut.tags = json.dumps(up_data["tags"])

    # Update URLs if provided
    if "urls" in up_data and up_data["urls"] is not None:
        db.query(models.ShortcutURL).filter(models.ShortcutURL.shortcut_id == shortcut.id).delete()
        for idx, u in enumerate(up_data["urls"]):
            db.add(models.ShortcutURL(
                shortcut_id=shortcut.id,
                title=u["title"],
                url=u["url"],
                is_primary=u.get("is_primary", False) or (idx == 0),
                sort_order=u.get("sort_order", idx)
            ))

    # Update Credentials if provided
    if "credentials" in up_data:
        cred_in = up_data["credentials"]
        if cred_in:
            if shortcut.credentials:
                shortcut.credentials.account_name = cred_in.get("account_name")
                shortcut.credentials.username = cred_in.get("username")
                shortcut.credentials.email = cred_in.get("email")
                if "password" in cred_in:
                    shortcut.credentials.password_encrypted = encrypt_text(cred_in["password"])
                if "notes" in cred_in:
                    shortcut.credentials.notes_encrypted = encrypt_text(cred_in["notes"])
            else:
                db.add(models.Credential(
                    shortcut_id=shortcut.id,
                    account_name=cred_in.get("account_name"),
                    username=cred_in.get("username"),
                    email=cred_in.get("email"),
                    password_encrypted=encrypt_text(cred_in.get("password")),
                    notes_encrypted=encrypt_text(cred_in.get("notes"))
                ))
        else:
            if shortcut.credentials:
                db.delete(shortcut.credentials)

    # Update Custom Fields if provided
    if "custom_fields" in up_data and up_data["custom_fields"] is not None:
        db.query(models.CustomField).filter(models.CustomField.shortcut_id == shortcut.id).delete()
        for cf in up_data["custom_fields"]:
            cf_val = encrypt_text(cf["field_value"]) if cf.get("is_secret") else cf["field_value"]
            db.add(models.CustomField(
                shortcut_id=shortcut.id,
                field_name=cf["field_name"],
                field_value=cf_val or "",
                is_secret=cf.get("is_secret", False)
            ))

    db.commit()
    db.refresh(shortcut)

    log_activity(db, "edited", "shortcut", shortcut.id, shortcut.name, f"Updated shortcut '{shortcut.name}'")
    db.commit()

    return prepare_shortcut_response(shortcut)

@router.post("/{shortcut_id}/open")
def open_shortcut(shortcut_id: str, db: Session = Depends(get_db)):
    shortcut = db.query(models.Shortcut).filter(models.Shortcut.id == shortcut_id).first()
    if not shortcut:
        raise HTTPException(status_code=404, detail="Shortcut not found")

    log_activity(db, "opened", "shortcut", shortcut.id, shortcut.name, f"Opened website for '{shortcut.name}'")
    db.commit()
    return {"status": "ok", "name": shortcut.name}

@router.post("/{shortcut_id}/duplicate", response_model=schemas.ShortcutResponse)
def duplicate_shortcut(shortcut_id: str, db: Session = Depends(get_db)):
    orig = db.query(models.Shortcut).filter(models.Shortcut.id == shortcut_id).first()
    if not orig:
        raise HTTPException(status_code=404, detail="Shortcut not found")

    new_s = models.Shortcut(
        tab_id=orig.tab_id,
        label_id=orig.label_id,
        name=f"{orig.name} (Copy)",
        description=orig.description,
        icon=orig.icon,
        color=orig.color,
        tags=orig.tags,
        sort_order=orig.sort_order + 1
    )
    db.add(new_s)
    db.flush()

    for u in orig.urls:
        db.add(models.ShortcutURL(
            shortcut_id=new_s.id,
            title=u.title,
            url=u.url,
            is_primary=u.is_primary,
            sort_order=u.sort_order
        ))

    if orig.credentials:
        db.add(models.Credential(
            shortcut_id=new_s.id,
            account_name=orig.credentials.account_name,
            username=orig.credentials.username,
            email=orig.credentials.email,
            password_encrypted=orig.credentials.password_encrypted,
            notes_encrypted=orig.credentials.notes_encrypted
        ))

    for cf in orig.custom_fields:
        db.add(models.CustomField(
            shortcut_id=new_s.id,
            field_name=cf.field_name,
            field_value=cf.field_value,
            is_secret=cf.is_secret
        ))

    db.commit()
    db.refresh(new_s)

    log_activity(db, "added", "shortcut", new_s.id, new_s.name, f"Duplicated shortcut '{orig.name}'")
    db.commit()

    return prepare_shortcut_response(new_s)

@router.delete("/{shortcut_id}")
def delete_shortcut(shortcut_id: str, db: Session = Depends(get_db)):
    s = db.query(models.Shortcut).filter(models.Shortcut.id == shortcut_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Shortcut not found")

    sc_data = {
        "shortcut": {
            "id": s.id,
            "tab_id": s.tab_id,
            "label_id": s.label_id,
            "name": s.name,
            "description": s.description,
            "icon": s.icon,
            "color": s.color,
            "tags": s.tags,
            "is_favorite": s.is_favorite,
            "is_pinned": s.is_pinned,
            "sort_order": s.sort_order,
            "urls": [{"title": u.title, "url": u.url, "is_primary": u.is_primary} for u in s.urls],
            "credentials": {
                "account_name": s.credentials.account_name,
                "username": s.credentials.username,
                "email": s.credentials.email,
                "password_encrypted": s.credentials.password_encrypted,
                "notes_encrypted": s.credentials.notes_encrypted
            } if s.credentials else None,
            "custom_fields": [{"field_name": cf.field_name, "field_value": cf.field_value, "is_secret": cf.is_secret} for cf in s.custom_fields]
        }
    }

    trash = models.TrashItem(
        item_type="shortcut",
        title=s.name,
        original_data=json.dumps(sc_data)
    )
    db.add(trash)

    log_activity(db, "deleted", "shortcut", s.id, s.name, f"Moved shortcut '{s.name}' to Trash")

    db.delete(s)
    db.commit()

    return {"message": f"Shortcut '{s.name}' moved to Trash", "trash_id": trash.id}

@router.post("/bulk")
def bulk_shortcut_action(req: schemas.BulkActionRequest, db: Session = Depends(get_db)):
    shortcuts = db.query(models.Shortcut).filter(models.Shortcut.id.in_(req.shortcut_ids)).all()
    if not shortcuts:
        return {"affected": 0}

    count = 0
    if req.action == "favorite":
        for s in shortcuts: s.is_favorite = True; count += 1
    elif req.action == "unfavorite":
        for s in shortcuts: s.is_favorite = False; count += 1
    elif req.action == "pin":
        for s in shortcuts: s.is_pinned = True; count += 1
    elif req.action == "unpin":
        for s in shortcuts: s.is_pinned = False; count += 1
    elif req.action == "move_tab" and req.target_tab_id:
        for s in shortcuts:
            s.tab_id = req.target_tab_id
            s.label_id = None
            count += 1
    elif req.action == "move_label":
        for s in shortcuts:
            s.label_id = req.target_label_id
            if req.target_tab_id: s.tab_id = req.target_tab_id
            count += 1
    elif req.action == "delete":
        for s in shortcuts:
            delete_shortcut(s.id, db)
            count += 1
        return {"affected": count, "message": f"Moved {count} shortcuts to Trash"}

    db.commit()
    return {"affected": count}

@router.post("/reorder")
def reorder_shortcuts(items: List[schemas.ReorderItem], db: Session = Depends(get_db)):
    for item in items:
        db.query(models.Shortcut).filter(models.Shortcut.id == item.id).update({"sort_order": item.sort_order})
    db.commit()
    return {"status": "ok"}
