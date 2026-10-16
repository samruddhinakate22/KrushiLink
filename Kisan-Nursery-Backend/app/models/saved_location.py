from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from datetime import datetime
from app.database.database import Base

class SavedLocation(Base):
    __tablename__ = "saved_locations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(100), default="Main Farm") # e.g. "Main Farm - Nashik", "Orchard 2"
    address = Column(String(255), nullable=False)
    taluka = Column(String(100), default="Dindori")
    district = Column(String(100), default="Nashik")
    state = Column(String(100), default="Maharashtra")
    pincode = Column(String(10), default="422206")
    is_default = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
