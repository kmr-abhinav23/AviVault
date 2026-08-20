import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app import models
from app.routers.tabs import log_activity

router = APIRouter(prefix="/api/backup", tags=["backup"])

@router.get("/export")
def export_backup(db: Session = Depends(get_db)):
    tabs = db.query(models.Tab).all()
    labels = db.query(models.Label).all()
    shortcuts = db.query(models.Shortcut).all()
    shortcut_urls = db.query(models.ShortcutURL).all()
    credentials = db.query(models.Credential).all()
    custom_fields = db.query(models.CustomField).all()
    secure_notes = db.query(models.SecureNote).all()
    attachments = db.query(models.Attachment).all()
    settings = db.query(models.Setting).all()

    backup_data = {
        "version": "1.0.0",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "tabs": [{"id": t.id, "name": t.name, "icon": t.icon, "color": t.color, "description": t.description, "sort_order": t.sort_order, "is_favorite": t.is_favorite, "is_pinned": t.is_pinned} for t in tabs],
        "labels": [{"id": l.id, "tab_id": l.tab_id, "name": l.name, "icon": l.icon, "color": l.color, "description": l.description, "sort_order": l.sort_order} for l in labels],
        "shortcuts": [{"id": s.id, "tab_id": s.tab_id, "label_id": s.label_id, "name": s.name, "description": s.description, "icon": s.icon, "color": s.color, "tags": s.tags, "is_favorite": s.is_favorite, "is_pinned": s.is_pinned, "sort_order": s.sort_order} for s in shortcuts],
        "shortcut_urls": [{"id": u.id, "shortcut_id": u.shortcut_id, "title": u.title, "url": u.url, "is_primary": u.is_primary, "sort_order": u.sort_order} for u in shortcut_urls],
        "credentials": [{"id": c.id, "shortcut_id": c.shortcut_id, "account_name": c.account_name, "username": c.username, "email": c.email, "password_encrypted": c.password_encrypted, "notes_encrypted": c.notes_encrypted} for c in credentials],
        "custom_fields": [{"id": cf.id, "shortcut_id": cf.shortcut_id, "secure_note_id": cf.secure_note_id, "field_name": cf.field_name, "field_value": cf.field_value, "is_secret": cf.is_secret} for cf in custom_fields],
        "secure_notes": [{"id": n.id, "title": n.title, "icon": n.icon, "color": n.color, "description": n.description, "content_encrypted": n.content_encrypted, "tags": n.tags, "is_favorite": n.is_favorite, "is_pinned": n.is_pinned, "sort_order": n.sort_order} for n in secure_notes],
        "attachments": [{"id": a.id, "shortcut_id": a.shortcut_id, "secure_note_id": a.secure_note_id, "file_name": a.file_name, "file_path": a.file_path, "file_size": a.file_size, "file_type": a.file_type} for a in attachments],
        "settings": [{"key": st.key, "value": st.value} for st in settings]
    }

    log_activity(db, "added", "backup", "", "Backup Exported", "Exported full encrypted JSON backup")
    db.commit()

    return JSONResponse(
        content=backup_data,
        headers={"Content-Disposition": f"attachment; filename=avivault_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"}
    )

@router.post("/import")
async def import_backup(file: UploadFile = File(...), db: Session = Depends(get_db)):
    try:
        content = await file.read()
        data = json.loads(content.decode("utf-8"))

        if "version" not in data or "tabs" not in data:
            raise HTTPException(status_code=400, detail="Invalid AviVault backup file format")

        # Clear existing data safely
        db.query(models.Attachment).delete()
        db.query(models.CustomField).delete()
        db.query(models.Credential).delete()
        db.query(models.ShortcutURL).delete()
        db.query(models.Shortcut).delete()
        db.query(models.Label).delete()
        db.query(models.Tab).delete()
        db.query(models.SecureNote).delete()
        db.query(models.Setting).delete()
        db.flush()

        # Import Tabs
        for t in data.get("tabs", []):
            db.add(models.Tab(**t))
        db.flush()

        # Import Labels
        for l in data.get("labels", []):
            db.add(models.Label(**l))
        db.flush()

        # Import Shortcuts
        for s in data.get("shortcuts", []):
            db.add(models.Shortcut(**s))
        db.flush()

        # Import URLs
        for u in data.get("shortcut_urls", []):
            db.add(models.ShortcutURL(**u))

        # Import Credentials
        for c in data.get("credentials", []):
            db.add(models.Credential(**c))

        # Import Custom Fields
        for cf in data.get("custom_fields", []):
            db.add(models.CustomField(**cf))

        # Import Secure Notes
        for n in data.get("secure_notes", []):
            db.add(models.SecureNote(**n))

        # Import Settings
        for st in data.get("settings", []):
            db.add(models.Setting(**st))

        db.commit()

        log_activity(db, "restored", "backup", "", "Backup Restored", "Successfully imported JSON backup")
        db.commit()

        return {"message": "Backup imported successfully!"}

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to import backup: {str(e)}")
