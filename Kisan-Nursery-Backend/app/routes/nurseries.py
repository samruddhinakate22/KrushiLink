from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.database import SessionLocal
from app.models.nursery import Nursery
from app.models.crop import Crop
from app.models.review import Review
from app.models.user import User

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

    # Real-time synchronization: fetch registered sellers and nurseries from users table
    user_query = db.query(User).filter(User.role.in_(["seller", "nursery", "nursery_owner"]))
    if search:
        user_query = user_query.filter(
            (User.business_name.ilike(f"%{search}%")) |
            (User.name.ilike(f"%{search}%")) |
            (User.product_categories.ilike(f"%{search}%")) |
            (User.district.ilike(f"%{search}%"))
        )
    if verified_only:
        user_query = user_query.filter(User.is_approved == True)
    if district and district.lower() != "all":
        user_district_query = user_query.filter(User.district.ilike(f"%{district}%"))
        user_results = user_district_query.all()
        sellers = user_results if user_results else user_query.all()
    else:
        sellers = user_query.all()

    existing_phones = {n.phone for n in nurseries if n.phone}
    existing_names = {n.name.strip().lower() for n in nurseries if n.name}

    combined = [
        {
            "id": n.id,
            "name": n.name,
            "name_mr": n.name_mr or n.name,
            "name_hi": n.name_hi or n.name,
            "owner_name": n.owner_name or "प्रमाणित रोपवाटिका चालक",
            "license_no": n.license_no or "LIC-KRUSHI-GOV",
            "phone": n.phone or "",
            "email": n.email or "",
            "address": n.address or f"{n.district}, महाराष्ट्र",
            "district": n.district or "Nashik",
            "state": n.state or "Maharashtra",
            "pincode": n.pincode or "422001",
            "rating": n.rating or 4.8,
            "review_count": n.review_count or 120,
            "is_verified": bool(n.is_verified),
            "audit_badge": n.audit_badge or ("महा-कृषी प्रमाणित ✓" if n.is_verified else "नोंदणीकृत रोपवाटिका"),
            "total_saplings_available": n.total_saplings_available or 10000,
            "speciality": n.speciality or "भाजीपाला प्रो-ट्रे व फळझाडे कलमे",
            "image_url": n.image_url or ""
        }
        for n in nurseries
    ]

    for s in sellers:
        s_name = (s.business_name or s.name or "").strip()
        if not s_name:
            continue
        if s.phone and s.phone in existing_phones:
            continue
        if s_name.lower() in existing_names:
            continue

        combined.append({
            "id": f"user_{s.id}",
            "name": s_name,
            "name_mr": s_name,
            "name_hi": s_name,
            "owner_name": s.name or "नोंदणीकृत विक्रेता",
            "license_no": s.license_no or f"LIC-{s.id}-KRUSHI",
            "phone": s.phone or "",
            "email": s.email or "",
            "address": s.address or f"{s.village_taluka}, {s.district}",
            "district": s.district or "Nashik",
            "state": s.state or "Maharashtra",
            "pincode": s.pincode or "422001",
            "rating": 4.8,
            "review_count": 95,
            "is_verified": bool(s.is_approved),
            "audit_badge": "शासकीय अधिकृत कृषी केंद्र" if s.is_approved else "नोंदणीकृत कृषी केंद्र",
            "total_saplings_available": 10000,
            "speciality": s.product_categories or "बियाणे, खते, औषधे व कृषी साहित्य",
            "image_url": s.banner_url or s.avatar_url or ""
        })

    return combined

@router.get("/{nursery_id}")
def get_nursery_details(nursery_id: str, db: Session = Depends(get_db)):
    nursery = db.query(Nursery).filter(Nursery.id == str(nursery_id)).first()
    
    if not nursery and (str(nursery_id).startswith("user_") or str(nursery_id).isdigit()):
        uid = int(str(nursery_id).replace("user_", ""))
        user = db.query(User).filter(User.id == uid).first()
        if user:
            nursery = Nursery(
                id=f"user_{user.id}",
                name=user.business_name or user.name,
                name_mr=user.business_name or user.name,
                owner_name=user.name,
                phone=user.phone,
                email=user.email,
                address=user.address or f"{user.village_taluka}, {user.district}",
                district=user.district or "Nashik",
                state=user.state or "Maharashtra",
                rating=4.8,
                review_count=15,
                is_verified=user.is_approved,
                audit_badge="शासकीय अधिकृत कृषी केंद्र" if user.is_approved else "पडताळणी प्रलंबित",
                speciality=user.product_categories or "बियाणे, खते व कृषी औषधे",
                image_url=user.banner_url or user.avatar_url or ""
            )

    if not nursery:
        raise HTTPException(status_code=404, detail="Nursery not found")
    
    crops = db.query(Crop).filter(Crop.nursery_id == str(nursery_id)).all()
    # Fallback to general crops if newly registered
    if not crops:
        crops = db.query(Crop).limit(6).all()
        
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
