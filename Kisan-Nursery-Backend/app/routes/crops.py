from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database.database import SessionLocal
from app.models.crop import Crop
from app.models.nursery import Nursery
from app.schemas.crop_schema import CropCreateRequest, CropStockUpdateRequest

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

@router.post("")
def create_crop_product(request: CropCreateRequest, db: Session = Depends(get_db)):
    """
    Creates a new agri product or sapling directly in the SQLite database.
    """
    new_crop = Crop(
        crop_name=request.name,
        name=request.name,
        name_mr=request.name_mr or request.name,
        variety=request.variety,
        category=request.category or "Fertilizers & Micronutrients",
        price_per_plant=request.price_per_plant,
        discount_price=request.discount_price or request.price_per_plant,
        available_quantity=request.available_quantity if request.available_quantity is not None else 100,
        min_order_qty=request.min_order_qty or 1,
        root_health_grade=request.root_health_grade or "Grade A+ Certified",
        age_months=request.age_months or 1,
        soil_compatibility=request.soil_compatibility or "All Soil Types",
        season=request.season or "All Season",
        climate_fit=request.climate_fit or "MahaAgri Tested",
        description=request.description or "",
        is_certified=request.is_certified if request.is_certified is not None else True,
        image_url=request.image_url or "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80",
        nursery_id=request.nursery_id
    )
    db.add(new_crop)
    db.commit()
    db.refresh(new_crop)
    if not new_crop.id and new_crop.crop_id:
        new_crop.id = new_crop.crop_id
        db.commit()
    return {
        "success": True,
        "message": f"Product '{new_crop.name}' registered successfully!",
        "crop": {
            "id": new_crop.id or new_crop.crop_id,
            "name": new_crop.name,

            "variety": new_crop.variety,
            "category": new_crop.category,
            "price_per_plant": new_crop.price_per_plant,
            "available_quantity": new_crop.available_quantity,
            "is_certified": new_crop.is_certified,
            "image_url": new_crop.image_url
        }
    }

@router.patch("/{crop_id}/stock")
def update_crop_stock(crop_id: int, request: CropStockUpdateRequest, db: Session = Depends(get_db)):
    """
    Real-time stock adjustment with Negative Stock Prevention.
    """
    crop = db.query(Crop).filter((Crop.id == crop_id) | (Crop.crop_id == crop_id)).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Product not found")

    current_qty = crop.available_quantity or 0

    if request.adjustment_type == "add":
        new_qty = current_qty + request.quantity
    elif request.adjustment_type == "reduce":
        if current_qty < request.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Negative Stock Prevention Rule: Cannot reduce by {request.quantity} units. Current stock is only {current_qty} units."
            )
        new_qty = current_qty - request.quantity
    else: # "set"
        if request.quantity < 0:
            raise HTTPException(status_code=400, detail="Stock cannot be negative.")
        new_qty = request.quantity

    crop.available_quantity = new_qty
    db.commit()
    db.refresh(crop)

    return {
        "success": True,
        "message": f"Stock for {crop.name} updated to {crop.available_quantity} units in real time.",
        "crop_id": crop.id or crop.crop_id,
        "available_quantity": crop.available_quantity,
        "reason": request.reason,
        "batch_ref": request.batch_ref
    }

@router.patch("/{crop_id}/toggle-active")
def toggle_crop_active(crop_id: int, db: Session = Depends(get_db)):
    """
    Toggles product active live state in real time.
    """
    crop = db.query(Crop).filter((Crop.id == crop_id) | (Crop.crop_id == crop_id)).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Product not found")

    crop.is_certified = not bool(crop.is_certified)
    db.commit()
    db.refresh(crop)

    return {
        "success": True,
        "crop_id": crop.id or crop.crop_id,
        "is_active": crop.is_certified,
        "message": f"Product status set to {'Active Live' if crop.is_certified else 'Paused'}"
    }

@router.delete("/{crop_id}")
def delete_crop_product(crop_id: int, db: Session = Depends(get_db)):
    """
    Deletes product from SQLite database.
    """
    crop = db.query(Crop).filter((Crop.id == crop_id) | (Crop.crop_id == crop_id)).first()
    if not crop:
        raise HTTPException(status_code=404, detail="Product not found")

    db.delete(crop)
    db.commit()

    return {
        "success": True,
        "message": f"Product #{crop_id} removed from catalog."
    }

