from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.database import SessionLocal
from app.models.crop import Crop
from app.models.nursery import Nursery

router = APIRouter(prefix="/api/crops", tags=["Crops & Saplings"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("")
def list_crops(
    category: Optional[str] = None,
    crop_name: Optional[str] = None,
    search: Optional[str] = None,
    district: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Crop, Nursery).outerjoin(Nursery, Crop.nursery_id == Nursery.id)
    
    if category and category.lower() != "all":
        query = query.filter(Crop.category.ilike(f"%{category}%"))
    if crop_name and crop_name.lower() != "all":
        query = query.filter(Crop.name.ilike(f"%{crop_name}%"))
    if search:
        query = query.filter(
            (Crop.name.ilike(f"%{search}%")) |
            (Crop.variety.ilike(f"%{search}%")) |
            (Crop.name_mr.ilike(f"%{search}%")) |
            (Nursery.name.ilike(f"%{search}%"))
        )
        
    if district and district.lower() != "all":
        district_query = query.filter(Nursery.district.ilike(f"%{district}%"))
        results = district_query.order_by(Crop.price_per_plant.asc()).all()
        if not results:
            # Fallback to all crops across Maharashtra so farmers always see available varieties
            results = query.order_by(Crop.price_per_plant.asc()).all()
    else:
        results = query.order_by(Crop.price_per_plant.asc()).all()
    
    return [
        {
            "id": crop.id,
            "nursery_id": crop.nursery_id or (nursery.id if nursery else "1"),
            "nursery_name": nursery.name if nursery else "KrushiLink Certified Hub",
            "nursery_district": nursery.district if nursery else "Maharashtra",
            "nursery_rating": nursery.rating if nursery else 4.8,
            "nursery_phone": nursery.phone if nursery else "1800-KRUSHI",
            "name": crop.name,
            "name_mr": crop.name_mr,
            "variety": crop.variety,
            "category": crop.category,
            "price_per_plant": crop.price_per_plant,
            "discount_price": crop.discount_price,
            "available_quantity": crop.available_quantity,
            "min_order_qty": crop.min_order_qty,
            "root_health_grade": crop.root_health_grade,
            "age_months": crop.age_months,
            "soil_compatibility": crop.soil_compatibility,
            "season": crop.season,
            "climate_fit": crop.climate_fit,
            "description": crop.description,
            "is_certified": crop.is_certified,
            "image_url": crop.image_url
        }
        for crop, nursery in results
    ]

@router.get("/{crop_id}")
def get_crop_details(crop_id: int, db: Session = Depends(get_db)):
    item = db.query(Crop, Nursery).outerjoin(Nursery, Crop.nursery_id == Nursery.id).filter(Crop.id == crop_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Crop sapling not found")
    
    crop, nursery = item
    return {
        "id": crop.id,
        "nursery_id": crop.nursery_id or (nursery.id if nursery else "1"),
        "nursery_name": nursery.name if nursery else "KrushiLink Certified Hub",
        "nursery_district": nursery.district if nursery else "Maharashtra",
        "nursery_rating": nursery.rating if nursery else 4.8,
        "nursery_phone": nursery.phone if nursery else "1800-KRUSHI",
        "nursery_address": nursery.address if nursery else "Maharashtra Agricultural Belt",
        "name": crop.name,
        "name_mr": crop.name_mr,
        "variety": crop.variety,
        "category": crop.category,
        "price_per_plant": crop.price_per_plant,
        "discount_price": crop.discount_price,
        "available_quantity": crop.available_quantity,
        "min_order_qty": crop.min_order_qty,
        "root_health_grade": crop.root_health_grade,
        "age_months": crop.age_months,
        "soil_compatibility": crop.soil_compatibility,
        "season": crop.season,
        "climate_fit": crop.climate_fit,
        "description": crop.description,
        "is_certified": crop.is_certified,
        "image_url": crop.image_url
    }
