import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PROJECT_NAME: str = os.getenv("PROJECT_NAME", "KrushiLink")
    VERSION: str = "2.4.0"
    SMTP_FROM_NAME: str = os.getenv("SMTP_FROM_NAME", "KrushiLink")
    
    # Secrets & Config from .env
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./kisan_nursery.db")
    GOOGLE_MAPS_API_KEY: str = os.getenv("GOOGLE_MAPS_API_KEY", "")
    
    # SMTP Email Configuration
    SMTP_HOST: str = os.getenv("SMTP_HOST", "smtp.gmail.com")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", 587))
    SMTP_USERNAME: str = os.getenv("SMTP_USERNAME", "omsalokhe2004@gmail.com")
    SMTP_PASSWORD: str = os.getenv("SMTP_PASSWORD", "vfhgnjtsniezagng")
    SMTP_FROM_EMAIL: str = os.getenv("SMTP_FROM_EMAIL", "omsalokhe2004@gmail.com")
    
    BACKEND_URL: str = os.getenv("BACKEND_URL", "http://127.0.0.1:8000")
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:3000")
    
    # Admin Credentials
    ADMIN_EMAIL: str = os.getenv("ADMIN_EMAIL", "Admin@gmail.com")
    ADMIN_PASSWORD: str = os.getenv("ADMIN_PASSWORD", "AdmiN@123")
    
    # Security
    OTP_EXPIRY_MINUTES: int = 10

settings = Settings()
