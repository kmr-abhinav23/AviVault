import json
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Dict, Any

from app.database import get_db
from app import models

router = APIRouter(prefix="/api/settings", tags=["settings"])

DEFAULT_SETTINGS = {
    "theme": "system",  # 'light', 'dark', 'system'
    "layout_mode": "grid",  # 'grid', 'list', 'compact'
    "default_tab": "dashboard",
    "confirm_destructive": True,
    "widgets": {
        "favorites": True,
        "pinned": True,
        "recent": True,
        "quick_actions": True,
        "stats": True,
        "activity": True
    }
}

@router.get("")
def get_settings(db: Session = Depends(get_db)) -> Dict[str, Any]:
    settings = db.query(models.Setting).all()
    res = DEFAULT_SETTINGS.copy()
    for s in settings:
        try:
            res[s.key] = json.loads(s.value)
        except Exception:
            res[s.key] = s.value
    return res

@router.post("")
def update_settings(payload: Dict[str, Any], db: Session = Depends(get_db)):
    for key, val in payload.items():
        st = db.query(models.Setting).filter(models.Setting.key == key).first()
        val_str = json.dumps(val) if not isinstance(val, str) else val
        if st:
            st.value = val_str
        else:
            db.add(models.Setting(key=key, value=val_str))
    db.commit()
    return {"status": "ok"}
