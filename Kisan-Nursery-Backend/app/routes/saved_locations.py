from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.database.database import SessionLocal
from app.models.saved_location import SavedLocation

router = APIRouter(prefix="/api/saved-locations", tags=["Saved Locations"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class SavedLocationCreate(BaseModel):
    user_id: int
    title: str
    address: str
    taluka: Optional[str] = "Dindori"
    district: Optional[str] = "Nashik"
    state: Optional[str] = "Maharashtra"
    pincode: Optional[str] = "422206"
    is_default: Optional[bool] = False

@router.get("/user/{user_id}")
def get_user_locations(user_id: int, db: Session = Depends(get_db)):
    locs = db.query(SavedLocation).filter(SavedLocation.user_id == user_id).order_by(SavedLocation.created_at.desc()).all()
    return [
        {
            "id": l.id,
            "title": l.title,
            "address": l.address,
            "taluka": l.taluka,
            "district": l.district,
            "state": l.state,
            "pincode": l.pincode,
            "is_default": l.is_default
        }
        for l in locs
    ]

@router.post("")
def add_saved_location(request: SavedLocationCreate, db: Session = Depends(get_db)):
    if request.is_default:
        db.query(SavedLocation).filter(SavedLocation.user_id == request.user_id).update({"is_default": False})
    
    loc = SavedLocation(
        user_id=request.user_id,
        title=request.title,
        address=request.address,
        taluka=request.taluka or "Dindori",
        district=request.district or "Nashik",
        state=request.state or "Maharashtra",
        pincode=request.pincode or "422206",
        is_default=request.is_default or False
    )
    db.add(loc)
    db.commit()
    db.refresh(loc)
    return {
        "success": True,
        "message": "Farm location saved successfully",
        "location": {
            "id": loc.id,
            "title": loc.title,
            "address": loc.address,
            "taluka": loc.taluka,
            "district": loc.district,
            "state": loc.state,
            "pincode": loc.pincode,
            "is_default": loc.is_default
        }
    }

@router.delete("/{location_id}")
def delete_location(location_id: int, db: Session = Depends(get_db)):
    loc = db.query(SavedLocation).filter(SavedLocation.id == location_id).first()
    if not loc:
        raise HTTPException(status_code=404, detail="Location not found")
    db.delete(loc)
    db.commit()
    return {"success": True, "message": "Location deleted"}
