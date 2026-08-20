import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/api/tabs", tags=["tabs"])

def log_activity(db: Session, action: str, item_type: str, item_id: str, title: str, details: str = None):
    activity = models.ActivityLog(
        action_type=action,
        item_type=item_type,
        item_id=item_id,
        title=title,
        details=details
    )
    db.add(activity)

@router.get("", response_model=List[schemas.TabResponse])
def get_tabs(db: Session = Depends(get_db)):
    tabs = db.query(models.Tab).order_by(models.Tab.sort_order.asc(), models.Tab.created_at.asc()).all()
    result = []
    for tab in tabs:
        # Construct TabResponse manually to calculate counts
        labels_resp = []
        for label in tab.labels:
            shortcuts_cnt = db.query(models.Shortcut).filter(models.Shortcut.label_id == label.id).count()
            lbl_item = schemas.LabelResponse.model_validate(label)
            lbl_item.shortcuts_count = shortcuts_cnt
            labels_resp.append(lbl_item)
            
        shortcuts_cnt = db.query(models.Shortcut).filter(models.Shortcut.tab_id == tab.id).count()
        t_resp = schemas.TabResponse(
            id=tab.id,
            name=tab.name,
            icon=tab.icon,
            color=tab.color,
            description=tab.description,
            sort_order=tab.sort_order,
            is_favorite=tab.is_favorite,
            is_pinned=tab.is_pinned,
            created_at=tab.created_at,
            updated_at=tab.updated_at,
            labels=labels_resp,
            shortcuts_count=shortcuts_cnt
        )
        result.append(t_resp)
    return result

@router.post("", response_model=schemas.TabResponse)
def create_tab(tab_in: schemas.TabCreate, db: Session = Depends(get_db)):
    tab = models.Tab(**tab_in.model_dump())
    db.add(tab)
    db.commit()
    db.refresh(tab)
    
    log_activity(db, "added", "tab", tab.id, tab.name, f"Created tab '{tab.name}'")
    db.commit()
    
    return schemas.TabResponse(
        id=tab.id,
        name=tab.name,
        icon=tab.icon,
        color=tab.color,
        description=tab.description,
        sort_order=tab.sort_order,
        is_favorite=tab.is_favorite,
        is_pinned=tab.is_pinned,
        created_at=tab.created_at,
        updated_at=tab.updated_at,
        labels=[],
        shortcuts_count=0
    )

@router.put("/{tab_id}", response_model=schemas.TabResponse)
def update_tab(tab_id: str, tab_in: schemas.TabUpdate, db: Session = Depends(get_db)):
    tab = db.query(models.Tab).filter(models.Tab.id == tab_id).first()
    if not tab:
        raise HTTPException(status_code=404, detail="Tab not found")
    
    update_data = tab_in.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(tab, field, val)
        
    db.commit()
    db.refresh(tab)
    
    log_activity(db, "edited", "tab", tab.id, tab.name, f"Updated tab '{tab.name}'")
    db.commit()
    
    return schemas.TabResponse(
        id=tab.id,
        name=tab.name,
        icon=tab.icon,
        color=tab.color,
        description=tab.description,
        sort_order=tab.sort_order,
        is_favorite=tab.is_favorite,
        is_pinned=tab.is_pinned,
        created_at=tab.created_at,
        updated_at=tab.updated_at,
        labels=[schemas.LabelResponse.model_validate(l) for l in tab.labels],
        shortcuts_count=len(tab.shortcuts)
    )

@router.post("/{tab_id}/duplicate", response_model=schemas.TabResponse)
def duplicate_tab(tab_id: str, db: Session = Depends(get_db)):
    orig_tab = db.query(models.Tab).filter(models.Tab.id == tab_id).first()
    if not orig_tab:
        raise HTTPException(status_code=404, detail="Tab not found")
    
    new_tab = models.Tab(
        name=f"{orig_tab.name} (Copy)",
        icon=orig_tab.icon,
        color=orig_tab.color,
        description=orig_tab.description,
        sort_order=orig_tab.sort_order + 1
    )
    db.add(new_tab)
    db.flush()
    
    # Duplicate labels & shortcuts
    label_map = {}
    for l in orig_tab.labels:
        new_lbl = models.Label(
            tab_id=new_tab.id,
            name=l.name,
            icon=l.icon,
            color=l.color,
            description=l.description,
            sort_order=l.sort_order
        )
        db.add(new_lbl)
        db.flush()
        label_map[l.id] = new_lbl.id
        
    for s in orig_tab.shortcuts:
        new_s = models.Shortcut(
            tab_id=new_tab.id,
            label_id=label_map.get(s.label_id),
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
    db.refresh(new_tab)
    
    log_activity(db, "added", "tab", new_tab.id, new_tab.name, f"Duplicated tab '{orig_tab.name}'")
    db.commit()
    
    return schemas.TabResponse(
        id=new_tab.id,
        name=new_tab.name,
        icon=new_tab.icon,
        color=new_tab.color,
        description=new_tab.description,
        sort_order=new_tab.sort_order,
        is_favorite=new_tab.is_favorite,
        is_pinned=new_tab.is_pinned,
        created_at=new_tab.created_at,
        updated_at=new_tab.updated_at,
        labels=[schemas.LabelResponse.model_validate(l) for l in new_tab.labels],
        shortcuts_count=len(new_tab.shortcuts)
    )

@router.delete("/{tab_id}")
def delete_tab(tab_id: str, db: Session = Depends(get_db)):
    tab = db.query(models.Tab).filter(models.Tab.id == tab_id).first()
    if not tab:
        raise HTTPException(status_code=404, detail="Tab not found")
    
    # Package tab state into TrashItem for full restore capability
    tab_data = {
        "tab": {
            "id": tab.id,
            "name": tab.name,
            "icon": tab.icon,
            "color": tab.color,
            "description": tab.description,
            "sort_order": tab.sort_order,
            "is_favorite": tab.is_favorite,
            "is_pinned": tab.is_pinned
        },
        "labels": [
            {
                "id": l.id,
                "name": l.name,
                "icon": l.icon,
                "color": l.color,
                "description": l.description,
                "sort_order": l.sort_order
            } for l in tab.labels
        ],
        "shortcuts": [
            {
                "id": s.id,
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
            } for s in tab.shortcuts
        ]
    }
    
    trash = models.TrashItem(
        item_type="tab",
        title=tab.name,
        original_data=json.dumps(tab_data)
    )
    db.add(trash)
    
    log_activity(db, "deleted", "tab", tab.id, tab.name, f"Moved tab '{tab.name}' to Trash")
    
    db.delete(tab)
    db.commit()
    
    return {"message": f"Tab '{tab.name}' moved to Trash", "trash_id": trash.id}

@router.post("/reorder")
def reorder_tabs(items: List[schemas.ReorderItem], db: Session = Depends(get_db)):
    for item in items:
        db.query(models.Tab).filter(models.Tab.id == item.id).update({"sort_order": item.sort_order})
    db.commit()
    return {"status": "ok"}
