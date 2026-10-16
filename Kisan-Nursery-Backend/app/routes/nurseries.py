from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.database import SessionLocal
from app.models.nursery import Nursery
from app.models.crop import Crop
from app.models.review import Review

router = APIRouter(prefix="/api/nurseries", tags=["Nurseries"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("")
def list_nurseries(
    district: Optional[str] = None,
    search: Optional[str] = None,
    verified_only: bool = False,
    db: Session = Depends(get_db)
):
    query = db.query(Nursery)
    if search:
        query = query.filter(
            (Nursery.name.ilike(f"%{search}%")) |
            (Nursery.speciality.ilike(f"%{search}%")) |
            (Nursery.district.ilike(f"%{search}%"))
        )
    if verified_only:
        query = query.filter(Nursery.is_verified == True)
        
    if district and district.lower() != "all":
        district_query = query.filter(Nursery.district.ilike(f"%{district}%"))
        results = district_query.order_by(Nursery.rating.desc()).all()
        # Fallback to all nurseries if current district has no registered nurseries
        nurseries = results if results else query.order_by(Nursery.rating.desc()).all()
    else:
        nurseries = query.order_by(Nursery.rating.desc()).all()
    
    return [
        {
            "id": n.id,
            "name": n.name,
            "name_mr": n.name_mr,
            "name_hi": n.name_hi,
            "owner_name": n.owner_name,
            "license_no": n.license_no,
            "phone": n.phone,
            "email": n.email,
            "address": n.address,
            "district": n.district,
            "state": n.state,
            "pincode": n.pincode,
            "rating": n.rating,
            "review_count": n.review_count,
            "is_verified": n.is_verified,
            "audit_badge": n.audit_badge,
            "total_saplings_available": n.total_saplings_available,
            "speciality": n.speciality,
            "image_url": n.image_url
        }
        for n in nurseries
    ]

@router.get("/{nursery_id}")
def get_nursery_details(nursery_id: str, db: Session = Depends(get_db)):
    nursery = db.query(Nursery).filter(Nursery.id == str(nursery_id)).first()
    if not nursery:
        raise HTTPException(status_code=404, detail="Nursery not found")
    
    crops = db.query(Crop).filter(Crop.nursery_id == str(nursery_id)).all()
    reviews = db.query(Review).filter(Review.nursery_id == str(nursery_id)).all()
    
    return {
        "nursery": {
            "id": nursery.id,
            "name": nursery.name,
            "name_mr": nursery.name_mr,
            "name_hi": nursery.name_hi,
            "owner_name": nursery.owner_name,
            "license_no": nursery.license_no,
            "phone": nursery.phone,
            "email": nursery.email,
            "address": nursery.address,
            "district": nursery.district,
            "state": nursery.state,
            "rating": nursery.rating,
            "review_count": nursery.review_count,
            "is_verified": nursery.is_verified,
            "audit_badge": nursery.audit_badge,
            "total_saplings_available": nursery.total_saplings_available,
            "speciality": nursery.speciality,
            "image_url": nursery.image_url
        },
        "crops": [
            {
                "id": c.id,
                "name": c.name,
                "name_mr": c.name_mr,
                "variety": c.variety,
                "category": c.category,
                "price_per_plant": c.price_per_plant,
                "available_quantity": c.available_quantity,
                "root_health_grade": c.root_health_grade,
                "age_months": c.age_months,
                "soil_compatibility": c.soil_compatibility,
                "is_certified": c.is_certified,
                "image_url": c.image_url
            }
            for c in crops
        ],
        "reviews": [
            {
                "id": r.id,
                "farmer_name": r.farmer_name,
                "farmer_district": r.farmer_district,
                "rating": r.rating,
                "comment": r.comment,
                "crop_bought": r.crop_bought
            }
            for r in reviews
        ]
    }
