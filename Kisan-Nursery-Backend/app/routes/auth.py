import os
import time
import uuid
import base64
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from app.database.database import SessionLocal
from app.schemas.auth_schema import (
    RegisterRequest,
    PasswordLoginRequest,
    GoogleLoginRequest,
    SendOTPRequest,
    VerifyOTPRequest,
    UpdateProfileRequest,
    UploadAvatarBase64Request,
    UploadImageBase64Request,
    ForgotPasswordRequest,
    VerifyResetOtpRequest,
    ResetPasswordRequest
)
from app.services.auth_service import (
    register_new_user,
    login_with_password,
    login_with_google,
    create_and_send_otp,
    verify_otp_and_login,
    request_password_reset,
    verify_reset_password_otp,
    reset_password
)
from app.models.user import User
from app.models.nursery import Nursery

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def format_user_dict(user: User) -> dict:
    return {
        "id": user.id,
        "name": user.name or "",
        "phone": user.phone or "",
        "email": user.email or "",
        "avatar_url": user.avatar_url or "",
        "banner_url": getattr(user, "banner_url", "") or "",
        "document_url": getattr(user, "document_url", "") or "",
        "role": user.role or "farmer",
        "roles": getattr(user, "roles", "") or user.role or "farmer",
        "language": user.language or "mr",
        "district": user.district or "Nashik",
        "state": user.state or "Maharashtra",
        "village_taluka": user.village_taluka or "",
        "pincode": user.pincode or "",
        "farm_size_acres": user.farm_size_acres,
        "primary_crops": user.primary_crops or "",
        "business_name": user.business_name or "",
        "license_no": user.license_no or "",
        "address": user.address or "",
        "product_categories": user.product_categories or "",
        "is_approved": bool(user.is_approved),
        "is_otp_verified": bool(user.is_otp_verified)
    }

@router.post("/register")
def register(request: RegisterRequest, db: Session = Depends(get_db)):
    try:
        result = register_new_user(
            db,
            name=request.name,
            phone=request.phone or "",
            email=request.email or "",
            password=request.password,
            role=request.role or "farmer",
            state=request.state or "Maharashtra",
            district=request.district or "Nashik",
            village_taluka=request.village_taluka or "",
            pincode=request.pincode or "",
            farm_size_acres=request.farm_size_acres,
            primary_crops=request.primary_crops or "",
            business_name=request.business_name or "",
            license_no=request.license_no or "",
            address=request.address or "",
            product_categories=request.product_categories or "",
            language=request.language or "mr",
            banner_url=request.banner_url or "",
            document_url=request.document_url or ""
        )
        return result
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Registration failed: {str(e)}")

@router.post("/login-password")
def login_password(request: PasswordLoginRequest, db: Session = Depends(get_db)):
    try:
        result = login_with_password(db, identifier=request.identifier, password=request.password, name=request.name)
        return result
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Login failed: {str(e)}")

@router.post("/google-login")
def google_login(request: GoogleLoginRequest, db: Session = Depends(get_db)):
    try:
        result = login_with_google(db, email=request.email, name=request.name or "", avatar_url=request.avatar_url or "")
        return result
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Google login failed: {str(e)}")

@router.post("/send-otp")
def send_otp(request: SendOTPRequest, db: Session = Depends(get_db)):
    try:
        result = create_and_send_otp(db, identifier=request.identifier, auth_type=request.type)
        return result
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to send OTP: {str(e)}")

@router.post("/verify-otp")
def verify_otp(request: VerifyOTPRequest, db: Session = Depends(get_db)):
    try:
        result = verify_otp_and_login(
            db, 
            identifier=request.identifier, 
            otp_code=request.otp, 
            name=request.name or "",
            language=request.language or "mr"
        )
        return result
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Verification failed: {str(e)}")

@router.post("/forgot-password")
def forgot_password_route(request: ForgotPasswordRequest, db: Session = Depends(get_db)):
    try:
        result = request_password_reset(db, email=request.email)
        return result
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Password reset request failed: {str(e)}")

@router.post("/verify-reset-otp")
def verify_reset_otp_route(request: VerifyResetOtpRequest, db: Session = Depends(get_db)):
    try:
        result = verify_reset_password_otp(db, email=request.email, otp=request.otp)
        return result
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"OTP verification failed: {str(e)}")

@router.post("/reset-password")
def reset_password_route(request: ResetPasswordRequest, db: Session = Depends(get_db)):
    try:
        result = reset_password(db, email=request.email, otp=request.otp, new_password=request.new_password)
        return result
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Password reset failed: {str(e)}")

@router.put("/profile/{user_id}")
def update_profile(user_id: int, request: UpdateProfileRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if request.name is not None:
        user.name = request.name.strip()
    if request.email is not None:
        user.email = request.email.strip().lower()
    if request.phone is not None:
        user.phone = request.phone.strip()
    if request.avatar_url is not None:
        user.avatar_url = request.avatar_url
    if request.language is not None:
        user.language = request.language
    if request.district is not None:
        user.district = request.district.strip()
    if request.state is not None:
        user.state = request.state.strip()
    if request.village_taluka is not None:
        user.village_taluka = request.village_taluka.strip()
    if request.pincode is not None:
        user.pincode = request.pincode.strip()
    if request.farm_size_acres is not None:
        user.farm_size_acres = request.farm_size_acres
    if request.primary_crops is not None:
        user.primary_crops = request.primary_crops.strip()
    if request.business_name is not None:
        user.business_name = request.business_name.strip()
        if user.phone:
            nursery = db.query(Nursery).filter(Nursery.phone == user.phone).first()
            if nursery:
                nursery.name = request.business_name.strip()
                nursery.name_mr = request.business_name.strip()
    if request.license_no is not None:
        user.license_no = request.license_no.strip()
    if request.address is not None:
        user.address = request.address.strip()
        if user.phone:
            nursery = db.query(Nursery).filter(Nursery.phone == user.phone).first()
            if nursery:
                nursery.address = request.address.strip()
                nursery.address_mr = request.address.strip()
    if request.product_categories is not None:
        user.product_categories = request.product_categories.strip()
    if request.banner_url is not None:
        user.banner_url = request.banner_url.strip()
        if user.phone:
            nursery = db.query(Nursery).filter(Nursery.phone == user.phone).first()
            if nursery:
                nursery.image_url = request.banner_url.strip()
    if request.document_url is not None:
        user.document_url = request.document_url.strip()
    
    # Update active role and multi-role accumulation
    if request.role is not None:
        user.role = request.role.strip()
        existing_roles = [r.strip() for r in (getattr(user, "roles", None) or user.role or "farmer").split(",") if r.strip()]
        if request.role.strip() not in existing_roles:
            existing_roles.append(request.role.strip())
        if request.roles is not None:
            for r in request.roles.split(","):
                if r.strip() and r.strip() not in existing_roles:
                    existing_roles.append(r.strip())
        user.roles = ",".join(existing_roles)
    elif request.roles is not None:
        user.roles = request.roles.strip()

    # Sync or create Nursery or Seller Store entry in database
    if (user.role in ["nursery", "nursery_owner", "seller"] or any(r in (getattr(user, "roles", "") or "") for r in ["nursery", "seller"])) and user.business_name:
        try:
            nursery = db.query(Nursery).filter((Nursery.phone == user.phone) | (Nursery.email == user.email)).first()
            if not nursery:
                prefix = "nur" if "nursery" in (user.role or "") else "shop"
                nur_id = f"{prefix}_{user.id}_{int(time.time())}"
                new_nursery = Nursery(
                    id=nur_id,
                    nursery_id=nur_id,
                    name=user.business_name.strip(),
                    nursery_name=user.business_name.strip(),
                    name_mr=user.business_name.strip(),
                    owner_name=user.name or ("Agri Store Owner" if user.role == "seller" else "Nursery Owner"),
                    phone=user.phone or "9800000000",
                    email=user.email or "",
                    license_no=user.license_no or (f"LIC-{user.id}-KRUSHI" if user.role == "seller" else f"LIC-{user.id}-NUR"),
                    address=user.address or f"{user.village_taluka}, {user.district}",
                    district=user.district or "Nashik",
                    state=user.state or "Maharashtra",
                    pincode=user.pincode or "422001",
                    image_url=user.banner_url or "",
                    latitude=getattr(request, 'latitude', None) or 19.9975,
                    longitude=getattr(request, 'longitude', None) or 73.7898,
                    speciality=user.product_categories or ("Seeds, Fertilizers & Crop Protection" if user.role == "seller" else "Tissue Culture & Grafted Fruit Plants"),
                    audit_badge="Govt. Licensed Agri-Input Store" if user.role == "seller" else "Govt. Audited & ICAR Certified",
                    is_verified=True
                )
                db.add(new_nursery)
            else:
                nursery.name = user.business_name.strip()
                nursery.name_mr = user.business_name.strip()
                if user.address:
                    nursery.address = user.address.strip()
                if user.district:
                    nursery.district = user.district.strip()
                if user.license_no:
                    nursery.license_no = user.license_no.strip()
                if user.banner_url:
                    nursery.image_url = user.banner_url.strip()
                if user.product_categories:
                    nursery.speciality = user.product_categories.strip()
                if getattr(request, 'latitude', None) is not None:
                    nursery.latitude = request.latitude
                if getattr(request, 'longitude', None) is not None:
                    nursery.longitude = request.longitude
        except Exception as sync_err:
            print("Warning: Nursery/Shop sync error in update_profile:", sync_err)

    if getattr(request, 'latitude', None) is not None and user.phone:
        nursery = db.query(Nursery).filter((Nursery.phone == user.phone) | (Nursery.email == user.email)).first()
        if nursery:
            nursery.latitude = request.latitude
    if getattr(request, 'longitude', None) is not None and user.phone:
        nursery = db.query(Nursery).filter((Nursery.phone == user.phone) | (Nursery.email == user.email)).first()
        if nursery:
            nursery.longitude = request.longitude
    
    db.commit()
    db.refresh(user)
    return {
        "success": True,
        "message": "Profile updated successfully in realtime database",
        "user": format_user_dict(user)
    }

@router.post("/profile/{user_id}/avatar-upload")
async def upload_avatar_file(user_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    ext = os.path.splitext(file.filename)[1].lower() if file.filename else ".jpg"
    if ext not in [".jpg", ".jpeg", ".png", ".webp", ".gif"]:
        ext = ".jpg"
    
    filename = f"avatar_{user_id}_{int(time.time())}_{uuid.uuid4().hex[:6]}{ext}"
    backend_root = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
    upload_dir = os.path.join(backend_root, "uploads", "avatars")
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, filename)
    
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)
    
    avatar_url = f"/uploads/avatars/{filename}"
    user.avatar_url = avatar_url
    db.commit()
    db.refresh(user)
    
    return {
        "success": True,
        "message": "Avatar uploaded and saved permanently to database",
        "avatar_url": avatar_url,
        "user": format_user_dict(user)
    }

@router.post("/profile/{user_id}/avatar-base64")
def upload_avatar_base64(user_id: int, request: UploadAvatarBase64Request, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    raw_base64 = request.image_base64
    if "," in raw_base64:
        raw_base64 = raw_base64.split(",")[1]
    
    try:
        image_data = base64.b64decode(raw_base64)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid base64 image data: {str(e)}")
    
    ext = ".jpg"
    if request.content_type and "png" in request.content_type.lower():
        ext = ".png"
    elif request.content_type and "webp" in request.content_type.lower():
        ext = ".webp"
    
    filename = f"avatar_{user_id}_{int(time.time())}_{uuid.uuid4().hex[:6]}{ext}"
    backend_root = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
    upload_dir = os.path.join(backend_root, "uploads", "avatars")
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, filename)
    
    with open(file_path, "wb") as f:
        f.write(image_data)
    
    avatar_url = f"/uploads/avatars/{filename}"
    user.avatar_url = avatar_url
    db.commit()
    db.refresh(user)
    
    return {
        "success": True,
        "message": "Avatar uploaded and saved permanently to database",
        "avatar_url": avatar_url,
        "user": format_user_dict(user)
    }

@router.post("/upload/image")
async def upload_generic_image(file: UploadFile = File(...)):
    ext = os.path.splitext(file.filename)[1].lower() if file.filename else ".jpg"
    if ext not in [".jpg", ".jpeg", ".png", ".webp", ".gif", ".pdf"]:
        ext = ".jpg"
    
    filename = f"doc_{int(time.time())}_{uuid.uuid4().hex[:6]}{ext}"
    backend_root = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
    upload_dir = os.path.join(backend_root, "uploads", "images")
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, filename)
    
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)
    
    return {
        "success": True,
        "url": f"/uploads/images/{filename}",
        "filename": filename
    }

@router.post("/upload/image-base64")
def upload_generic_image_base64(request: UploadImageBase64Request):
    raw_base64 = request.image_base64 or request.base64_data or ""
    if not raw_base64:
        raise HTTPException(status_code=400, detail="Missing base64 image data")
    if "," in raw_base64:
        raw_base64 = raw_base64.split(",")[1]
    
    try:
        image_data = base64.b64decode(raw_base64)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid base64 image data: {str(e)}")
    
    c_type = (request.content_type or request.mime_type or "image/jpeg").lower()
    ext = ".jpg"
    if "png" in c_type:
        ext = ".png"
    elif "webp" in c_type:
        ext = ".webp"
    elif "pdf" in c_type:
        ext = ".pdf"
    
    prefix = request.prefix or "img"
    filename = f"{prefix}_{int(time.time())}_{uuid.uuid4().hex[:6]}{ext}"
    backend_root = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
    upload_dir = os.path.join(backend_root, "uploads", "images")
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, filename)
    
    with open(file_path, "wb") as f:
        f.write(image_data)
    
    return {
        "success": True,
        "url": f"/uploads/images/{filename}",
        "filename": filename
    }

@router.get("/user/{user_id}")
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return format_user_dict(user)

@router.patch("/seller/{user_id}/approval")
def update_seller_approval(user_id: int, is_approved: bool, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_approved = is_approved
    db.commit()
    db.refresh(user)
    return {
        "success": True,
        "user_id": user.id,
        "is_approved": user.is_approved,
        "message": f"Seller approval status updated to {'Approved' if is_approved else 'Pending'}"
    }

