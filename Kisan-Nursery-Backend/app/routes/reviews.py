from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, Union
from app.database.database import SessionLocal
from app.models.review import Review

router = APIRouter(prefix="/api/reviews", tags=["Reviews & Ratings"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class ReviewCreate(BaseModel):
    nursery_id: Union[str, int]
    farmer_name: str
    farmer_district: Optional[str] = "Nashik"
    rating: float
    comment: str
    crop_bought: Optional[str] = "Seedlings"

@router.get("/nursery/{nursery_id}")
def get_nursery_reviews(nursery_id: str, db: Session = Depends(get_db)):
    reviews = db.query(Review).filter(Review.nursery_id == str(nursery_id)).order_by(Review.created_at.desc()).all()
    return [
        {
            "id": r.id,
            "farmer_name": r.farmer_name,
            "farmer_district": r.farmer_district,
            "rating": r.rating,
            "comment": r.comment,
            "crop_bought": r.crop_bought,
            "created_at": r.created_at.isoformat()
        }
        for r in reviews
    ]

@router.post("")
def submit_review(request: ReviewCreate, db: Session = Depends(get_db)):
    rev = Review(
        nursery_id=str(request.nursery_id),
        farmer_name=request.farmer_name,
        farmer_district=request.farmer_district or "Nashik",
        rating=request.rating,
        comment=request.comment,
        crop_bought=request.crop_bought or "Seedlings"
    )
    db.add(rev)
    db.commit()
    db.refresh(rev)
    return {
        "success": True,
        "message": "Thank you for rating your seedling experience! Review saved to database.",
        "review": {
            "id": rev.id,
            "farmer_name": rev.farmer_name,
            "rating": rev.rating,
            "comment": rev.comment,
            "created_at": rev.created_at.isoformat()
        }
    }
