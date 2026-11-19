from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import traceback

from app.database.database import engine, Base
from app.models import User, OTPVerification, Nursery, Crop, Order, Review, SavedLocation, Notification
from app.routes import auth, nurseries, crops, orders, recommendations, saved_locations, notifications, reviews, admin, payment, agriproducts
from app.database.seed import seed_database

from app.database.compat import ensure_compatibility

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create tables and seed default data
    ensure_compatibility()
    Base.metadata.create_all(bind=engine)
    seed_database()
    yield

app = FastAPI(
    title="KrushiLink API",
    description="KrushiLink - Real-Time Agrarian Marketplace & Verification Platform for Farmers and Certified Nurseries",
    version="2.4.0",
    lifespan=lifespan
)

# Enable CORS for Mobile & Web clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

import os
from fastapi.staticfiles import StaticFiles

# Setup permanent uploads directory
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(os.path.join(UPLOAD_DIR, "avatars"), exist_ok=True)
os.makedirs(os.path.join(UPLOAD_DIR, "images"), exist_ok=True)

# Register Static Files for permanently stored user uploads
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Register API Routers
app.include_router(auth.router)
app.include_router(nurseries.router)
app.include_router(crops.router)
app.include_router(orders.router)
app.include_router(recommendations.router)
app.include_router(saved_locations.router)
app.include_router(notifications.router)
app.include_router(reviews.router)
app.include_router(admin.router)
app.include_router(payment.router)
app.include_router(agriproducts.router)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    print(f"[KrushiLink Server Error Caught] {request.method} {request.url.path}: {exc}")
    traceback.print_exc()
    return JSONResponse(
        status_code=500,
        content={"success": False, "detail": str(exc), "error": "InternalServerError"}
    )

@app.get("/")
def root():
    return {
        "status": "online",
        "app": "KrushiLink API",
        "version": "2.4.0",
        "database": "SQLite (kisan_nursery.db) - Live Connected",
        "certified_network": "1,200+ Verified Hi-Tech Nurseries",
        "endpoints": {
            "auth": "/api/auth/register, /api/auth/login-password, /api/auth/google-login, /api/auth/send-otp, /api/auth/verify-otp",
            "nurseries": "/api/nurseries, /api/nurseries/{id}",
            "crops": "/api/crops, /api/crops/{id}",
            "orders": "/api/orders, /api/orders/user/{user_id}",
            "recommendations": "/api/recommendations/soil, /api/recommendations/ai-evaluate",
            "saved_locations": "/api/saved-locations/user/{user_id}",
            "notifications": "/api/notifications/user/{user_id}",
            "reviews": "/api/reviews/nursery/{nursery_id}"
        }
    }

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "database": "connected",
        "realtime_sync": "active"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
