import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database.database import SessionLocal
from app.models.order import Order
from app.schemas.order_schema import OrderCreateRequest

router = APIRouter(prefix="/api/orders", tags=["Orders & Bookings"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("")
def create_order(request: OrderCreateRequest, db: Session = Depends(get_db)):
    order_num = f"KL-{uuid.uuid4().hex[:5].upper()}"
    tracking_num = f"TRK-MH-{uuid.uuid4().hex[:5].upper()}"
    
    new_order = Order(
        order_number=order_num,
        user_id=request.user_id,
        nursery_id=str(request.nursery_id) if request.nursery_id is not None else None,
        crop_name=request.crop_name,
        variety=request.variety,
        quantity=request.quantity,
        price_per_unit=request.price_per_unit,
        total_amount=request.total_amount,
        advance_escrow_paid=request.total_amount, # Full payment confirmed or COD authorized
        status=request.status or "Confirmed",
        delivery_address=request.delivery_address,
        delivery_district=request.delivery_district or "Nashik",
        contact_phone=request.contact_phone,
        tracking_number=tracking_num,
        transit_temperature="22°C - 24°C Climate Monitored",
        expected_delivery=request.expected_delivery or "Tomorrow, 2:00 PM"
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    
    return {
        "success": True,
        "message": "Seedling booking confirmed with Kisan Escrow Protection!",
        "order": {
            "id": new_order.id,
            "order_number": new_order.order_number,
            "crop_name": new_order.crop_name,
            "variety": new_order.variety,
            "quantity": new_order.quantity,
            "total_amount": new_order.total_amount,
            "advance_escrow_paid": new_order.advance_escrow_paid,
            "status": new_order.status,
            "tracking_number": new_order.tracking_number,
            "delivery_address": new_order.delivery_address,
            "expected_delivery": new_order.expected_delivery,
            "created_at": new_order.created_at.isoformat()
        }
    }

@router.get("/user/{user_id}")
def get_user_orders(user_id: int, db: Session = Depends(get_db)):
    orders = db.query(Order).filter(Order.user_id == user_id).order_by(Order.created_at.desc()).all()
    return [
        {
            "id": o.id,
            "order_number": o.order_number,
            "crop_name": o.crop_name,
            "variety": o.variety,
            "quantity": o.quantity,
            "price_per_unit": o.price_per_unit,
            "total_amount": o.total_amount,
            "advance_escrow_paid": o.advance_escrow_paid,
            "status": o.status,
            "tracking_number": o.tracking_number,
            "delivery_address": o.delivery_address,
            "delivery_district": o.delivery_district,
            "transit_temperature": o.transit_temperature,
            "expected_delivery": o.expected_delivery,
            "created_at": o.created_at.isoformat()
        }
        for o in orders
    ]

@router.get("/{order_id}")
def get_order_tracking(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return {
        "id": order.id,
        "order_number": order.order_number,
        "crop_name": order.crop_name,
        "variety": order.variety,
        "quantity": order.quantity,
        "total_amount": order.total_amount,
        "status": order.status,
        "tracking_number": order.tracking_number,
        "delivery_address": order.delivery_address,
        "transit_temperature": order.transit_temperature,
        "expected_delivery": order.expected_delivery,
        "created_at": order.created_at.isoformat()
    }
