from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey
from datetime import datetime
from app.database.database import Base

class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    nursery_id = Column(String(100), ForeignKey("nurseries.id"), nullable=False)
    farmer_name = Column(String(100), nullable=False)
    farmer_district = Column(String(100), default="Nashik")
    rating = Column(Float, default=5.0)
    comment = Column(Text, nullable=False)
    crop_bought = Column(String(100), default="Bhagwa Pomegranate")
    created_at = Column(DateTime, default=datetime.utcnow)
