from pydantic import BaseModel
from typing import Optional, Union

class OrderCreateRequest(BaseModel):
    user_id: int
    farmer_name: Optional[str] = None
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
    placed_at: Optional[str] = None
    delivered_at: Optional[str] = None
    payment_method: Optional[str] = "Razorpay"
    payment_id: Optional[str] = None
    razorpay_order_id: Optional[str] = None

class OrderStatusUpdateRequest(BaseModel):
    status: str
    tracking_number: Optional[str] = None
    delivered_at: Optional[str] = None


