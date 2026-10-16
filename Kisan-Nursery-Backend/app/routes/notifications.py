from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.database import SessionLocal
from app.models.notification import Notification

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/user/{user_id}")
def get_user_notifications(user_id: int, db: Session = Depends(get_db)):
    notifs = db.query(Notification).filter(Notification.user_id == user_id).order_by(Notification.created_at.desc()).all()
    if not notifs:
        # Generate starter real-time notifications for the farmer
        starter1 = Notification(
            user_id=user_id,
            title="Satellite Weather Alert",
            message="Optimal planting conditions in your district for Bhagwa Pomegranate rootstocks.",
            type="weather"
        )
        starter2 = Notification(
            user_id=user_id,
            title="100% Escrow Protection Active",
            message="Your seedling advance payments are safeguarded by Kisan Escrow until doorstep arrival.",
            type="system"
        )
        db.add_all([starter1, starter2])
        db.commit()
        notifs = [starter1, starter2]

    return [
        {
            "id": n.id,
            "title": n.title,
            "message": n.message,
            "type": n.type,
            "is_read": n.is_read,
            "created_at": n.created_at.isoformat()
        }
        for n in notifs
    ]

@router.put("/mark-read/{notification_id}")
def mark_read(notification_id: int, db: Session = Depends(get_db)):
    n = db.query(Notification).filter(Notification.id == notification_id).first()
    if n:
        n.is_read = True
        db.commit()
    return {"success": True}
