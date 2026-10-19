from pydantic import BaseModel
from typing import Optional, Union

class OrderCreateRequest(BaseModel):
    user_id: int
    nursery_id: Optional[Union[str, int]] = None
    crop_name: str
    variety: str
    quantity: int
    price_per_unit: float
    total_amount: float
    delivery_address: str
    delivery_district: Optional[str] = "Nashik"
    contact_phone: str
    status: Optional[str] = "New Order"
    expected_delivery: Optional[str] = "Tomorrow, 2:00 PM"

class OrderStatusUpdateRequest(BaseModel):
    status: str
    tracking_number: Optional[str] = None


