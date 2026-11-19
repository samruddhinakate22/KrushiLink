from pydantic import BaseModel, Field
from typing import Optional

class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2)
    phone: Optional[str] = None
    email: str = Field(..., description="Compulsory registered personal email address")
    password: str = Field(..., min_length=8)
    role: Optional[str] = "farmer" # farmer or seller
    state: Optional[str] = "Maharashtra"
    district: Optional[str] = "Nashik"
    village_taluka: Optional[str] = ""
    pincode: Optional[str] = ""
    farm_size_acres: Optional[float] = None
    primary_crops: Optional[str] = None
    business_name: Optional[str] = ""
    license_no: Optional[str] = ""
    address: Optional[str] = ""
    product_categories: Optional[str] = ""
    banner_url: Optional[str] = None
    document_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    language: Optional[str] = "mr"

class ForgotPasswordRequest(BaseModel):
    email: str = Field(..., description="Registered normal email address")

class VerifyResetOtpRequest(BaseModel):
    email: str = Field(..., description="Registered normal email address")
    otp: str = Field(..., min_length=4, max_length=6)

class ResetPasswordRequest(BaseModel):
    email: str = Field(..., description="Registered normal email address")
    otp: str = Field(..., min_length=4, max_length=6)
    new_password: str = Field(..., min_length=8)

class PasswordLoginRequest(BaseModel):
    identifier: str = Field(..., description="Phone number (10 digits) or Email address")
    password: str = Field(..., min_length=1)
    name: Optional[str] = None

class GoogleLoginRequest(BaseModel):
    email: str
    name: Optional[str] = ""
    avatar_url: Optional[str] = ""

class SendOTPRequest(BaseModel):
    identifier: str = Field(..., description="Phone number (10 digits) or valid Email address")
    type: str = Field(default="phone", description="'phone' or 'email'")

class VerifyOTPRequest(BaseModel):
    identifier: str
    otp: str = Field(..., min_length=4, max_length=6)
    name: Optional[str] = ""
    language: Optional[str] = "mr"

class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    language: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    village_taluka: Optional[str] = None
    pincode: Optional[str] = None
    farm_size_acres: Optional[float] = None
    primary_crops: Optional[str] = None
    business_name: Optional[str] = None
    license_no: Optional[str] = None
    address: Optional[str] = None
    product_categories: Optional[str] = None
    banner_url: Optional[str] = None
    document_url: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    role: Optional[str] = None
    roles: Optional[str] = None

class UploadAvatarBase64Request(BaseModel):
    user_id: int
    image_base64: str
    content_type: Optional[str] = "image/jpeg"

class UploadImageBase64Request(BaseModel):
    image_base64: Optional[str] = None
    base64_data: Optional[str] = None
    content_type: Optional[str] = "image/jpeg"
    mime_type: Optional[str] = None
    prefix: Optional[str] = "img"

