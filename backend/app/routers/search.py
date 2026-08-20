import json
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Dict, Any

from app.database import get_db
from app import models
from app.crypto import decrypt_text

router = APIRouter(prefix="/api/search", tags=["search"])

@router.get("")
def global_search(q: str = Query("", min_length=1), db: Session = Depends(get_db)) -> Dict[str, Any]:
    query_str = q.lower().strip()
    if not query_str:
        return {"tabs": [], "labels": [], "shortcuts": [], "notes": []}

    # 1. Search Tabs
    tabs = db.query(models.Tab).filter(
        models.Tab.name.ilike(f"%{query_str}%") | models.Tab.description.ilike(f"%{query_str}%")
    ).limit(10).all()

    tabs_res = [{
        "id": t.id,
        "type": "tab",
        "title": t.name,
        "subtitle": t.description or "Tab",
        "icon": t.icon,
        "color": t.color
    } for t in tabs]

    # 2. Search Labels
    labels = db.query(models.Label).filter(
        models.Label.name.ilike(f"%{query_str}%") | models.Label.description.ilike(f"%{query_str}%")
    ).limit(10).all()

    labels_res = [{
        "id": l.id,
        "tab_id": l.tab_id,
        "type": "label",
        "title": l.name,
        "subtitle": l.description or "Label",
        "icon": l.icon,
        "color": l.color
    } for l in labels]

    # 3. Search Shortcuts (by name, description, tags, URLs, credentials, custom fields)
    all_shortcuts = db.query(models.Shortcut).all()
    matched_shortcuts = []

    for s in all_shortcuts:
        match = False
        matched_reason = "Shortcut"

        if query_str in s.name.lower():
            match = True
            matched_reason = "Name match"
        elif s.description and query_str in s.description.lower():
            match = True
            matched_reason = "Description match"
        elif s.tags and query_str in s.tags.lower():
            match = True
            matched_reason = "Tag match"
        else:
            # Check URLs
            for u in s.urls:
                if query_str in u.title.lower() or query_str in u.url.lower():
                    match = True
                    matched_reason = f"URL match: {u.title}"
                    break
            # Check Credentials if not matched yet
            if not match and s.credentials:
                c = s.credentials
                if (c.account_name and query_str in c.account_name.lower()) or \
                   (c.username and query_str in c.username.lower()) or \
                   (c.email and query_str in c.email.lower()):
                    match = True
                    matched_reason = "Credential match"
            # Check Custom Fields
            if not match:
                for cf in s.custom_fields:
                    val = decrypt_text(cf.field_value) if cf.is_secret else cf.field_value
                    if query_str in cf.field_name.lower() or (val and query_str in val.lower()):
                        match = True
                        matched_reason = f"Field match: {cf.field_name}"
                        break

        if match:
            primary_url = next((u.url for u in s.urls if u.is_primary), s.urls[0].url if s.urls else None)
            matched_shortcuts.append({
                "id": s.id,
                "tab_id": s.tab_id,
                "label_id": s.label_id,
                "type": "shortcut",
                "title": s.name,
                "subtitle": primary_url or s.description or matched_reason,
                "icon": s.icon,
                "color": s.color,
                "url": primary_url
            })

    # 4. Search Secure Notes
    all_notes = db.query(models.SecureNote).all()
    matched_notes = []

    for n in all_notes:
        match = False
        if query_str in n.title.lower():
            match = True
        elif n.description and query_str in n.description.lower():
            match = True
        elif n.tags and query_str in n.tags.lower():
            match = True
        else:
            content_plain = decrypt_text(n.content_encrypted)
            if content_plain and query_str in content_plain.lower():
                match = True

        if match:
            matched_notes.append({
                "id": n.id,
                "type": "note",
                "title": n.title,
                "subtitle": n.description or "Secure Note",
                "icon": n.icon,
                "color": n.color
            })

    return {
        "tabs": tabs_res,
        "labels": labels_res,
        "shortcuts": matched_shortcuts[:25],
        "notes": matched_notes[:15]
    }
