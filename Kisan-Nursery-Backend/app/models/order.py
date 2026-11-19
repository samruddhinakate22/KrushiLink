from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey
from datetime import datetime
from app.database.database import Base

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    order_number = Column(String(50), unique=True, index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    farmer_name = Column(String(100), nullable=True)
    nursery_id = Column(String(100), ForeignKey("nurseries.id"), nullable=True)
    crop_name = Column(String(100), nullable=False)
    variety = Column(String(100), nullable=False)
    quantity = Column(Integer, nullable=False)
    price_per_unit = Column(Float, nullable=False)
    total_amount = Column(Float, nullable=False)
    advance_escrow_paid = Column(Float, default=0.0)
    status = Column(String(50), default="Confirmed") # Confirmed, Dispatch Ready, In Transit, Delivered, Cancelled
    delivery_address = Column(Text, nullable=False)
    delivery_district = Column(String(100), default="Nashik")
    contact_phone = Column(String(20), nullable=False)
    tracking_number = Column(String(50), nullable=True)
    transit_temperature = Column(String(50), default="24°C Optimal")
    expected_delivery = Column(String(50), default="2-4 Days")
    created_at = Column(DateTime, default=datetime.utcnow)
    placed_at = Column(String(100), nullable=True)
    delivered_at = Column(String(100), nullable=True)
    payment_method = Column(String(50), default="Razorpay", nullable=True)
    payment_id = Column(String(100), nullable=True)
    razorpay_order_id = Column(String(100), nullable=True)
