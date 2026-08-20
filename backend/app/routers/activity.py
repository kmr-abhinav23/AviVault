from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/api/activity", tags=["activity"])

@router.get("", response_model=List[schemas.ActivityLogResponse])
def get_activity_log(limit: int = 50, db: Session = Depends(get_db)):
    return db.query(models.ActivityLog).order_by(models.ActivityLog.timestamp.desc()).limit(limit).all()

@router.post("/clear")
def clear_activity_log(db: Session = Depends(get_db)):
    count = db.query(models.ActivityLog).delete()
    db.commit()
    return {"message": f"Cleared {count} activity log entries"}
