from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime, Text
from datetime import datetime
from app.database.database import Base

class Nursery(Base):
    __tablename__ = "nurseries"

    id = Column(String(100), primary_key=True, index=True)
    nursery_id = Column(String(100), nullable=True)
    name = Column(String(150), nullable=False)
    nursery_name = Column(String(150), nullable=True)
    mobile = Column(String(20), nullable=True)
    name_mr = Column(String(150), nullable=True) # Marathi name
    name_hi = Column(String(150), nullable=True) # Hindi name
    owner_name = Column(String(100), nullable=False)
    license_no = Column(String(100), unique=True, nullable=True)
    phone = Column(String(20), nullable=False)
    email = Column(String(150), nullable=True)
    address = Column(Text, nullable=False)
    district = Column(String(100), index=True, nullable=False)
    state = Column(String(100), default="Maharashtra")
    pincode = Column(String(10), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    rating = Column(Float, default=4.8)
    review_count = Column(Integer, default=124)
    is_verified = Column(Boolean, default=True)
    audit_badge = Column(String(100), default="Govt. Audited & ICAR Certified")
    total_saplings_available = Column(Integer, default=50000)
    speciality = Column(String(200), default="Tissue Culture & Grafted Fruit Plants")
    image_url = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
