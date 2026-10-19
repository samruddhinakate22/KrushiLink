from pydantic import BaseModel
from typing import Optional

class CropCreateRequest(BaseModel):
    name: str
    name_mr: Optional[str] = None
    variety: str
    category: Optional[str] = "Fertilizers & Micronutrients"
    price_per_plant: float
    discount_price: Optional[float] = None
    available_quantity: Optional[int] = 100
    min_order_qty: Optional[int] = 1
    root_health_grade: Optional[str] = "Grade A+ Certified"
    age_months: Optional[int] = 1
    soil_compatibility: Optional[str] = "All Soil Types"
    season: Optional[str] = "All Season"
    climate_fit: Optional[str] = "MahaAgri Tested"
    description: Optional[str] = None
    is_certified: Optional[bool] = True
    image_url: Optional[str] = None
    nursery_id: Optional[str] = None

class CropStockUpdateRequest(BaseModel):
    quantity: int
    adjustment_type: Optional[str] = "set" # "set", "add", "reduce"
    reason: Optional[str] = "Stock update"
    batch_ref: Optional[str] = None
