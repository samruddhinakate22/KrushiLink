from sqlalchemy import Column, Integer, String, DateTime, Float, Boolean
from datetime import datetime
from app.database.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=True, default="")
    phone = Column(String(20), unique=True, index=True, nullable=True)
    email = Column(String(150), unique=True, index=True, nullable=True)
    password_hash = Column(String(255), nullable=True)
    avatar_url = Column(String(255), nullable=True)
    banner_url = Column(String(255), nullable=True) # Landscape shop banner
    document_url = Column(String(255), nullable=True) # Uploaded registration document/license
    role = Column(String(50), default="farmer") # farmer, seller, nursery_owner, admin
    roles = Column(String(100), default="farmer") # Single role or multi-role combo: e.g. farmer,nursery,seller
    language = Column(String(20), default="mr") # mr (Marathi), hi (Hindi), en (English)
    state = Column(String(100), default="Maharashtra")
    district = Column(String(100), default="Nashik")
    village_taluka = Column(String(150), default="")
    pincode = Column(String(20), default="")
    farm_size_acres = Column(Float, default=2.5)
    primary_crops = Column(String(255), default="Pomegranate, Grapes, Mango")
    business_name = Column(String(150), default="")
    license_no = Column(String(100), default="")
    address = Column(String(255), default="")
    product_categories = Column(String(255), default="")
    is_approved = Column(Boolean, default=True)
    is_otp_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
