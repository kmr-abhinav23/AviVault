import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app import models, schemas
from app.routers.tabs import log_activity

router = APIRouter(prefix="/api/labels", tags=["labels"])

@router.get("/by-tab/{tab_id}", response_model=List[schemas.LabelResponse])
def get_labels_by_tab(tab_id: str, db: Session = Depends(get_db)):
    labels = db.query(models.Label).filter(models.Label.tab_id == tab_id).order_by(models.Label.sort_order.asc()).all()
    res = []
    for l in labels:
        sc = db.query(models.Shortcut).filter(models.Shortcut.label_id == l.id).count()
        item = schemas.LabelResponse.model_validate(l)
        item.shortcuts_count = sc
        res.append(item)
    return res

@router.post("", response_model=schemas.LabelResponse)
def create_label(lbl_in: schemas.LabelCreate, db: Session = Depends(get_db)):
    tab = db.query(models.Tab).filter(models.Tab.id == lbl_in.tab_id).first()
    if not tab:
        raise HTTPException(status_code=404, detail="Parent tab not found")
        
    label = models.Label(**lbl_in.model_dump())
    db.add(label)
    db.commit()
    db.refresh(label)
    
    log_activity(db, "added", "label", label.id, label.name, f"Created label '{label.name}' inside '{tab.name}'")
    db.commit()
    
    res = schemas.LabelResponse.model_validate(label)
    res.shortcuts_count = 0
    return res

@router.put("/{label_id}", response_model=schemas.LabelResponse)
def update_label(label_id: str, lbl_in: schemas.LabelUpdate, db: Session = Depends(get_db)):
    label = db.query(models.Label).filter(models.Label.id == label_id).first()
    if not label:
        raise HTTPException(status_code=404, detail="Label not found")
        
    for field, val in lbl_in.model_dump(exclude_unset=True).items():
        setattr(label, field, val)
        
    db.commit()
    db.refresh(label)
    
    log_activity(db, "edited", "label", label.id, label.name, f"Updated label '{label.name}'")
    db.commit()
    
    sc = db.query(models.Shortcut).filter(models.Shortcut.label_id == label.id).count()
    res = schemas.LabelResponse.model_validate(label)
    res.shortcuts_count = sc
    return res

@router.post("/{label_id}/duplicate", response_model=schemas.LabelResponse)
def duplicate_label(label_id: str, db: Session = Depends(get_db)):
    orig_l = db.query(models.Label).filter(models.Label.id == label_id).first()
    if not orig_l:
        raise HTTPException(status_code=404, detail="Label not found")
        
    new_l = models.Label(
        tab_id=orig_l.tab_id,
        name=f"{orig_l.name} (Copy)",
        icon=orig_l.icon,
        color=orig_l.color,
        description=orig_l.description,
        sort_order=orig_l.sort_order + 1
    )
    db.add(new_l)
    db.flush()
    
    for s in orig_l.shortcuts:
        new_s = models.Shortcut(
            tab_id=orig_l.tab_id,
            label_id=new_l.id,
            name=s.name,
            description=s.description,
            icon=s.icon,
            color=s.color,
            tags=s.tags,
            sort_order=s.sort_order
        )
        db.add(new_s)
        db.flush()
        
        for u in s.urls:
            db.add(models.ShortcutURL(
                shortcut_id=new_s.id,
                title=u.title,
                url=u.url,
                is_primary=u.is_primary,
                sort_order=u.sort_order
            ))
            
        if s.credentials:
            db.add(models.Credential(
                shortcut_id=new_s.id,
                account_name=s.credentials.account_name,
                username=s.credentials.username,
                email=s.credentials.email,
                password_encrypted=s.credentials.password_encrypted,
                notes_encrypted=s.credentials.notes_encrypted
            ))
            
        for cf in s.custom_fields:
            db.add(models.CustomField(
                shortcut_id=new_s.id,
                field_name=cf.field_name,
                field_value=cf.field_value,
                is_secret=cf.is_secret
            ))
            
    db.commit()
    db.refresh(new_l)
    
    log_activity(db, "added", "label", new_l.id, new_l.name, f"Duplicated label '{orig_l.name}'")
    db.commit()
    
    res = schemas.LabelResponse.model_validate(new_l)
    res.shortcuts_count = len(new_l.shortcuts)
    return res

@router.delete("/{label_id}")
def delete_label(label_id: str, db: Session = Depends(get_db)):
    label = db.query(models.Label).filter(models.Label.id == label_id).first()
    if not label:
        raise HTTPException(status_code=404, detail="Label not found")
        
    lbl_data = {
        "label": {
            "id": label.id,
            "tab_id": label.tab_id,
            "name": label.name,
            "icon": label.icon,
            "color": label.color,
            "description": label.description,
            "sort_order": label.sort_order
        },
        "shortcuts": [
            {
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
            } for s in label.shortcuts
        ]
    }
    
    trash = models.TrashItem(
        item_type="label",
        title=label.name,
        original_data=json.dumps(lbl_data)
    )
    db.add(trash)
    
    log_activity(db, "deleted", "label", label.id, label.name, f"Moved label '{label.name}' to Trash")
    
    db.delete(label)
    db.commit()
    
    return {"message": f"Label '{label.name}' moved to Trash", "trash_id": trash.id}

@router.post("/reorder")
def reorder_labels(items: List[schemas.ReorderItem], db: Session = Depends(get_db)):
    for item in items:
        db.query(models.Label).filter(models.Label.id == item.id).update({"sort_order": item.sort_order})
    db.commit()
    return {"status": "ok"}
