import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app import models, schemas
from app.routers.tabs import log_activity

router = APIRouter(prefix="/api/trash", tags=["trash"])

@router.get("", response_model=List[schemas.TrashResponse])
def get_trash_items(db: Session = Depends(get_db)):
    items = db.query(models.TrashItem).order_by(models.TrashItem.deleted_at.desc()).all()
    return items

@router.post("/{trash_id}/restore")
def restore_trash_item(trash_id: str, db: Session = Depends(get_db)):
    trash = db.query(models.TrashItem).filter(models.TrashItem.id == trash_id).first()
    if not trash:
        raise HTTPException(status_code=404, detail="Trash item not found")

    data = json.loads(trash.original_data)
    item_type = trash.item_type
    restored_title = trash.title

    if item_type == "tab":
        tab_data = data["tab"]
        new_tab = models.Tab(
            id=tab_data["id"],
            name=tab_data["name"],
            icon=tab_data.get("icon", "Folder"),
            color=tab_data.get("color", "#3b82f6"),
            description=tab_data.get("description"),
            sort_order=tab_data.get("sort_order", 0),
            is_favorite=tab_data.get("is_favorite", False),
            is_pinned=tab_data.get("is_pinned", False)
        )
        db.add(new_tab)
        db.flush()

        # Restore labels
        for l in data.get("labels", []):
            db.add(models.Label(
                id=l["id"],
                tab_id=new_tab.id,
                name=l["name"],
                icon=l.get("icon", "Tag"),
                color=l.get("color", "#6366f1"),
                description=l.get("description"),
                sort_order=l.get("sort_order", 0)
            ))
        db.flush()

        # Restore shortcuts
        for s in data.get("shortcuts", []):
            sc = models.Shortcut(
                id=s["id"],
                tab_id=new_tab.id,
                label_id=s.get("label_id"),
                name=s["name"],
                description=s.get("description"),
                icon=s.get("icon", "Globe"),
                color=s.get("color", "#0284c7"),
                tags=s.get("tags", "[]"),
                is_favorite=s.get("is_favorite", False),
                is_pinned=s.get("is_pinned", False),
                sort_order=s.get("sort_order", 0)
            )
            db.add(sc)
            db.flush()

            for u in s.get("urls", []):
                db.add(models.ShortcutURL(
                    shortcut_id=sc.id,
                    title=u["title"],
                    url=u["url"],
                    is_primary=u.get("is_primary", False)
                ))

            if s.get("credentials"):
                cred_d = s["credentials"]
                db.add(models.Credential(
                    shortcut_id=sc.id,
                    account_name=cred_d.get("account_name"),
                    username=cred_d.get("username"),
                    email=cred_d.get("email"),
                    password_encrypted=cred_d.get("password_encrypted"),
                    notes_encrypted=cred_d.get("notes_encrypted")
                ))

            for cf in s.get("custom_fields", []):
                db.add(models.CustomField(
                    shortcut_id=sc.id,
                    field_name=cf["field_name"],
                    field_value=cf["field_value"],
                    is_secret=cf.get("is_secret", False)
                ))

    elif item_type == "label":
        lbl_d = data["label"]
        # Check if target tab exists; if not, pick first available tab or create uncategorized
        target_tab = db.query(models.Tab).filter(models.Tab.id == lbl_d["tab_id"]).first()
        if not target_tab:
            target_tab = db.query(models.Tab).first()
            if not target_tab:
                target_tab = models.Tab(name="Restored Tab", icon="Folder", color="#3b82f6")
                db.add(target_tab)
                db.flush()

        new_lbl = models.Label(
            id=lbl_d["id"],
            tab_id=target_tab.id,
            name=lbl_d["name"],
            icon=lbl_d.get("icon", "Tag"),
            color=lbl_d.get("color", "#6366f1"),
            description=lbl_d.get("description"),
            sort_order=lbl_d.get("sort_order", 0)
        )
        db.add(new_lbl)
        db.flush()

        for s in data.get("shortcuts", []):
            sc = models.Shortcut(
                id=s["id"],
                tab_id=target_tab.id,
                label_id=new_lbl.id,
                name=s["name"],
                description=s.get("description"),
                icon=s.get("icon", "Globe"),
                color=s.get("color", "#0284c7"),
                tags=s.get("tags", "[]"),
                is_favorite=s.get("is_favorite", False),
                is_pinned=s.get("is_pinned", False),
                sort_order=s.get("sort_order", 0)
            )
            db.add(sc)
            db.flush()

            for u in s.get("urls", []):
                db.add(models.ShortcutURL(
                    shortcut_id=sc.id,
                    title=u["title"],
                    url=u["url"],
                    is_primary=u.get("is_primary", False)
                ))

            if s.get("credentials"):
                cred_d = s["credentials"]
                db.add(models.Credential(
                    shortcut_id=sc.id,
                    account_name=cred_d.get("account_name"),
                    username=cred_d.get("username"),
                    email=cred_d.get("email"),
                    password_encrypted=cred_d.get("password_encrypted"),
                    notes_encrypted=cred_d.get("notes_encrypted")
                ))

            for cf in s.get("custom_fields", []):
                db.add(models.CustomField(
                    shortcut_id=sc.id,
                    field_name=cf["field_name"],
                    field_value=cf["field_value"],
                    is_secret=cf.get("is_secret", False)
                ))

    elif item_type == "shortcut":
        sc_d = data["shortcut"]
        target_tab = db.query(models.Tab).filter(models.Tab.id == sc_d["tab_id"]).first()
        if not target_tab:
            target_tab = db.query(models.Tab).first()
            if not target_tab:
                target_tab = models.Tab(name="General", icon="Folder", color="#3b82f6")
                db.add(target_tab)
                db.flush()

        target_label_id = sc_d.get("label_id")
        if target_label_id:
            lbl_check = db.query(models.Label).filter(models.Label.id == target_label_id).first()
            if not lbl_check:
                target_label_id = None

        new_sc = models.Shortcut(
            id=sc_d["id"],
            tab_id=target_tab.id,
            label_id=target_label_id,
            name=sc_d["name"],
            description=sc_d.get("description"),
            icon=sc_d.get("icon", "Globe"),
            color=sc_d.get("color", "#0284c7"),
            tags=sc_d.get("tags", "[]"),
            is_favorite=sc_d.get("is_favorite", False),
            is_pinned=sc_d.get("is_pinned", False),
            sort_order=sc_d.get("sort_order", 0)
        )
        db.add(new_sc)
        db.flush()

        for u in sc_d.get("urls", []):
            db.add(models.ShortcutURL(
                shortcut_id=new_sc.id,
                title=u["title"],
                url=u["url"],
                is_primary=u.get("is_primary", False)
            ))

        if sc_d.get("credentials"):
            cred_d = sc_d["credentials"]
            db.add(models.Credential(
                shortcut_id=new_sc.id,
                account_name=cred_d.get("account_name"),
                username=cred_d.get("username"),
                email=cred_d.get("email"),
                password_encrypted=cred_d.get("password_encrypted"),
                notes_encrypted=cred_d.get("notes_encrypted")
            ))

        for cf in sc_d.get("custom_fields", []):
            db.add(models.CustomField(
                shortcut_id=new_sc.id,
                field_name=cf["field_name"],
                field_value=cf["field_value"],
                is_secret=cf.get("is_secret", False)
            ))

    elif item_type == "secure_note":
        nt_d = data["note"]
        new_nt = models.SecureNote(
            id=nt_d["id"],
            title=nt_d["title"],
            icon=nt_d.get("icon", "FileText"),
            color=nt_d.get("color", "#ec4899"),
            description=nt_d.get("description"),
            content_encrypted=nt_d.get("content_encrypted"),
            tags=nt_d.get("tags", "[]"),
            is_favorite=nt_d.get("is_favorite", False),
            is_pinned=nt_d.get("is_pinned", False),
            sort_order=nt_d.get("sort_order", 0)
        )
        db.add(new_nt)
        db.flush()

        for cf in nt_d.get("custom_fields", []):
            db.add(models.CustomField(
                secure_note_id=new_nt.id,
                field_name=cf["field_name"],
                field_value=cf["field_value"],
                is_secret=cf.get("is_secret", False)
            ))

    db.delete(trash)
    log_activity(db, "restored", item_type, trash.id, restored_title, f"Restored '{restored_title}' from Trash")
    db.commit()

    return {"message": f"'{restored_title}' successfully restored"}

@router.delete("/{trash_id}")
def delete_permanently(trash_id: str, db: Session = Depends(get_db)):
    trash = db.query(models.TrashItem).filter(models.TrashItem.id == trash_id).first()
    if not trash:
        raise HTTPException(status_code=404, detail="Trash item not found")

    title = trash.title
    db.delete(trash)
    db.commit()
    return {"message": f"'{title}' deleted permanently"}

@router.post("/empty")
def empty_trash(db: Session = Depends(get_db)):
    count = db.query(models.TrashItem).delete()
    db.commit()
    return {"message": f"Permanently deleted {count} items from Trash"}
