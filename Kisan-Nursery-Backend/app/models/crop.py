from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.database import Base

class Crop(Base):
    __tablename__ = "crops"

    crop_id = Column(Integer, primary_key=True, index=True)
    id = Column(Integer, nullable=True)
    crop_name = Column(String(100), nullable=True)
    nursery_id = Column(String(100), ForeignKey("nurseries.id"), nullable=True)
    name = Column(String(100), nullable=False) # e.g. Pomegranate, Mango, Custard Apple, Guava, Citrus
    name_mr = Column(String(100), nullable=True) # e.g. डाळिंब, आंबा, सीताफळ, पेरू
    variety = Column(String(100), nullable=False) # e.g. Bhagwa, Kesar, Balanagar, Sardar L-49
    category = Column(String(50), default="Fruit Crop") # Fruit Crop, Vegetable, Forestry, Cash Crop
    price_per_plant = Column(Float, nullable=False) # in INR
    discount_price = Column(Float, nullable=True)
    available_quantity = Column(Integer, default=5000)
    min_order_qty = Column(Integer, default=50)
    root_health_grade = Column(String(50), default="Grade A+ Root-Hardened")
    age_months = Column(Integer, default=8)
    soil_compatibility = Column(String(150), default="Black Cotton, Well-drained Loamy")
    season = Column(String(100), default="Kharif & Rabi 2025")
    climate_fit = Column(String(150), default="Arid & Semi-Arid Soil Matched")
    description = Column(Text, nullable=True)
    is_certified = Column(Boolean, default=True)
    image_url = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
