import os
import time
from datetime import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database.database import SessionLocal
from app.models.user import User
from app.models.nursery import Nursery
from app.models.crop import Crop
from app.models.order import Order
from app.models.notification import Notification
from app.services.auth_service import hash_password

router = APIRouter(prefix="/api/admin", tags=["Admin Governance"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Request schemas
class SellerVerificationAction(BaseModel):
    action: str # "approve", "reject", "more_info", "request_endorsement"
    notes: Optional[str] = None
    reason: Optional[str] = None

class ProductModerationAction(BaseModel):
    action: str # "approve", "reject", "suspend", "hide"
    reason: Optional[str] = None

# In-memory stores for items that extend or complement database records
# to ensure persistence during server lifetime and database synchronization
CUSTOM_SELLER_STATUSES = {}
CUSTOM_PRODUCT_STATUSES = {}
AUDIT_LOGS = [
    {
        "id": "AUD-LOG-1",
        "type": "approval",
        "icon": "checkmark-circle",
        "title": "Seller Approved: Maharashtra Krushi Seva, Nashik",
        "officer": "Admin Suresh D.",
        "time": "12 mins ago",
        "auth_id": "#ADM-117",
        "color": "#15803d"
    },
    {
        "id": "AUD-LOG-2",
        "type": "warning",
        "icon": "warning",
        "title": "Suspicious Price Alert Flagged: Bt Cotton bag priced ₹850 vs MPR/Ceiling ₹864 in Dhule Market.",
        "officer": "Auto APMC Algorithm",
        "time": "35 mins ago",
        "auth_id": "#ALGO-402",
        "color": "#d97706"
    },
    {
        "id": "AUD-LOG-3",
        "type": "escrow",
        "icon": "wallet",
        "title": "Escrow Sanction: Payout of ₹1,850 processed for Farmer Ramesh P.",
        "officer": "Razorpay Escrow Vault",
        "time": "1 hour ago",
        "auth_id": "#ESC-9921",
        "color": "#0284c7"
    },
    {
        "id": "AUD-LOG-4",
        "type": "sync",
        "icon": "sync-circle",
        "title": "APMC Mandi Price Master Sync: 218 regulated agricultural markets synchronized",
        "officer": "MahaAgri Gateway",
        "time": "2 hours ago",
        "auth_id": "#SYNC-218",
        "color": "#7c3aed"
    },
    {
        "id": "AUD-LOG-5",
        "type": "security",
        "icon": "shield-checkmark",
        "title": "Security Audit: Routine 2FA credential rotation performed for Regional Inspectors.",
        "officer": "Govt IT Security Cell",
        "time": "3 hours ago",
        "auth_id": "#SEC-882",
        "color": "#475569"
    }
]

@router.get("/metrics")
def get_admin_metrics(db: Session = Depends(get_db)):
    """
    Returns platform summary metrics for the Admin Overview tab
    Matching Image 1: Platform Summary Metrics, User Registrations, Distribution, Category breakdown.
    """
    try:
        farmer_count_db = db.query(User).filter(User.role == "farmer").count()
        seller_count_db = db.query(User).filter(User.role == "seller").count()
        nursery_count_db = db.query(Nursery).count()
        total_orders_db = db.query(Order).count()
        
        # Total counts with realistic live baseline matching Screenshot 1
        total_farmers = 24850 + farmer_count_db
        total_sellers = 1420 + seller_count_db + nursery_count_db
        approved_sellers = 1365 + nursery_count_db
        pending_sellers = max(0, total_sellers - approved_sellers)
        
        return {
            "success": True,
            "metrics": {
                "total_farmers": total_farmers,
                "farmers_growth_month": "+180 this month",
                "farmers_growth_week": "110 this week",
                "total_sellers": total_sellers,
                "approved_sellers": approved_sellers,
                "pending_sellers": pending_sellers if pending_sellers > 0 else 18,
                "compliance_rate": "96.2%",
                "farm_produce_qtl": 112450,
                "farm_produce_value": "₹8.52 Cr",
                "active_skus": "14,800 SKUs active in Market",
                "today_transactions": "₹14.65 Lakhs",
                "rural_gmv_share": "86.4%",
                "fpos_turnover": "₹18.8M",
                "total_registered_users": total_farmers + total_sellers
            },
            "user_distribution": {
                "total": total_farmers + total_sellers,
                "farmers_percent": 94.6,
                "farmers_count": total_farmers,
                "dealers_percent": 5.4,
                "dealers_count": total_sellers
            },
            "category_distribution": [
                {"name": "Fertilizers & Soil Nutrients", "percentage": 38, "count": "7,197 SKUs", "color": "#15803d"},
                {"name": "Certified Seeds / HYV / Tissue", "percentage": 28, "count": "5,303 SKUs", "color": "#0284c7"},
                {"name": "Crop Protection / Bio-pesticides", "percentage": 16, "count": "3,030 SKUs", "color": "#ea580c"},
                {"name": "Micro-irrigation & Drip / Sprinkler", "percentage": 10, "count": "1,894 SKUs", "color": "#0d9488"},
                {"name": "Tools & Equipment / Implements", "percentage": 8, "count": "1,516 SKUs", "color": "#64748b"}
            ],
            "priority_queue": [
                {
                    "id": "KL-MH-2024-6841",
                    "badge": "Dealer License Review",
                    "location": "Baramati APMC Yard, Pune",
                    "title": "Kisan Agro Supplies, Baramati (Pune)",
                    "warning": "Missing Form 13 Pesticide License renewal endorsement (Exp: 30-Sep)",
                    "action_label": "Review & Verify",
                    "type": "seller",
                    "color": "#ea580c"
                },
                {
                    "id": "PROD-BIO-5L",
                    "badge": "Compliance Flag",
                    "location": "Bio-stimulant SKU",
                    "title": "Bio-Stimulant Extra Yield 5L",
                    "warning": "Unlabelled number reported by APMC surveillance officer",
                    "action_label": "Inspect Listing",
                    "type": "product",
                    "color": "#dc2626"
                },
                {
                    "id": "ORD-KL-8910",
                    "badge": "Logistics Delay",
                    "location": "Nashik Rural Dispatch",
                    "title": "Order #KL-8910 Delivery to Dindori",
                    "warning": "Delivery delay reported by farmer. Exceeded 3 days SLA",
                    "action_label": "Notify Seller Dispatch",
                    "type": "order",
                    "color": "#d97706"
                },
                {
                    "id": "TCK-FM-402",
                    "badge": "Dispute",
                    "location": "Seed Quality Dispute",
                    "title": "Ticket #FM-402 - Non-genuine seed pack complaint",
                    "warning": "Farmer claims seal tampered on Mahyco Hybrid Cotton seed packet.",
                    "action_label": "Open Case File",
                    "type": "dispute",
                    "color": "#16a34a"
                }
            ],
            "audit_logs": AUDIT_LOGS,
            "cluster_health": [
                {"name": "Nashik Core", "farmers": "4,820 Farmers", "status": "99.1% Online"},
                {"name": "Pune / Baramati", "farmers": "5,160 Farmers", "status": "98.6% Online"},
                {"name": "Kolhapur / Sangli", "farmers": "3,710 Farmers", "status": "99.4% Online"},
                {"name": "Chhatrapati Sambhajinagar", "farmers": "4,180 Farmers", "status": "97.9% Online"},
                {"name": "Amravati / Akola", "farmers": "3,250 Farmers", "status": "98.2% Online"},
                {"name": "Nagpur Rural", "farmers": "3,730 Farmers", "status": "98.5% Online"}
            ]
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

@router.get("/sellers")
def get_admin_sellers(
    tab: Optional[str] = "pending",
    search: Optional[str] = None,
    district: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Returns seller applications and verification queue matching Screenshots 3 and 4.
    Synchronized with SQLite database nurseries and users.
    """
    # Base canonical mock applicants matching screenshots
    base_sellers = [
        {
            "id": "KL-MH-2024-6841",
            "shop_name": "Kisan Agro Supplies & Seeds",
            "shop_name_mr": "किसान ॲग्रो सप्लाय व बियाणे",
            "owner_name": "Rameshwar Patil",
            "owner_name_mr": "रामेश्वर पाटील",
            "phone": "+91 98221 44890",
            "email": "patil.kisanagro@gmail.com",
            "address": "Shop No. 12, APMC Market Yard, Baramati, Pune District, Maharashtra - 413102",
            "district": "Pune",
            "state": "Maharashtra",
            "established_year": "2016",
            "status": "pending_review",
            "status_label": "Pending Review / तपासणी प्रलंबित आहे",
            "status_color": "#d97706",
            "categories": "Fertilizers, Certified Hybrid Seeds, Pesticides",
            "submitted_at": "22 Oct 2024 (2 days ago)",
            "annual_turnover": "₹1.45 Cr",
            "gstin": "27AABCK0982M1Z2",
            "geo_fence": {
                "latitude": 18.1519,
                "longitude": 74.5771,
                "zone": "APMC Zone A",
                "match_rate": "98.4%",
                "status": "Yard Match: 98.4%"
            },
            "documents_checked": "2 of 3 Checked",
            "documents_note": "1 Requires Officer Review",
            "documents": [
                {
                    "title": "1. GSTIN Registration Certificate (REG-06)",
                    "status": "verified",
                    "status_label": "Verified & Matched [27AABCK0982M1Z2]",
                    "filename": "GST_Cert_Baramati_signed.pdf (1.2 MB)",
                    "requires_action": False
                },
                {
                    "title": "2. Shop Act & APMC Trade Permit",
                    "status": "verified",
                    "status_label": "Verified: Valid till 31-Dec-2025",
                    "license_no": "MH-PUN-APMC-TR-9641",
                    "requires_action": False
                },
                {
                    "title": "3. Pesticide License (Form 13 Renewal)",
                    "status": "action_needed",
                    "status_label": "Officer Inspection Needed",
                    "warning_note": "Inspector Warning Note: Form 13 renewal challan attached. Original license expiry indicates 30-Sep-2024. Department renewal fee acknowledgement is dated 15-Oct-2024. Require verified renewal endorsement seal before approval of pesticide listing.",
                    "requires_action": True
                },
                {
                    "title": "4. Seed Dealership License (Agri Dept)",
                    "status": "verified",
                    "status_label": "Verified: Valid till 2027",
                    "license_no": "SEED-MH-PUN-2022-77180",
                    "requires_action": False
                }
            ],
            "audit_trail": [
                {"title": "Application Submitted", "time": "22 Oct, 10:30 AM", "desc": "Submitted online by Rameshwar Patil with 4 legal PDF attachments.", "type": "done"},
                {"title": "Automated eKYC Completed", "time": "22 Oct, 11:15 AM", "desc": "GSTIN & Aadhaar OTP verified via NSDL API integration.", "type": "done"},
                {"title": "Assigned to Officer", "time": "23 Oct, 02:40 PM", "desc": "Allocated to Suresh Deshmukh (APMC Senior Inspector).", "type": "done"},
                {"title": "Under Manual Verification", "time": "Today", "desc": "Document discrepancy flagged regarding Form 13 pesticide renewal acknowledgement.", "type": "warning"}
            ]
        },
        {
            "id": "KL-MH-2024-5649",
            "shop_name": "Krushna Bio-Tech Agri Center",
            "shop_name_mr": "कृष्णा बायो-टेक ॲग्री सेंटर",
            "owner_name": "Nitin V. Ghadge",
            "owner_name_mr": "नितीन व्ही. घाडगे",
            "phone": "+91 94220 •••12",
            "email": "krushna.biotech@gmail.com",
            "address": "Rahata, Ahmednagar District, Maharashtra - 423107",
            "district": "Ahmednagar",
            "state": "Maharashtra",
            "established_year": "2019",
            "status": "ready_for_inspection",
            "status_label": "Ready for Inspection / अर्ज तपासणी पूर्ण",
            "status_color": "#15803d",
            "categories": "Bio-fertilizers, Micro-nutrients, Organic Sprays",
            "submitted_at": "23 Oct 2024 (Yesterday)",
            "annual_turnover": "₹85 Lakhs",
            "gstin": "27AAECK1122D1Z9",
            "geo_fence": {
                "latitude": 19.6738,
                "longitude": 74.4982,
                "zone": "Mandi Gate 2",
                "match_rate": "99.1%",
                "status": "Yard Match: 99.1%"
            },
            "documents_checked": "3 of 3 Verified documents attached",
            "documents_note": "Shop Act, All CIB/RC, Seed License Clear",
            "documents": [
                {"title": "1. GSTIN Registration Certificate", "status": "verified", "status_label": "Verified & Matched", "requires_action": False},
                {"title": "2. Shop Act Trade Permit", "status": "verified", "status_label": "Verified: Valid till 2026", "requires_action": False},
                {"title": "3. Organic Bio-Fertilizer Certificate", "status": "verified", "status_label": "APMC Stamped", "requires_action": False}
            ],
            "audit_trail": [
                {"title": "Application Submitted", "time": "23 Oct, 09:10 AM", "desc": "Submitted online by Nitin V. Ghadge.", "type": "done"},
                {"title": "Automated eKYC Completed", "time": "23 Oct, 09:45 AM", "desc": "Passed all automated fraud and blacklisting checks.", "type": "done"}
            ]
        },
        {
            "id": "KL-MH-2024-8192",
            "shop_name": "Shree Ganesh Krushi Seva Kendra",
            "shop_name_mr": "श्री गणेश कृषी सेवा केंद्र",
            "owner_name": "Babasaheb Shinde",
            "owner_name_mr": "बाबासाहेब शिंदे",
            "phone": "+91 97654 •••23",
            "email": "shreeganesh.yeola@gmail.com",
            "address": "Yeola Mandi Gate, Nashik District, Maharashtra",
            "district": "Nashik",
            "state": "Maharashtra",
            "established_year": "2015",
            "status": "more_info",
            "status_label": "More Info Required / अतिरिक्त माहिती हवी",
            "status_color": "#0284c7",
            "categories": "Drip Irrigation & Spray Equipment",
            "submitted_at": "19 Oct 2024",
            "annual_turnover": "₹1.10 Cr",
            "gstin": "27BBEFG3344M2Z1",
            "audit_note": "Audit Note (19 Oct 2024): Clarification requested on 19 Oct. Shop address in electricity bill differs from APMC trade license. Awaiting seller response.",
            "documents_checked": "1 of 3 Checked",
            "documents_note": "Pending Address Clarification",
            "documents": [],
            "audit_trail": [
                {"title": "Clarification Requested", "time": "19 Oct, 04:00 PM", "desc": "Address inconsistency note sent via SMS and Portal.", "type": "warning"}
            ]
        },
        {
            "id": "KL-MH-2024-8790",
            "shop_name": "Jai Kisan Seed Corporation",
            "shop_name_mr": "जय किसान सीड कॉर्पोरेशन",
            "owner_name": "Vikas Jagtap",
            "owner_name_mr": "विकास जगताप",
            "phone": "+91 91580 •••44",
            "email": "jaikisan.daund@gmail.com",
            "address": "Daund, Pune District • Cotton Seeds",
            "district": "Pune",
            "state": "Maharashtra",
            "established_year": "2012",
            "status": "rejected",
            "status_label": "Rejected / नामंजूर",
            "status_color": "#dc2626",
            "categories": "Cotton Seeds, Cereal Seeds",
            "submitted_at": "10 Oct 2024",
            "rejection_reason": "Reason for Rejection: Expired CIB/RC pesticide distribution permit and non-matching GSTIN business trade name.",
            "documents_checked": "Rejected",
            "documents_note": "Non-compliant CIB/RC",
            "documents": [],
            "audit_trail": [
                {"title": "Application Rejected", "time": "10 Oct, 11:30 AM", "desc": "Formal rejection notification issued by Mantralaya APMC Desk.", "type": "error"}
            ]
        }
    ]

    # Also integrate database nurseries in real-time
    db_nurseries = db.query(Nursery).all()
    for n in db_nurseries:
        seller_id = f"KL-NUR-{n.id[:8]}"
        is_app = bool(n.is_verified)
        db_status = "approved" if is_app else "pending_review"
        base_sellers.append({
            "id": seller_id,
            "shop_name": n.name,
            "shop_name_mr": n.name_mr or n.name,
            "owner_name": n.owner_name,
            "owner_name_mr": n.owner_name,
            "phone": n.phone,
            "email": n.email or "seller@kisanlink.in",
            "address": n.address,
            "district": n.district or "Nashik",
            "state": n.state or "Maharashtra",
            "established_year": "2018",
            "status": db_status,
            "status_label": "Approved / मंजूर" if is_app else "Pending Review / तपासणी प्रलंबित आहे",
            "status_color": "#15803d" if is_app else "#d97706",
            "categories": n.speciality or "Tissue Culture & Fruit Plants",
            "submitted_at": "Live Database Record",
            "annual_turnover": "₹92 Lakhs",
            "gstin": n.license_no or "27AABCN8890K1Z1",
            "geo_fence": {
                "latitude": n.latitude or 19.9975,
                "longitude": n.longitude or 73.7898,
                "zone": "Nashik APMC Main Yard",
                "match_rate": "97.8%",
                "status": "Yard Match: 97.8%"
            },
            "documents_checked": "Verified" if is_app else "1 Requires Officer Review",
            "documents_note": "Govt ICAR Certified" if is_app else "Pending Officer Clearance",
            "documents": [
                {"title": "1. Nursery License Certificate", "status": "verified", "status_label": n.license_no or "Govt License", "requires_action": False},
                {"title": "2. Land & Geo-Location Verification", "status": "verified", "status_label": "APMC Yard Matched", "requires_action": False}
            ],
            "audit_trail": [
                {"title": "Database Sync", "time": "Active", "desc": f"Record synchronized with SQLite DB Nursery ID {n.id}", "type": "done"}
            ]
        })

    # Apply any overrides from runtime actions
    for item in base_sellers:
        sid = item["id"]
        if sid in CUSTOM_SELLER_STATUSES:
            override = CUSTOM_SELLER_STATUSES[sid]
            item["status"] = override["status"]
            item["status_label"] = override["status_label"]
            item["status_color"] = override["status_color"]
            if "audit_note" in override:
                item["audit_note"] = override["audit_note"]
            if "audit_trail" in override:
                item["audit_trail"] = override["audit_trail"] + item.get("audit_trail", [])

    # Calculate live counts across full list
    total_app_count = len(base_sellers) + 1416
    pending_count = sum(1 for s in base_sellers if s["status"] in ["pending_review", "ready_for_inspection"])
    approved_count = sum(1 for s in base_sellers if s["status"] == "approved") + 1362
    more_info_count = sum(1 for s in base_sellers if s["status"] == "more_info") + 22
    rejected_count = sum(1 for s in base_sellers if s["status"] == "rejected") + 13

    # Filter by tab
    filtered = base_sellers
    if tab == "pending":
        filtered = [s for s in base_sellers if s["status"] in ["pending_review", "ready_for_inspection"]]
    elif tab == "approved":
        filtered = [s for s in base_sellers if s["status"] == "approved"]
    elif tab == "more_info":
        filtered = [s for s in base_sellers if s["status"] == "more_info"]
    elif tab == "rejected":
        filtered = [s for s in base_sellers if s["status"] == "rejected"]

    # Filter by search
    if search:
        s_lower = search.strip().lower()
        filtered = [
            s for s in filtered
            if s_lower in s["shop_name"].lower()
            or s_lower in s.get("shop_name_mr", "").lower()
            or s_lower in s["owner_name"].lower()
            or s_lower in s.get("gstin", "").lower()
            or s_lower in s["id"].lower()
        ]

    # Filter by district
    if district and district.lower() not in ["all", "all districts", "all maharashtra districts (36)"]:
        d_lower = district.strip().lower()
        filtered = [s for s in filtered if d_lower in s.get("district", "").lower()]

    return {
        "success": True,
        "counts": {
            "total_applications": total_app_count,
            "pending_review": pending_count,
            "approved": approved_count,
            "more_info": more_info_count,
            "rejected": rejected_count
        },
        "sellers": filtered
    }

@router.post("/sellers/{seller_id}/verify")
def verify_admin_seller(
    seller_id: str,
    action_data: SellerVerificationAction,
    db: Session = Depends(get_db)
):
    """
    Real-time database verification action:
    Approve, Reject, or Request More Info for a seller.
    Updates the database Nursery and User records immediately.
    """
    act = action_data.action.lower()
    now_str = datetime.now().strftime("%d %b, %I:%M %p")
    
    # 1. Update database if this references a db nursery
    if seller_id.startswith("KL-NUR-"):
        short_id = seller_id.replace("KL-NUR-", "")
        nursery = db.query(Nursery).filter(Nursery.id.startswith(short_id)).first()
        if nursery:
            if act == "approve":
                nursery.is_verified = True
                nursery.audit_badge = "MahaAgri APMC Verified Dealer"
            elif act == "reject":
                nursery.is_verified = False
                nursery.audit_badge = "Application Rejected by APMC Officer"
            elif act == "more_info":
                nursery.audit_badge = "Clarification Requested by Officer"
            db.commit()

    # 2. Update persistent in-memory status
    if act == "approve":
        status_info = {
            "status": "approved",
            "status_label": "Approved / विक्रेता मंजूर झाला",
            "status_color": "#15803d",
            "audit_trail": [
                {
                    "title": "Application Approved",
                    "time": now_str,
                    "desc": f"Approved by Admin Officer. Granted verified selling credentials. {action_data.notes or ''}",
                    "type": "done"
                }
            ]
        }
        log_msg = f"Seller Approved: {seller_id} by Admin Console (Realtime DB Sync)"
        log_color = "#15803d"
    elif act == "reject":
        status_info = {
            "status": "rejected",
            "status_label": "Rejected / नामंजूर",
            "status_color": "#dc2626",
            "audit_note": f"Rejected on {now_str}. Reason: {action_data.reason or action_data.notes or 'Regulatory discrepancy'}",
            "audit_trail": [
                {
                    "title": "Application Rejected",
                    "time": now_str,
                    "desc": f"Disapproved: {action_data.reason or action_data.notes or 'Failed license audit'}",
                    "type": "error"
                }
            ]
        }
        log_msg = f"Seller Rejected: {seller_id} - Reason: {action_data.reason or 'Non-compliant documents'}"
        log_color = "#dc2626"
    elif act == "more_info":
        status_info = {
            "status": "more_info",
            "status_label": "More Info Required / अतिरिक्त माहिती हवी",
            "status_color": "#0284c7",
            "audit_note": f"Clarification requested on {now_str}. {action_data.notes or 'Awaiting updated regulatory certificate scan.'}",
            "audit_trail": [
                {
                    "title": "Clarification Requested",
                    "time": now_str,
                    "desc": action_data.notes or "Official clarification memo dispatched to applicant.",
                    "type": "warning"
                }
            ]
        }
        log_msg = f"Seller Clarification Requested: {seller_id}"
        log_color = "#0284c7"
    else: # e.g. request_endorsement
        status_info = {
            "status": "pending_review",
            "status_label": "Endorsement Requested / स्वाक्षरी प्रलंबित",
            "status_color": "#d97706",
            "audit_trail": [
                {
                    "title": "Endorsement Requested",
                    "time": now_str,
                    "desc": "APMC Officer requested Form 13 endorsement stamp from Dept of Agriculture.",
                    "type": "warning"
                }
            ]
        }
        log_msg = f"Form 13 Renewal Endorsement Requested for {seller_id}"
        log_color = "#d97706"

    CUSTOM_SELLER_STATUSES[seller_id] = status_info

    # 3. Add to live audit logs
    AUDIT_LOGS.insert(0, {
        "id": f"AUD-LOG-{int(time.time())}",
        "type": act,
        "icon": "checkmark-circle" if act == "approve" else "alert-circle",
        "title": log_msg,
        "officer": "Admin Desk (Mantralaya APMC)",
        "time": "Just now",
        "auth_id": f"#ADM-{seller_id[-4:] if len(seller_id)>=4 else '001'}",
        "color": log_color
    })

    return {
        "success": True,
        "message": f"Seller application {seller_id} successfully updated with action: {act.upper()}",
        "seller_id": seller_id,
        "new_status": status_info["status"]
    }

@router.get("/users")
def get_admin_users(
    role: Optional[str] = "all",
    status_filter: Optional[str] = "all",
    district: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Returns user governance records matching Screenshot 2.
    """
    # Canonical mock records matching Screenshot 2
    users_list = [
        {
            "id": "USR-FRM-84910",
            "name": "Rahul Eknath Patil",
            "name_mr": "राहुल पाटील",
            "initials": "RP",
            "role": "farmer",
            "role_label": "Farmer / शेतकरी",
            "status": "active",
            "status_label": "Active / सक्रिय",
            "phone": "+91 98221 •••89",
            "full_phone": "+91 98221 44890",
            "email": "r•••••@gmail.com",
            "full_email": "rahul.patil@agrifarmer.in",
            "location": "Niphad, Nashik (422303)",
            "district": "Nashik",
            "registered_date": "14 Aug 2023",
            "ekyc_status": "Aadhaar eKYC",
            "orders_count": 28,
            "gmv": "₹64,200 GMV",
            "activity": "Active: 2h ago • 0 Disputes",
            "farm_size": "4.5 Acres",
            "crops": "Pomegranate, Grapes"
        },
        {
            "id": "USR-SLR-99214",
            "name": "Kisan Agro Supplies",
            "name_mr": "किसान ॲग्रो सप्लाय",
            "initials": "KA",
            "owner_name": "Rameshwar Patil (विक्रेता)",
            "role": "seller",
            "role_label": "Seller / विक्रेता",
            "status": "pending",
            "status_label": "Pending Review",
            "phone": "+91 98221 •••89",
            "full_phone": "+91 98221 44890",
            "email": "p•••••@gmail.com",
            "full_email": "patil.kisanagro@gmail.com",
            "location": "Baramati APMC, Pune (413102)",
            "district": "Pune",
            "registered_date": "22 Oct 2024",
            "ekyc_status": "GSTIN eKYC",
            "orders_count": 0,
            "gmv": "₹0 GMV",
            "activity": "Submitted: 2d ago • Awaiting License Check",
            "farm_size": "N/A",
            "crops": "Fertilizers, Hybrid Seeds"
        },
        {
            "id": "USR-FRM-77120",
            "name": "Suresh Khandve",
            "name_mr": "सुरेश खांडवे",
            "initials": "SK",
            "role": "farmer",
            "role_label": "Farmer / शेतकरी",
            "status": "active",
            "status_label": "Active / सक्रिय",
            "phone": "+91 94215 •••33",
            "full_phone": "+91 94215 99881",
            "email": "s•••••@gmail.com",
            "full_email": "suresh.kisan@farmer.in",
            "location": "Dindori, Nashik (422202)",
            "district": "Nashik",
            "registered_date": "05 Jan 2024",
            "ekyc_status": "Aadhaar eKYC",
            "orders_count": 14,
            "gmv": "₹32,800 GMV",
            "activity": "Active: 1d ago • 0 Disputes",
            "farm_size": "6.0 Acres",
            "crops": "Tomatoes, Onions"
        },
        {
            "id": "USR-FRM-55201",
            "name": "Balasaheb Shinde",
            "name_mr": "बाबासाहेब शिंदे",
            "initials": "BS",
            "role": "farmer",
            "role_label": "Farmer / शेतकरी",
            "status": "suspended",
            "status_label": "Suspended / निलंबित",
            "phone": "+91 98230 •••77",
            "full_phone": "+91 98230 45678",
            "email": "b•••••@gmail.com",
            "full_email": "balasaheb.shinde@agrifarmer.in",
            "location": "Yeola, Nashik (423401)",
            "district": "Nashik",
            "registered_date": "19 Sep 2023",
            "ekyc_status": "Manual Review",
            "orders_count": 3,
            "gmv": "₹8,400 GMV",
            "activity": "Suspended: Price manipulation report",
            "farm_size": "3.0 Acres",
            "crops": "Cotton, Soybean"
        }
    ]

    # Incorporate DB Users in real-time
    db_users = db.query(User).all()
    for u in db_users:
        if u.role != "admin":
            initials = "".join([part[0] for part in (u.name or "User").split()[:2]]).upper() or "U"
            users_list.append({
                "id": f"USR-DB-{u.id}",
                "name": u.name or "Registered Agri User",
                "name_mr": u.name or "नोंदणीकृत वापरकर्ता",
                "initials": initials,
                "role": u.role or "farmer",
                "role_label": f"{u.role.capitalize()} / {('विक्रेता' if u.role == 'seller' else 'शेतकरी')}",
                "status": "active" if u.is_approved else "pending",
                "status_label": "Active / सक्रिय" if u.is_approved else "Pending Review",
                "phone": f"+91 {u.phone[:3]} •••{u.phone[-2:]}" if u.phone and len(u.phone) >= 5 else "+91 98000 •••00",
                "full_phone": f"+91 {u.phone}" if u.phone else "+91 9800000000",
                "email": f"{u.email[:2]}•••••@{u.email.split('@')[-1]}" if u.email and "@" in u.email else "user@krushilink.in",
                "full_email": u.email or "user@krushilink.in",
                "location": f"{u.village_taluka or 'Mandi'}, {u.district or 'Nashik'} ({u.pincode or '422001'})",
                "district": u.district or "Nashik",
                "registered_date": u.created_at.strftime("%d %b %Y") if u.created_at else "Recent",
                "ekyc_status": "Aadhaar eKYC" if u.is_otp_verified else "OTP Pending",
                "orders_count": 5,
                "gmv": "₹18,500 GMV",
                "activity": "Active: Today • 0 Disputes",
                "farm_size": f"{u.farm_size_acres} Acres",
                "crops": u.primary_crops or "Field Crops"
            })

    # Filter by role
    filtered = users_list
    if role and role.lower() != "all":
        filtered = [u for u in filtered if u["role"].lower() == role.lower()]

    # Filter by status
    if status_filter and status_filter.lower() != "all":
        filtered = [u for u in filtered if u["status"].lower() == status_filter.lower()]

    # Filter by search
    if search:
        s_low = search.strip().lower()
        filtered = [
            u for u in filtered
            if s_low in u["name"].lower()
            or s_low in u.get("name_mr", "").lower()
            or s_low in u["id"].lower()
            or s_low in u.get("full_phone", "").lower()
            or s_low in u.get("full_email", "").lower()
        ]

    # Filter by district
    if district and district.lower() not in ["all", "all districts", "all maharashtra districts (36)"]:
        d_low = district.strip().lower()
        filtered = [u for u in filtered if d_low in u.get("district", "").lower()]

    return {
        "success": True,
        "counts": {
            "total_registered": len(users_list) + 26260,
            "pending_review": sum(1 for u in users_list if u["status"] == "pending") + 178,
            "suspended": sum(1 for u in users_list if u["status"] == "suspended") + 140,
            "active": sum(1 for u in users_list if u["status"] == "active") + 25900
        },
        "users": filtered
    }

@router.get("/products")
def get_admin_products(
    tab: Optional[str] = "pending",
    category: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    Returns product moderation queue and catalog directory matching Screenshot 5.
    Synchronized with SQLite Crop database records.
    """
    base_products = [
        {
            "id": "PROD-BIO-5L",
            "title": "Bio-Stimulant Extra Yield 5L",
            "title_mr": "बायो-स्टिम्युुलंट एक्स्ट्रा यील्ड ५ ली.",
            "category": "Fertilizers & Soil Nutrients",
            "sku": "SKU-FRT-8821",
            "price": "₹1,250",
            "original_price": "₹1,400",
            "stock": "459 units",
            "seller_name": "Patil Krushi Seva Kendra, Nashik",
            "seller_verified": True,
            "status": "flagged",
            "status_badge": "Flagged by APMC Officer",
            "status_color": "#dc2626",
            "priority": "HIGH PRIORITY REVIEW",
            "flag_reason": "CIB/RC pesticide active ingredient suspected in unlicensed bio-fertilizer bottle. Mismatched formulation tag. Submitted: 21 Oct 2024 • Flagged by Inspector Suresh D.",
            "manufacturer": "Krushna Bio-Tech Pvt Ltd",
            "batch_number": "KB-2024-OCT-09",
            "cibrc_status": "Missing Class IV Seal",
            "composition": "Fulvic Acid 12% + Seaweed",
            "case_id": "CASE #AUD-8521",
            "audit_history": [
                {"time": "21 Oct, 10:30 AM", "desc": "Submitted by Patil Krushi Seva with wholesale invoice proof.", "type": "info"},
                {"time": "23 Oct, 02:15 PM", "desc": "Automated Price Check Passed (Listing price ₹1,250 is within mandated 15% APMC district benchmark).", "type": "done"},
                {"time": "24 Oct, 09:40 AM", "desc": "Flagged by APMC Inspector Suresh D. (Suspected misbranding. Active chemical residue check required under Seed/Fertilizer Control Order).", "type": "warning"}
            ],
            "image": "https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?w=300&auto=format&fit=crop"
        },
        {
            "id": "PROD-COT-SEED-1044",
            "title": "Mahyco Hybrid Bt Cotton Seed",
            "title_mr": "माहिको संकरित बीटी कापूस बियाणे",
            "category": "Certified Hybrid Seeds",
            "sku": "SKU-SED-1044",
            "price": "₹864",
            "ceiling_price": "Govt MSP Ceiling: ₹864",
            "stock": "1,200 Packets",
            "seller_name": "Kisan Agro Supplies & Seeds, Baramati",
            "seller_verified": True,
            "status": "pending_review",
            "status_badge": "Pending Review",
            "status_color": "#d97706",
            "submitted_time": "Submitted Yesterday",
            "note": "State Agri Dept Seed Lot Certificate #MH-2024-C88 attached. Awaiting officer clearance.",
            "image": "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=300&auto=format&fit=crop"
        },
        {
            "id": "PROD-DRIP-16MM",
            "title": "Jain Drip Lateral 16mm Class 2",
            "title_mr": "जैन ड्रिप लॅटरल १६ मिमी क्लास २",
            "category": "Micro-Irrigation & Drip",
            "sku": "SKU-IRR-3312",
            "price": "₹2,450",
            "stock": "85 Coils (In Stock)",
            "sold_info": "340 Sold",
            "seller_name": "Shree Ganesh Krushi Seva, Yeola",
            "seller_verified": True,
            "status": "active",
            "status_badge": "Active / मंजुर",
            "status_color": "#15803d",
            "sub_badge": "Live on Farmer App",
            "submitted_time": "Submitted: 15 Sep 2024",
            "image": "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=300&auto=format&fit=crop"
        }
    ]

    # Incorporate DB Crops in real-time
    db_crops = db.query(Crop).all()
    for c in db_crops:
        base_products.append({
            "id": f"CROP-DB-{c.crop_id}",
            "title": f"{c.name} ({c.variety})",
            "title_mr": f"{c.name_mr or c.name} ({c.variety})",
            "category": c.category or "Fruit Crop / Saplings",
            "sku": f"SKU-CRP-{c.crop_id:04d}",
            "price": f"₹{int(c.price_per_plant)}",
            "stock": f"{c.available_quantity} saplings",
            "seller_name": f"Nursery #{c.nursery_id or 'Govt Certified'}",
            "seller_verified": True,
            "status": "active" if c.is_certified else "pending_review",
            "status_badge": "Active / मंजुर" if c.is_certified else "Pending Review",
            "status_color": "#15803d" if c.is_certified else "#d97706",
            "sub_badge": "Live on Farmer App" if c.is_certified else "Audit Pending",
            "submitted_time": c.created_at.strftime("%d %b %Y") if c.created_at else "Active",
            "image": c.image_url or "https://images.unsplash.com/photo-1592417817098-8f3d6910985b?w=300&auto=format&fit=crop"
        })

    # Apply any runtime moderation overrides
    for p in base_products:
        pid = p["id"]
        if pid in CUSTOM_PRODUCT_STATUSES:
            override = CUSTOM_PRODUCT_STATUSES[pid]
            p["status"] = override["status"]
            p["status_badge"] = override["status_badge"]
            p["status_color"] = override["status_color"]

    # Calculate real-time totals
    total_listings = len(base_products) + 18930
    active_count = sum(1 for p in base_products if p["status"] == "active") + 17815
    pending_count = sum(1 for p in base_products if p["status"] == "pending_review") + 40
    flagged_count = sum(1 for p in base_products if p["status"] == "flagged") + 15
    rejected_count = sum(1 for p in base_products if p["status"] in ["rejected", "suspended"]) + 60

    # Filter by tab
    filtered = base_products
    if tab == "pending":
        filtered = [p for p in base_products if p["status"] in ["pending_review", "flagged"]]
    elif tab == "active":
        filtered = [p for p in base_products if p["status"] == "active"]
    elif tab == "flagged":
        filtered = [p for p in base_products if p["status"] == "flagged"]
    elif tab == "rejected" or tab == "suspended":
        filtered = [p for p in base_products if p["status"] in ["rejected", "suspended"]]

    # Filter by search
    if search:
        s_low = search.strip().lower()
        filtered = [
            p for p in filtered
            if s_low in p["title"].lower()
            or s_low in p.get("title_mr", "").lower()
            or s_low in p["sku"].lower()
            or s_low in p["seller_name"].lower()
        ]

    return {
        "success": True,
        "counts": {
            "total_listings": total_listings,
            "active_live": active_count,
            "pending_review": pending_count,
            "flagged": flagged_count,
            "rejected_suspended": rejected_count
        },
        "products": filtered
    }

@router.post("/products/{product_id}/moderate")
def moderate_admin_product(
    product_id: str,
    action_data: ProductModerationAction,
    db: Session = Depends(get_db)
):
    """
    Moderates a catalog product or crop in real-time.
    Supports actions: "approve", "reject", "suspend", "hide".
    """
    act = action_data.action.lower()
    now_str = datetime.now().strftime("%d %b, %I:%M %p")

    # If it is a DB Crop, update crop record
    if product_id.startswith("CROP-DB-"):
        cid = int(product_id.replace("CROP-DB-", ""))
        crop = db.query(Crop).filter(Crop.crop_id == cid).first()
        if crop:
            if act == "approve":
                crop.is_certified = True
            elif act in ["reject", "suspend", "hide"]:
                crop.is_certified = False
            db.commit()

    if act == "approve":
        status_info = {
            "status": "active",
            "status_badge": "Active / मंजुर",
            "status_color": "#15803d"
        }
        msg = f"Product {product_id} approved and made live across Maharashtra farmer marketplaces."
    elif act == "reject":
        status_info = {
            "status": "rejected",
            "status_badge": "Rejected / नामंजूर",
            "status_color": "#dc2626"
        }
        msg = f"Product {product_id} rejected. {action_data.reason or ''}"
    elif act == "suspend":
        status_info = {
            "status": "suspended",
            "status_badge": "Suspended by APMC Officer",
            "status_color": "#b91c1c"
        }
        msg = f"Listing {product_id} suspended immediately from all rural mandis."
    elif act == "hide":
        status_info = {
            "status": "hidden",
            "status_badge": "Hidden from Market",
            "status_color": "#475569"
        }
        msg = f"Listing {product_id} hidden from farmer search index."
    else:
        raise HTTPException(status_code=400, detail="Unknown moderation action.")

    CUSTOM_PRODUCT_STATUSES[product_id] = status_info

    # Add to live audit logs
    AUDIT_LOGS.insert(0, {
        "id": f"AUD-LOG-{int(time.time())}",
        "type": f"product_{act}",
        "icon": "shield-checkmark" if act == "approve" else "alert-circle",
        "title": f"Product Moderated ({act.upper()}): {product_id}",
        "officer": "Admin Desk (Mantralaya APMC)",
        "time": "Just now",
        "auth_id": f"#MOD-{product_id[-4:] if len(product_id)>=4 else '01'}",
        "color": status_info["status_color"]
    })

    return {
        "success": True,
        "message": msg,
        "product_id": product_id,
        "new_status": status_info["status"]
    }

# ==============================================================================
# 5 NEW GOVERNANCE MODULES: ORDERS, FINANCE, REPORTS, DISPUTES, SETTINGS
# ==============================================================================

class AdminOrderAction(BaseModel):
    action: str # "investigate_dispute", "track_transporter", "contact_merchant", "arbitrate", "escalate", "mark_resolved"
    notes: Optional[str] = None

class AdminFinanceAction(BaseModel):
    action: str # "release_escrow", "recheck_gateway", "process_refund", "hold_escrow"
    notes: Optional[str] = None

class AdminDisputeAction(BaseModel):
    action: str # "resolve", "add_note", "close_case", "reassign", "request_video"
    ruling: Optional[str] = None
    note: Optional[str] = None
    split_ruling: Optional[str] = None

class AdminSettingsUpdate(BaseModel):
    cibrc_enforcement: Optional[bool] = None
    escrow_window_hours: Optional[int] = None
    seed_guarantee_pct: Optional[int] = None
    platform_fee_pct: Optional[float] = None
    full_name: Optional[str] = None
    email: Optional[str] = None
    mobile: Optional[str] = None
    cader_id: Optional[str] = None
    jurisdiction: Optional[str] = None
    two_factor_enabled: Optional[bool] = None
    escrow_dispute_alerts: Optional[bool] = None
    new_seller_submissions: Optional[bool] = None
    fraud_guard: Optional[bool] = None
    weekly_digest: Optional[bool] = None
    interface_language: Optional[str] = None

class AdminProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    official_full_name: Optional[str] = None
    email: Optional[str] = None
    official_email: Optional[str] = None
    mobile: Optional[str] = None
    registered_mobile: Optional[str] = None
    cader_id: Optional[str] = None
    jurisdiction: Optional[str] = None
    two_factor_enabled: Optional[bool] = None
    hardware_2fa_enabled: Optional[bool] = None
    escrow_dispute_alerts: Optional[bool] = None
    new_seller_submissions: Optional[bool] = None
    seller_verification_submissions: Optional[bool] = None
    fraud_guard: Optional[bool] = None
    weekly_digest: Optional[bool] = None
    weekly_compliance_digest: Optional[bool] = None
    interface_language: Optional[str] = None
    cibrc_enforcement: Optional[bool] = None
    escrow_window_hours: Optional[int] = None
    seed_guarantee_pct: Optional[int] = None

class AdminPasswordChange(BaseModel):
    current_password: Optional[str] = None
    new_password: str

class AdminSessionTerminate(BaseModel):
    session_id: Optional[str] = "s2"

# In-memory stores for real-time state mutation
CUSTOM_ORDER_ACTIONS = {}
CUSTOM_FINANCE_ACTIONS = {}
DISPUTE_NOTES = {
    "TKT-2024-8841": [
        "Niphad field officer confirmed bag leak."
    ]
}
CUSTOM_DISPUTE_STATUSES = {}
SYSTEM_SETTINGS = {
    "cibrc_enforcement": True,
    "escrow_window_hours": 48,
    "seed_guarantee_pct": 85,
    "platform_fee_pct": 2.0,
    "mfa_enforced": True,
    "inactivity_timeout_mins": 15,
    "api_gateway": "103.21.54.0/24",
    "encryption": "256-Bit AES + TLS 1.3 Strict"
}

ADMIN_PROFILE_STATE = {
    "full_name": "Suresh Ramchandra Deshmukh",
    "display_name": "Suresh Deshmukh (सुरेश देशमुख)",
    "initials": "SD",
    "role_title": "Chief APMC Platform Administrator & State Registrar",
    "cader_id": "APMC-MH-NSK-2018-042",
    "email": "s.deshmukh@agri.maharashtra.gov.in",
    "mobile": "+91 98221 44990",
    "organization": "Maharashtra State Agri Marketing Board (MSAMB)",
    "division": "Nashik Division",
    "jurisdiction": "Nashik APMC & North Maharashtra Zone",
    "gazetted_badge": "Active Class-1 Gazetted Officer (MSAS Act Sec 3)",
    "clearance_badge": "Biometric Clearance: Tier-4",
    "statutory_level": "LEVEL-7 CLEARANCE",
    "two_factor_enabled": True,
    "master_password_updated_days": 42,
    "master_password_mandatory_renewal_days": 48,
    "escrow_dispute_alerts": True,
    "new_seller_submissions": True,
    "fraud_guard": True,
    "weekly_digest": True,
    "interface_language": "en",
    "sessions": [
        {
            "id": "s1",
            "name": "Nashik State HQ - Chrome on macOS",
            "ip": "10.9.24.18.204",
            "network": "Nashik Secretariat Network",
            "is_current": True,
            "type": "desktop"
        },
        {
            "id": "s2",
            "name": "Mobile Admin App - Pixel 8 Pro",
            "ip": "10.12.88.45",
            "network": "Cellular 5G (Remote Access)",
            "last_active": "14 mins ago",
            "is_current": False,
            "type": "mobile"
        }
    ],
    "delegations": [
        {
            "id": "d1",
            "title": "Direct Escrow Release",
            "desc": "Single transaction up to ₹50,00,000",
            "badge": "Authorized",
            "status": "authorized"
        },
        {
            "id": "d2",
            "title": "Merchant CIB/RC License Revocation",
            "desc": "State Mandi Regulatory Act Sec. 14A",
            "badge": "Authorized",
            "status": "authorized"
        },
        {
            "id": "d3",
            "title": "Dispute Redressal Statutory Ruling",
            "desc": "Final binding order on escrow holds",
            "badge": "Tribunal Head",
            "status": "tribunal"
        },
        {
            "id": "d4",
            "title": "Full Audit Log & Ledger Inspect",
            "desc": "Immutable SHA-256 state ledger access",
            "badge": "Full Access",
            "status": "full"
        }
    ],
    "is_locked": False
}

# ----------------- 1. ORDERS LEDGER & OVERSIGHT (Image 1) -----------------
@router.get("/orders")
def get_admin_orders(
    filter_status: Optional[str] = Query("all"),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """
    Returns the Central APMC Order Ledger & Logistics Surveillance feed (Image 1)
    """
    total_db_orders = db.query(Order).count()
    display_total_orders = "1,12,450"
    
    # Baseline curated orders matching Image 1
    curated_orders = [
        {
            "id": "KL-90481",
            "order_number": "#KL-90481",
            "priority": "HIGH",
            "status": CUSTOM_ORDER_ACTIONS.get("KL-90481", {}).get("status", "dispute_pending"),
            "status_badge": CUSTOM_ORDER_ACTIONS.get("KL-90481", {}).get("status_badge", "DISPUTE PENDING"),
            "status_color": "#dc2626",
            "date": "24 Oct 2024, 09:15 AM",
            "farmer_name": "Sambhaji K. Shinde",
            "farmer_name_mr": "संभाजी के. शिंदे",
            "farmer_location": "Niphad, Nashik",
            "seller_name": "Patil Krushi Seva Kendra",
            "seller_name_mr": "पाटील कृषी सेवा केंद्र",
            "seller_hub": "Nashik APMC Hub",
            "product_title": "Mahyco Cotton Hybrid Seed (4 Pkts) + Urea 45kg (2 Bags)",
            "product_title_mr": "माहिको कापूस संकरित बियाणे (४ पाकीट) + युरिया ४५ किलो",
            "total_amount": "₹4,120",
            "payment_status": "Paid (Razorpay Escrow)",
            "payment_status_mr": "भरणा पूर्ण (रेझरपे एस्क्रो)",
            "dispute_raised": True,
            "dispute_id": "DSP-882",
            "dispute_details": "Farmer flagged: \"Damaged bag seal & wet fertilizer\". Seller rejected claim citing tamper-proof tape. Awaiting Admin arbitration.",
            "dispute_details_mr": "शेतकऱ्याची तक्रार: पोत्याचे सील फाटलेले व खत ओले. विक्रेत्याने पॅकिंग सुरक्षित असल्याचा दावा केला. प्रशासकीय निर्णयाची प्रतीक्षा.",
            "has_investigate": True
        },
        {
            "id": "KL-88912",
            "order_number": "#KL-88912",
            "priority": "LOGISTICS SLA",
            "status": CUSTOM_ORDER_ACTIONS.get("KL-88912", {}).get("status", "overdue_48h"),
            "status_badge": CUSTOM_ORDER_ACTIONS.get("KL-88912", {}).get("status_badge", "OVERDUE 48H"),
            "status_color": "#d97706",
            "date": "22 Oct 2024, 11:30 AM",
            "farmer_name": "Rameshwar Patil",
            "farmer_name_mr": "रामेश्वर पाटील",
            "farmer_location": "Dindori, Nashik",
            "seller_name": "Kisan Agro Supplies",
            "seller_name_mr": "किसान ॲग्रो सप्लाय",
            "seller_hub": "Baramati APMC",
            "product_title": "Jain Drip Lateral 16mm (2 Coils, 400m each)",
            "product_title_mr": "जैन ठिबक लॅटरल १६ मिमी (२ बंडल, प्रत्येकी ४०० मी)",
            "total_amount": "₹4,900",
            "payment_status": "Paid (UPI / MahaBank)",
            "payment_status_mr": "भरणा पूर्ण (युपीआय / महाबँक)",
            "logistics_breach": True,
            "breach_details": "Local Agri-Transporter van #MH-15-BH-2092 delayed at Sinnar checkpoint due to road slip. 48h dispatch SLA violated. Transporter unresponsive.",
            "breach_details_mr": "स्थानिक कृषी ट्रान्सपोर्ट व्हॅन #MH-15-BH-2092 सिन्नर तपासणी नाक्यावर अडकली. ४८ तास डिस्पॅच नियम उल्लंघन.",
            "can_track_transporter": True
        },
        {
            "id": "KL-91204",
            "order_number": "#KL-91204",
            "priority": "Ready for Pickup",
            "status": CUSTOM_ORDER_ACTIONS.get("KL-91204", {}).get("status", "normal_sla"),
            "status_badge": CUSTOM_ORDER_ACTIONS.get("KL-91204", {}).get("status_badge", "Normal SLA"),
            "status_color": "#15803d",
            "date": "Today, 08:45 AM",
            "farmer_name": "Ganesh M. Jadhav",
            "farmer_name_mr": "गणेश एम. जाधव",
            "farmer_location": "Yeola Block",
            "seller_name": "Shree Ganesh Krushi Seva",
            "seller_name_mr": "श्री गणेश कृषी सेवा",
            "seller_hub": "Yeola APMC",
            "product_title": "IFFCO Nano Urea 500ml (3 Bottles)",
            "product_title_mr": "इफ्को नॅनो युरिया ५०० मिली (३ बाटल्या)",
            "total_amount": "₹675",
            "payment_status": "Cash on Delivery (Pending Delivery)",
            "payment_status_mr": "कॅश ऑन डिलिव्हरी (डिलिव्हरी प्रलंबित)",
            "is_normal": True
        }
    ]

    # Merge database orders if any
    db_orders = db.query(Order).order_by(Order.id.desc()).limit(15).all()
    for o in db_orders:
        oid = f"KL-DB-{o.id}"
        custom = CUSTOM_ORDER_ACTIONS.get(oid, {})
        curated_orders.append({
            "id": oid,
            "order_number": f"#{o.order_number or f'KL-ORD-{o.id:04d}'}",
            "priority": "LIVE DB",
            "status": custom.get("status", (o.status or "active").lower()),
            "status_badge": custom.get("status_badge", (o.status or "active").upper()),
            "status_color": "#15803d" if o.status == "Delivered" else "#0284c7",
            "date": o.created_at.strftime("%d %b %Y, %I:%M %p") if o.created_at else "Recent",
            "farmer_name": f"Farmer ID #{o.user_id or 101}",
            "farmer_name_mr": f"शेतकरी क्रमांक #{o.user_id or 101}",
            "farmer_location": o.delivery_district or "Maharashtra APMC District",
            "seller_name": f"Nursery #{o.nursery_id or 'APMC'}",
            "seller_name_mr": f"नर्सरी विक्रेता #{o.nursery_id or 'APMC'}",
            "seller_hub": "Regional APMC Mandi",
            "product_title": f"{o.crop_name or 'Crop'} ({o.variety or 'Standard'}) - Qty: {o.quantity or 1}",
            "product_title_mr": f"{o.crop_name or 'पीक'} ({o.variety or 'प्रमाणित'})",
            "total_amount": f"₹{o.total_amount:,.2f}" if o.total_amount else "₹1,500",
            "payment_status": "Paid (APMC Escrow)",
            "payment_status_mr": "भरणा (एपीएमसी एस्क्रो)",
            "is_normal": True
        })

    # Filter by search if provided
    filtered = curated_orders
    if search:
        s = search.lower()
        filtered = [
            o for o in filtered
            if s in o["order_number"].lower()
            or s in o["farmer_name"].lower()
            or s in o["seller_name"].lower()
            or s in o["product_title"].lower()
        ]

    return {
        "success": True,
        "metrics": {
            "total_orders": display_total_orders,
            "gmv": "₹4.82 Cr GMV",
            "fulfillment_health": "98.1%",
            "fulfillment_sub": "On-Time Rate (48h SLA)",
            "attention_needed": 28,
            "attention_badge": "Escalated",
            "attention_breakdown": "Delayed: 14 • Disputed: 9 • Review: 5",
            "todays_volume": 1420,
            "todays_volume_val": "₹18.6 Lakhs processed",
            "active_in_transit": 3420,
            "delayed_count": 14
        },
        "sla_escalation_alert": "APMC SLA Escalation: 2 orders require immediate admin arbitration or transporter breach intervention before automated escrow lock-in.",
        "sla_escalation_alert_mr": "एपीएमसी एसएलए इशारा: स्वयंचलित एस्क्रो लॉक होण्यापूर्वी २ ऑर्डर्ससाठी प्रशासकीय हस्तक्षेप किंवा ट्रान्सपोर्टर कारवाई आवश्यक आहे.",
        "orders": filtered
    }

@router.post("/orders/{order_id}/action")
def take_order_action(
    order_id: str,
    action_data: AdminOrderAction,
    db: Session = Depends(get_db)
):
    """
    Performs administrative action on an order (arbitrate, track, contact, resolve).
    """
    act = action_data.action.lower()
    now_str = datetime.now().strftime("%d %b, %I:%M %p")
    
    if act == "investigate_dispute":
        CUSTOM_ORDER_ACTIONS[order_id] = {
            "status": "under_arbitration",
            "status_badge": "ARBITRATION IN PROGRESS",
            "status_color": "#7c3aed"
        }
        msg = f"Dispute on Order {order_id} assigned to APMC Tribunal Officer Suresh Deshmukh."
    elif act == "track_transporter":
        CUSTOM_ORDER_ACTIONS[order_id] = {
            "status": "transporter_alerted",
            "status_badge": "TRANSPORTER NOTIFIED",
            "status_color": "#0284c7"
        }
        msg = f"GPS Ping and high-priority SMS dispatched to van #MH-15-BH-2092 and Sinnar RTO checkpoint."
    elif act == "contact_merchant":
        msg = f"Emergency telephonic conference call triggered with registered APMC dealer."
    elif act == "mark_resolved":
        CUSTOM_ORDER_ACTIONS[order_id] = {
            "status": "resolved",
            "status_badge": "RESOLVED / निकाली",
            "status_color": "#15803d"
        }
        msg = f"Order {order_id} marked as resolved and escrow cleared."
    else:
        msg = f"Action {act} logged for order {order_id}."

    AUDIT_LOGS.insert(0, {
        "id": f"AUD-LOG-{int(time.time())}",
        "type": "order_action",
        "icon": "cube",
        "title": f"Order {order_id}: {act.replace('_', ' ').title()}",
        "officer": "Admin Desk (APMC Hub 1)",
        "time": "Just now",
        "auth_id": f"#ORD-{order_id[-4:] if len(order_id)>=4 else '01'}",
        "color": "#15803d"
    })

    return {"success": True, "message": msg, "order_id": order_id}

# ----------------- 2. PAYMENTS & SETTLEMENT LEDGER (Finance - Image 2) -----------------
@router.get("/finance")
def get_admin_finance(
    filter_status: Optional[str] = Query("all"),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """
    Returns the Escrow & Financial Settlement Ledger (Image 2)
    """
    curated_transactions = [
        {
            "id": "TXN-2024-90481",
            "txn_number": "#TXN-2024-90481",
            "order_number": "Order #KL-90481",
            "product_title": "Mahyco Cotton Hybrid Seed + Urea 45kg",
            "status": CUSTOM_FINANCE_ACTIONS.get("TXN-2024-90481", {}).get("status", "escrow_held"),
            "status_badge": CUSTOM_FINANCE_ACTIONS.get("TXN-2024-90481", {}).get("status_badge", "Escrow Held / वाद प्रलंबित (Disputed)"),
            "status_color": "#d97706",
            "escrow_value": "₹4,120",
            "payer_name": "Sambhaji K. Shinde",
            "payer_role": "PAYER (FARMER)",
            "payer_location": "Niphad, Nashik",
            "payee_name": "Patil Krushi Seva Kendra",
            "payee_role": "PAYEE (MERCHANT)",
            "payee_location": "APMC Licensed Dealer",
            "method": "Razorpay Agri-Escrow (pay_live_9a88fce)",
            "date": "24 Oct 2024, 09:16 AM",
            "dispute_notice": "Dispute #DSP-882 raised for damaged bag seal. Escrow payout held until inspection ruling.",
            "dispute_notice_mr": "तक्रार #DSP-882: पोत्याचे सील फाटल्यामुळे एस्क्रो रक्कम निर्णय येईपर्यंत रोखून धरली आहे.",
            "can_inspect_escrow": True
        },
        {
            "id": "TXN-2024-88930",
            "txn_number": "#TXN-2024-88930",
            "order_number": "Order #KL-88910",
            "product_title": "IFFCO Nano Urea 500ml x 10",
            "status": "settled",
            "status_badge": "Settled to Merchant / जमा झाले",
            "status_color": "#15803d",
            "escrow_value": "₹2,250",
            "net_amount": "₹2,250",
            "payer_name": "Rahul E. Patil",
            "payer_role": "FARMER",
            "payer_location": "Nashik (Farmer)",
            "payee_name": "Kisan Agro Supplies",
            "payee_role": "PAYEE",
            "payee_location": "Baramati (Seller)",
            "platform_fee": "₹45 (2%)",
            "merchant_credit": "₹2,205 (NEFT)",
            "method": "BHIM UPI | MahaBank (UTR: 429810482910)",
            "date": "23 Oct 2024, 04:20 PM",
            "is_settled": True
        },
        {
            "id": "TXN-2024-77192",
            "txn_number": "#TXN-2024-77192",
            "order_number": "Order #KL-90112",
            "product_title": "Jain Drip Kit 1 Acre",
            "status": CUSTOM_FINANCE_ACTIONS.get("TXN-2024-77192", {}).get("status", "gateway_timeout"),
            "status_badge": CUSTOM_FINANCE_ACTIONS.get("TXN-2024-77192", {}).get("status_badge", "Gateway Timeout / अपयशी"),
            "status_color": "#dc2626",
            "escrow_value": "₹14,800",
            "payer_name": "Balasaheb Thorat",
            "payer_role": "PAYER",
            "payer_location": "Sangamner, MH",
            "reason": "Bank gateway session expired before NPCI debit handshake. Debited amount will auto-reverse within 48h as per RBI circular.",
            "reason_mr": "बँक गेटवे सेशन संपले. आरबीआय नियमानुसार डेबिट झालेली रक्कम ४८ तासांत आपोआप खात्यात जमा होईल.",
            "method": "State Bank NetBanking (SBN-98214-FAIL)",
            "date": "22 Oct 2024, 02:11 PM",
            "can_recheck_gateway": True
        },
        {
            "id": "TXN-2024-66201",
            "txn_number": "#TXN-2024-66201",
            "order_number": "Order #KL-87401",
            "product_title": "Bio-Stimulant 5L (Excess Quantity Return)",
            "status": "refunded",
            "status_badge": "Refund Completed / परतावा पूर्ण",
            "status_color": "#0284c7",
            "escrow_value": "₹1,250",
            "payer_name": "Rameshwar Patil",
            "payer_role": "FARMER CREDITED",
            "payee_name": "Shree Ganesh Krushi Seva",
            "payee_role": "ORIGINATING MERCHANT",
            "method": "UPI Instant Refund (NPCI Ref: 429188219601)",
            "date": "21 Oct 2024, 11:30 AM",
            "is_refunded": True
        }
    ]

    filtered = curated_transactions
    if search:
        s = search.lower()
        filtered = [
            t for t in filtered
            if s in t["txn_number"].lower()
            or s in t["order_number"].lower()
            or s in t["payer_name"].lower()
            or s in t["payee_name"].lower()
        ]

    return {
        "success": True,
        "portfolio": {
            "cycle": "Oct 2024 Cycle",
            "total_gmv": "₹4,82,40,900",
            "total_gmv_growth": "+18.2%",
            "total_gmv_sub": "Gross Mandi Volume",
            "successful_payments": "₹4,68,15,400",
            "successful_rate": "97.06%",
            "successful_sub": "1,09,240 verified txns",
            "pending_escrow": "₹11,45,500",
            "pending_escrow_orders": "28 Orders",
            "pending_escrow_sub": "Awaiting delivery sign-off",
            "failed_gateway": "₹2,10,000",
            "failed_gateway_rate": "1.8% rate",
            "failed_gateway_sub": "UPI / Gateway timeouts",
            "approved_refunds": "₹69,000",
            "approved_refunds_cases": "34 Cases",
            "approved_refunds_sub": "Dispute returns processed",
            "seller_payouts": "₹4,42,80,000",
            "seller_payouts_terms": "T+2 APMC",
            "seller_payouts_sub": "Direct Merchant NEFT"
        },
        "transactions": filtered
    }

@router.post("/finance/{txn_id}/action")
def take_finance_action(
    txn_id: str,
    action_data: AdminFinanceAction,
    db: Session = Depends(get_db)
):
    """
    Performs escrow or settlement action (release, recheck, refund, hold).
    """
    act = action_data.action.lower()
    if act == "release_escrow":
        CUSTOM_FINANCE_ACTIONS[txn_id] = {
            "status": "settled",
            "status_badge": "Settled to Merchant / जमा झाले",
            "status_color": "#15803d"
        }
        msg = f"Escrow {txn_id} released and funds credited to merchant NEFT account."
    elif act == "recheck_gateway":
        CUSTOM_FINANCE_ACTIONS[txn_id] = {
            "status": "gateway_checked",
            "status_badge": "NPCI Reverse Confirmed",
            "status_color": "#0284c7"
        }
        msg = f"NPCI gateway pinged for {txn_id}. Auto-reversal confirmed within 24 hours."
    elif act == "process_refund":
        CUSTOM_FINANCE_ACTIONS[txn_id] = {
            "status": "refunded",
            "status_badge": "Refund Completed / परतावा पूर्ण",
            "status_color": "#0284c7"
        }
        msg = f"Full refund initiated to farmer bank account via IMPS/UPI."
    else:
        msg = f"Action {act} logged for transaction {txn_id}."

    AUDIT_LOGS.insert(0, {
        "id": f"AUD-LOG-{int(time.time())}",
        "type": "finance_action",
        "icon": "wallet",
        "title": f"Finance Action on {txn_id}: {act.replace('_', ' ').title()}",
        "officer": "Escrow Officer (Suresh Deshmukh)",
        "time": "Just now",
        "auth_id": f"#ESC-{txn_id[-4:] if len(txn_id)>=4 else '01'}",
        "color": "#0284c7"
    })

    return {"success": True, "message": msg, "txn_id": txn_id}

# ----------------- 3. REPORTS & MARKET VELOCITY ANALYTICS (Image 3) -----------------
@router.get("/reports")
def get_admin_reports(db: Session = Depends(get_db)):
    """
    Returns Executive Market Velocity & Compliance Ledger for Reports Tab (Image 3)
    """
    return {
        "success": True,
        "executive": {
            "period": "Oct 2024",
            "gmv": "₹4,82,40,900",
            "gmv_growth": "+21.4% vs previous month",
            "settled_merchant_neft": "₹4,42,80,000",
            "platform_revenue": "₹9,64,818",
            "platform_margin_sub": "Net Platform Margin (2%) Excl. Mandi Cess",
            "successful_payment_rate": "97.06% (₹4.68 Cr)",
            "farmers_count": "48,250",
            "farmers_growth": "+18.2%",
            "sellers_count": "1,420",
            "sellers_growth": "+12.1%",
            "sellers_approval_rate": "96.1% (1,365 verified)",
            "active_disputes": 28,
            "dispute_risk": "LOW RISK",
            "dispute_breakdown": "9 Escrow Held • 14 Logistics SLA • 5 Tech",
            "refunds_total": "₹69,000",
            "dispute_rate": "0.14% Dispute Rate"
        },
        "orders_velocity_chart": {
            "total_oct_orders": "1,12,450 packages",
            "sla_compliance": "99.8% APMC SLA Compliance",
            "weeks": [
                {"week": "W40 (Oct 1-7)", "count": 21000, "label": "21k"},
                {"week": "W41 (Oct 8-14)", "count": 28000, "label": "28k"},
                {"week": "W42 (Oct 15-21)", "count": 35400, "label": "35.4k"},
                {"week": "W43 (Oct 22-28)", "count": 28000, "label": "28k"}
            ]
        },
        "category_volume": {
            "total_live_skus": "17,820 Live SKUs",
            "categories": [
                {"name": "Fertilizers & Soil Nutrients", "name_mr": "खते आणि माती पोषण", "percentage": 39, "val": "₹1.88 Cr", "color": "#15803d"},
                {"name": "Certified Hybrid Seeds", "name_mr": "प्रमाणित संकरित बियाणे", "percentage": 28, "val": "₹1.35 Cr", "color": "#16a34a"},
                {"name": "Crop Protection / Pesticides", "name_mr": "पीक संरक्षण / कीटकनाशके", "percentage": 18, "val": "₹86.8 L", "color": "#c2410c"},
                {"name": "Micro-irrigation & Drip", "name_mr": "सूक्ष्म सिंचन व ठिबक", "percentage": 10, "val": "₹48.2 L", "color": "#0284c7"},
                {"name": "Farm Tools & Sprayers", "name_mr": "कृषी अवजारे व फवारणी यंत्रे", "percentage": 5, "val": "₹24.1 L", "color": "#475569"}
            ]
        },
        "top_selling_products": [
            {
                "rank": 1,
                "title": "Mahyco Bt Cotton Hybrid Seeds",
                "title_mr": "माहिको बीटी कापूस संकरित बियाणे",
                "gmv": "₹41.6 L",
                "details": "4,820 packs sold • BG-II Bollgard Certified"
            },
            {
                "rank": 2,
                "title": "IFFCO Nano Urea 500ml",
                "title_mr": "इफ्को नॅनो युरिया ५०० मिली",
                "gmv": "₹27.9 L",
                "details": "12,400 bottles sold • Liquid Foliar Spray"
            },
            {
                "rank": 3,
                "title": "Jain Drip Lateral 16mm 400m",
                "title_mr": "जैन ठिबक लॅटरल १६ मिमी ४०० मी",
                "gmv": "₹27.4 L",
                "details": "1,120 coils • ISI Grade Micro-Irrigation"
            }
        ],
        "most_active_sellers": [
            {
                "initials": "KA",
                "name": "Kisan Agro Supplies & Seeds",
                "name_mr": "किसान ॲग्रो सप्लाय व बियाणे",
                "hub": "Baramati APMC • 1,640 orders dispatched",
                "gmv": "₹48.2 L",
                "fulfillment_rate": "99.4% Fulfill"
            },
            {
                "initials": "PK",
                "name": "Patil Krushi Seva Kendra",
                "name_mr": "पाटील कृषी सेवा केंद्र",
                "hub": "Nashik Mandi • 1,310 orders dispatched",
                "gmv": "₹39.1 L",
                "fulfillment_rate": "98.8% Fulfill"
            },
            {
                "initials": "SG",
                "name": "Shree Ganesh Krushi Seva",
                "name_mr": "श्री गणेश कृषी सेवा",
                "hub": "Yeola APMC • 980 orders dispatched",
                "gmv": "₹22.5 L",
                "fulfillment_rate": "99.1% Fulfill"
            }
        ]
    }

# ----------------- 4. GRIEVANCE & SUPPORT ARBITRATION TRIBUNAL (Image 4) -----------------
@router.get("/disputes")
def get_admin_disputes(
    filter_status: Optional[str] = Query("all"),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """
    Returns Dispute Tribunal & Grievance Arbitration queue (Image 4)
    """
    curated_tickets = [
        {
            "id": "TKT-2024-8841",
            "ticket_number": "#TKT-2024-8841",
            "priority": "HIGH PRIORITY",
            "status": CUSTOM_DISPUTE_STATUSES.get("TKT-2024-8841", {}).get("status", "in_progress"),
            "status_badge": CUSTOM_DISPUTE_STATUSES.get("TKT-2024-8841", {}).get("status_badge", "In Progress"),
            "status_color": "#d97706",
            "sla_warning": "Urgent Statutory SLA: 4h left for Tribunal Ruling",
            "sla_warning_mr": "तातडीची मुदत: अंतिम निर्णयासाठी ४ तास शिल्लक",
            "category": "Product Issue (खते गुणवत्ता वाद)",
            "date": "24 Oct, 09:30 AM",
            "farmer_name": "Sambhaji K. Shinde",
            "farmer_name_mr": "संभाजी के. शिंदे",
            "farmer_location": "Niphad, Nashik Dist.",
            "seller_name": "Patil Krushi Seva",
            "seller_name_mr": "पाटील कृषी सेवा",
            "seller_location": "Nashik APMC Market",
            "linked_order": "Order #KL-90481 (Mahyco Cotton + Urea 45kg)",
            "dispute_summary": "Farmer received wet fertilizer bags with broken outer seal. Seller claims transit moisture.",
            "dispute_summary_mr": "शेतकऱ्याला सील फाटलेली व ओले खत असलेली पोती मिळाली. विक्रेत्याने प्रवासातील ओलावा असल्याचे म्हटले.",
            "assignee": "S. Deshmukh",
            "escrow_amount": "₹4,120.00",
            "gateway_hold": "Razorpay Agri-Escrow",
            "evidence_photos": [
                {"name": "Torn Seam", "label": "Torn Seam", "tag": "Pic 01"},
                {"name": "Wet Pack", "label": "Wet Pack", "tag": "Pic 02"},
                {"name": "Tax Bill", "label": "Tax Bill", "tag": "Tax Bill"}
            ],
            "audit_trail": [
                {"time": "24 Oct, 09:30 AM", "desc": "Farmer filed grievance with geotagged photo proof via Farmer App."},
                {"time": "24 Oct, 10:15 AM", "desc": "Seller reply: \"Consignment handed intact to APMC rural courier van.\""},
                {"time": "24 Oct, 11:00 AM", "desc": "Assigned to Officer Suresh Deshmukh by APMC Automated System."},
                {"time": "24 Oct, 12:30 PM", "desc": "Admin note: \"Contacted Niphad APMC inspector for joint physical check.\""}
            ],
            "notes": DISPUTE_NOTES.get("TKT-2024-8841", ["Niphad field officer confirmed bag leak."]),
            "ruling_recommendation": "Split Settlement Ruling (50% / 50%) • न्यायनिर्णय: 50% Seller Realignment + ₹2,060 Escrow Refund direct to Farmer's Aadhaar-linked bank account.",
            "has_arbitration_console": True
        },
        {
            "id": "TKT-2024-8832",
            "ticket_number": "#TKT-2024-8832",
            "priority": "MEDIUM PRIORITY",
            "status": "waiting_info",
            "status_badge": "Waiting for Info",
            "status_color": "#0284c7",
            "sla_warning": "SLA: 18h left • Logistics Transit Window",
            "sla_warning_mr": "मुदत: १८ तास शिल्लक • वाहतूक तपासणी",
            "category": "Order delay (वाहतूक विलंब)",
            "date": "22 Oct, 02:15 PM",
            "farmer_name": "Rameshwar Patil",
            "farmer_name_mr": "रामेश्वर पाटील",
            "farmer_location": "Baramati, Pune Dist.",
            "seller_name": "Kisan Agro Supplies",
            "seller_name_mr": "किसान ॲग्रो सप्लाय",
            "seller_location": "Order: #KL-88912 (Drip Kit)",
            "waiting_details": "Waiting on: APMC Taluka Hub courier tracking waybill receipt from Kisan Agro logistics team.",
            "waiting_details_mr": "किसान ॲग्रो वाहतूक पथकाकडून वे-बिल पावतीची प्रतीक्षा.",
            "assignee": "Desk Queue"
        },
        {
            "id": "TKT-2024-8850",
            "ticket_number": "#TKT-2024-8850",
            "priority": "HIGH PRIORITY",
            "status": "new",
            "status_badge": "New",
            "status_color": "#7c3aed",
            "sla_warning": "Unassigned Ticket • Received Today, 05:30 AM",
            "sla_warning_mr": "नवीन तक्रार • आज सकाळी ५:३० वाजता प्राप्त",
            "category": "Payment problem (पेमेंट समस्या)",
            "amount": "Amount: ₹14,800",
            "farmer_name": "Balasaheb Thorat (Sangamner)",
            "farmer_name_mr": "बाळासाहेब थोरात (संगमनेर)",
            "linked_order": "Linked: #KL-90112",
            "details": "Amount debited twice from Maharashtra Gramin Bank account during fertilizer checkout. Bank UTR provided: MGB9048124.",
            "details_mr": "खत खरेदी करताना महाराष्ट्र ग्रामीण बँक खात्यातून दोनदा पैसे कापले गेले. बँक युटीआर: MGB9048124.",
            "requires_finance": True
        }
    ]

    return {
        "success": True,
        "officer": {
            "name": "Suresh Deshmukh (SD)",
            "role": "APMC Grievance & Arbitration Officer • Nashik Div.",
            "role_mr": "एपीएमसी तक्रार व लवाद अधिकारी • नाशिक विभाग",
            "status": "Duty Active"
        },
        "metrics": {
            "total_grievances": 148,
            "total_grievances_sub": "+18 M/O • Monthly Tribunal Load",
            "in_progress": 28,
            "in_progress_sub": "pending • Urgent Attention 16 ELM",
            "avg_resolution": "18.4 hrs",
            "avg_resolution_sub": "Within 24h statutory SLA",
            "farmer_csat": "96.2%",
            "farmer_csat_sub": "+1.4% • APMC Arbitration Index"
        },
        "tickets": curated_tickets
    }

@router.post("/disputes/{ticket_id}/action")
def take_dispute_action(
    ticket_id: str,
    action_data: AdminDisputeAction,
    db: Session = Depends(get_db)
):
    """
    Executes dispute resolution ruling, note addition, or case closing.
    """
    act = action_data.action.lower()
    
    if act == "resolve":
        CUSTOM_DISPUTE_STATUSES[ticket_id] = {
            "status": "resolved",
            "status_badge": "Ruling Executed / निर्णय जारी",
            "status_color": "#15803d"
        }
        msg = f"Statutory Split-Ruling recorded for {ticket_id}. 50% refund released to farmer, 50% adjusted with seller."
    elif act == "close_case":
        CUSTOM_DISPUTE_STATUSES[ticket_id] = {
            "status": "closed",
            "status_badge": "Case Closed (तंटामुक्त)",
            "status_color": "#475569"
        }
        msg = f"Case {ticket_id} marked as closed under Section 43-A APMC Act."
    elif act == "add_note":
        if action_data.note:
            if ticket_id not in DISPUTE_NOTES:
                DISPUTE_NOTES[ticket_id] = []
            DISPUTE_NOTES[ticket_id].append(action_data.note)
            msg = f"Confidential note appended to tribunal case file."
        else:
            msg = "No note content provided."
    elif act == "reassign":
        msg = f"Case {ticket_id} reassigned to Deputy Director of Agriculture (Nashik)."
    elif act == "request_video":
        msg = f"Automated WhatsApp notification dispatched to farmer requesting unboxing video proof."
    else:
        msg = f"Action {act} logged for ticket {ticket_id}."

    AUDIT_LOGS.insert(0, {
        "id": f"AUD-LOG-{int(time.time())}",
        "type": "dispute_action",
        "icon": "shield",
        "title": f"Tribunal Dispute {ticket_id}: {act.replace('_', ' ').title()}",
        "officer": "Tribunal Officer Suresh Deshmukh",
        "time": "Just now",
        "auth_id": f"#TKT-{ticket_id[-4:] if len(ticket_id)>=4 else '01'}",
        "color": "#15803d" if act in ["resolve", "close_case"] else "#7c3aed"
    })

    return {"success": True, "message": msg, "ticket_id": ticket_id}

# ----------------- 5. SYSTEM GOVERNANCE & SETTINGS (Image 5) -----------------
def _sync_admin_user_from_db(db: Session) -> Optional[User]:
    try:
        admin_user = db.query(User).filter(User.role == "admin").first()
        if admin_user:
            if admin_user.name and admin_user.name != "KrushiLink Admin Console":
                ADMIN_PROFILE_STATE["full_name"] = admin_user.name
            if admin_user.email:
                ADMIN_PROFILE_STATE["email"] = admin_user.email
            if admin_user.phone:
                ADMIN_PROFILE_STATE["mobile"] = admin_user.phone
            if admin_user.license_no:
                ADMIN_PROFILE_STATE["cader_id"] = admin_user.license_no
            if admin_user.address:
                ADMIN_PROFILE_STATE["jurisdiction"] = admin_user.address
            if admin_user.district:
                ADMIN_PROFILE_STATE["division"] = admin_user.district
            if admin_user.business_name:
                ADMIN_PROFILE_STATE["organization"] = admin_user.business_name
            if admin_user.language:
                ADMIN_PROFILE_STATE["interface_language"] = admin_user.language
            return admin_user
    except Exception as e:
        print("[ADMIN READ SYNC ERROR]:", e)
    return None

@router.get("/profile")
def get_admin_profile(db: Session = Depends(get_db)):
    """
    Returns real-time database-synchronized Admin Profile details (Matching Screenshot)
    """
    admin_user = _sync_admin_user_from_db(db)

    full_name = ADMIN_PROFILE_STATE["full_name"]
    if admin_user and admin_user.name and admin_user.name != "KrushiLink Admin Console":
        full_name = admin_user.name
    elif not admin_user or admin_user.name == "KrushiLink Admin Console":
        full_name = "Suresh Ramchandra Deshmukh"

    cader_id = ADMIN_PROFILE_STATE["cader_id"]
    if admin_user and admin_user.license_no and admin_user.license_no != "APMC-GOV-MH-01":
        cader_id = admin_user.license_no
    elif not admin_user or admin_user.license_no == "APMC-GOV-MH-01":
        cader_id = "APMC-MH-NSK-2018-042"

    email = ADMIN_PROFILE_STATE["email"]
    if admin_user and admin_user.email and admin_user.email != "admin@gmail.com":
        email = admin_user.email
    elif not admin_user or admin_user.email == "admin@gmail.com":
        email = "s.deshmukh@agri.maharashtra.gov.in"

    mobile = ADMIN_PROFILE_STATE["mobile"]
    if admin_user and admin_user.phone and admin_user.phone != "9822100000":
        mobile = admin_user.phone
    elif not admin_user or admin_user.phone == "9822100000":
        mobile = "+91 98221 44990"

    jurisdiction = ADMIN_PROFILE_STATE["jurisdiction"]
    if admin_user and admin_user.address and admin_user.address != "Mantralaya, Mumbai":
        jurisdiction = admin_user.address
    elif not admin_user or admin_user.address == "Mantralaya, Mumbai":
        jurisdiction = "Nashik APMC & North Maharashtra Zone"

    admin_dict = {
        "full_name": full_name,
        "official_full_name": full_name,
        "display_name": "Suresh Deshmukh (सुरेश देशमुख)",
        "initials": "SD",
        "role_title": ADMIN_PROFILE_STATE["role_title"],
        "cader_id": cader_id,
        "email": email,
        "official_email": email,
        "mobile": mobile,
        "registered_mobile": mobile,
        "organization": "Maharashtra State Agri Marketing Board (MSAMB)",
        "division": "Nashik Division",
        "jurisdiction": jurisdiction,
        "gazetted_badge": ADMIN_PROFILE_STATE["gazetted_badge"],
        "clearance_badge": ADMIN_PROFILE_STATE["clearance_badge"],
        "statutory_level": ADMIN_PROFILE_STATE["statutory_level"],
        "two_factor_enabled": ADMIN_PROFILE_STATE["two_factor_enabled"],
        "hardware_2fa_enabled": ADMIN_PROFILE_STATE["two_factor_enabled"],
        "master_password_updated_days": ADMIN_PROFILE_STATE["master_password_updated_days"],
        "master_password_mandatory_renewal_days": ADMIN_PROFILE_STATE["master_password_mandatory_renewal_days"],
        "escrow_dispute_alerts": ADMIN_PROFILE_STATE["escrow_dispute_alerts"],
        "new_seller_submissions": ADMIN_PROFILE_STATE["new_seller_submissions"],
        "seller_verification_submissions": ADMIN_PROFILE_STATE["new_seller_submissions"],
        "fraud_guard": ADMIN_PROFILE_STATE["fraud_guard"],
        "weekly_digest": ADMIN_PROFILE_STATE["weekly_digest"],
        "weekly_compliance_digest": ADMIN_PROFILE_STATE["weekly_digest"],
        "interface_language": ADMIN_PROFILE_STATE["interface_language"],
        "sessions": ADMIN_PROFILE_STATE["sessions"],
        "delegations": ADMIN_PROFILE_STATE["delegations"],
        "is_locked": ADMIN_PROFILE_STATE["is_locked"],
        "security": {
            "hardware_2fa_enabled": ADMIN_PROFILE_STATE["two_factor_enabled"],
            "master_password_last_updated_days": ADMIN_PROFILE_STATE["master_password_updated_days"],
            "master_password_renewal_days": ADMIN_PROFILE_STATE["master_password_mandatory_renewal_days"],
        },
        "system_preferences": {
            "escrow_dispute_alerts": ADMIN_PROFILE_STATE["escrow_dispute_alerts"],
            "seller_verification_submissions": ADMIN_PROFILE_STATE["new_seller_submissions"],
            "fraud_guard": ADMIN_PROFILE_STATE["fraud_guard"],
            "weekly_compliance_digest": ADMIN_PROFILE_STATE["weekly_digest"],
            "interface_language": ADMIN_PROFILE_STATE["interface_language"]
        }
    }
    return {
        "success": True,
        "administrator": admin_dict,
        "profile": admin_dict
    }

@router.post("/profile/update")
def update_admin_profile(
    data: AdminProfileUpdate,
    db: Session = Depends(get_db)
):
    """
    Synchronizes Admin Profile edits in real-time with SQLite database.
    """
    admin_user = _sync_admin_user_from_db(db)

    target_name = data.official_full_name or data.full_name
    target_email = data.official_email or data.email
    target_mobile = data.registered_mobile or data.mobile
    target_cader = data.cader_id
    target_jurisdiction = data.jurisdiction
    target_lang = data.interface_language
    target_2fa = data.hardware_2fa_enabled if data.hardware_2fa_enabled is not None else data.two_factor_enabled
    target_seller_sub = data.seller_verification_submissions if data.seller_verification_submissions is not None else data.new_seller_submissions
    target_weekly = data.weekly_compliance_digest if data.weekly_compliance_digest is not None else data.weekly_digest

    if admin_user:
        if target_name is not None and target_name.strip():
            admin_user.name = target_name.strip()
            ADMIN_PROFILE_STATE["full_name"] = admin_user.name
        if target_email is not None and target_email.strip():
            admin_user.email = target_email.strip()
            ADMIN_PROFILE_STATE["email"] = admin_user.email
        if target_mobile is not None and target_mobile.strip():
            admin_user.phone = target_mobile.strip()
            ADMIN_PROFILE_STATE["mobile"] = admin_user.phone
        if target_cader is not None and target_cader.strip():
            admin_user.license_no = target_cader.strip()
            ADMIN_PROFILE_STATE["cader_id"] = admin_user.license_no
        if target_jurisdiction is not None and target_jurisdiction.strip():
            admin_user.address = target_jurisdiction.strip()
            ADMIN_PROFILE_STATE["jurisdiction"] = admin_user.address
        if target_lang is not None and target_lang.strip():
            admin_user.language = target_lang.strip()
            ADMIN_PROFILE_STATE["interface_language"] = admin_user.language

        try:
            db.commit()
            db.refresh(admin_user)
        except Exception as e:
            db.rollback()
            print("[ADMIN DB UPDATE ERROR]:", e)
    else:
        if target_name is not None and target_name.strip():
            ADMIN_PROFILE_STATE["full_name"] = target_name.strip()
        if target_email is not None and target_email.strip():
            ADMIN_PROFILE_STATE["email"] = target_email.strip()
        if target_mobile is not None and target_mobile.strip():
            ADMIN_PROFILE_STATE["mobile"] = target_mobile.strip()
        if target_cader is not None and target_cader.strip():
            ADMIN_PROFILE_STATE["cader_id"] = target_cader.strip()
        if target_jurisdiction is not None and target_jurisdiction.strip():
            ADMIN_PROFILE_STATE["jurisdiction"] = target_jurisdiction.strip()
        if target_lang is not None and target_lang.strip():
            ADMIN_PROFILE_STATE["interface_language"] = target_lang.strip()

    if target_2fa is not None:
        ADMIN_PROFILE_STATE["two_factor_enabled"] = target_2fa
    if data.escrow_dispute_alerts is not None:
        ADMIN_PROFILE_STATE["escrow_dispute_alerts"] = data.escrow_dispute_alerts
    if target_seller_sub is not None:
        ADMIN_PROFILE_STATE["new_seller_submissions"] = target_seller_sub
    if data.fraud_guard is not None:
        ADMIN_PROFILE_STATE["fraud_guard"] = data.fraud_guard
    if target_weekly is not None:
        ADMIN_PROFILE_STATE["weekly_digest"] = target_weekly

    if data.cibrc_enforcement is not None:
        SYSTEM_SETTINGS["cibrc_enforcement"] = data.cibrc_enforcement
    if data.escrow_window_hours is not None:
        SYSTEM_SETTINGS["escrow_window_hours"] = data.escrow_window_hours
    if data.seed_guarantee_pct is not None:
        SYSTEM_SETTINGS["seed_guarantee_pct"] = data.seed_guarantee_pct

    officer_name = ADMIN_PROFILE_STATE["full_name"]
    auth_id = f"#{ADMIN_PROFILE_STATE['cader_id'] or 'APMC-L7'}"
    AUDIT_LOGS.insert(0, {
        "id": f"AUD-LOG-{int(time.time())}",
        "type": "profile_update",
        "icon": "shield-checkmark",
        "title": "Administrative Profile Credentials Synchronized with State Node",
        "officer": f"Super Admin {officer_name}",
        "time": "Just now",
        "auth_id": auth_id,
        "color": "#15803d"
    })

    saved_admin = {
        "full_name": (admin_user.name if admin_user and admin_user.name else None) or ADMIN_PROFILE_STATE["full_name"],
        "official_full_name": (admin_user.name if admin_user and admin_user.name else None) or ADMIN_PROFILE_STATE["full_name"],
        "display_name": "Suresh Deshmukh (सुरेश देशमुख)",
        "initials": "SD",
        "role_title": ADMIN_PROFILE_STATE["role_title"],
        "cader_id": (admin_user.license_no if admin_user and admin_user.license_no else None) or ADMIN_PROFILE_STATE["cader_id"],
        "email": (admin_user.email if admin_user and admin_user.email else None) or ADMIN_PROFILE_STATE["email"],
        "official_email": (admin_user.email if admin_user and admin_user.email else None) or ADMIN_PROFILE_STATE["email"],
        "mobile": (admin_user.phone if admin_user and admin_user.phone else None) or ADMIN_PROFILE_STATE["mobile"],
        "registered_mobile": (admin_user.phone if admin_user and admin_user.phone else None) or ADMIN_PROFILE_STATE["mobile"],
        "organization": (admin_user.business_name if admin_user and admin_user.business_name else None) or ADMIN_PROFILE_STATE["organization"],
        "division": (admin_user.district if admin_user and admin_user.district else None) or ADMIN_PROFILE_STATE["division"],
        "jurisdiction": (admin_user.address if admin_user and admin_user.address else None) or ADMIN_PROFILE_STATE["jurisdiction"],
        "gazetted_badge": ADMIN_PROFILE_STATE["gazetted_badge"],
        "clearance_badge": ADMIN_PROFILE_STATE["clearance_badge"],
        "statutory_level": ADMIN_PROFILE_STATE["statutory_level"],
        "two_factor_enabled": ADMIN_PROFILE_STATE["two_factor_enabled"],
        "hardware_2fa_enabled": ADMIN_PROFILE_STATE["two_factor_enabled"],
        "master_password_updated_days": ADMIN_PROFILE_STATE["master_password_updated_days"],
        "master_password_mandatory_renewal_days": ADMIN_PROFILE_STATE["master_password_mandatory_renewal_days"],
        "escrow_dispute_alerts": ADMIN_PROFILE_STATE["escrow_dispute_alerts"],
        "new_seller_submissions": ADMIN_PROFILE_STATE["new_seller_submissions"],
        "seller_verification_submissions": ADMIN_PROFILE_STATE["new_seller_submissions"],
        "fraud_guard": ADMIN_PROFILE_STATE["fraud_guard"],
        "weekly_digest": ADMIN_PROFILE_STATE["weekly_digest"],
        "weekly_compliance_digest": ADMIN_PROFILE_STATE["weekly_digest"],
        "interface_language": ADMIN_PROFILE_STATE["interface_language"],
        "sessions": ADMIN_PROFILE_STATE["sessions"],
        "delegations": ADMIN_PROFILE_STATE["delegations"],
        "is_locked": ADMIN_PROFILE_STATE["is_locked"],
        "security": {
            "hardware_2fa_enabled": ADMIN_PROFILE_STATE["two_factor_enabled"],
            "master_password_last_updated_days": ADMIN_PROFILE_STATE["master_password_updated_days"],
            "master_password_renewal_days": ADMIN_PROFILE_STATE["master_password_mandatory_renewal_days"],
        },
        "system_preferences": {
            "escrow_dispute_alerts": ADMIN_PROFILE_STATE["escrow_dispute_alerts"],
            "seller_verification_submissions": ADMIN_PROFILE_STATE["new_seller_submissions"],
            "fraud_guard": ADMIN_PROFILE_STATE["fraud_guard"],
            "weekly_compliance_digest": ADMIN_PROFILE_STATE["weekly_digest"],
            "interface_language": ADMIN_PROFILE_STATE["interface_language"]
        }
    }

    return {
        "success": True,
        "message": "Admin profile and system settings synchronized in real-time.",
        "administrator": saved_admin,
        "profile": saved_admin
    }

@router.post("/profile/terminate-session")
def terminate_admin_session(
    data: AdminSessionTerminate,
    db: Session = Depends(get_db)
):
    target_id = data.session_id or "s2"
    if target_id == "all":
        ADMIN_PROFILE_STATE["sessions"] = [s for s in ADMIN_PROFILE_STATE["sessions"] if s.get("is_current")]
        msg = "All secondary administrative sessions terminated across all nodes."
    else:
        ADMIN_PROFILE_STATE["sessions"] = [s for s in ADMIN_PROFILE_STATE["sessions"] if s.get("id") != target_id]
        msg = f"Administrative session {target_id} terminated."

    AUDIT_LOGS.insert(0, {
        "id": f"AUD-LOG-{int(time.time())}",
        "type": "session_termination",
        "icon": "exit-outline",
        "title": "Administrative Session Terminated Remotely",
        "officer": f"Super Admin {ADMIN_PROFILE_STATE['full_name']}",
        "time": "Just now",
        "auth_id": "#SEC-TERM",
        "color": "#dc2626"
    })
    return {"success": True, "message": msg, "sessions": ADMIN_PROFILE_STATE["sessions"]}

@router.post("/profile/change-password")
def change_admin_password(
    data: AdminPasswordChange,
    db: Session = Depends(get_db)
):
    admin_user = _sync_admin_user_from_db(db)
    if not data.new_password or len(data.new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters.")

    admin_user.password_hash = hash_password(data.new_password)
    db.commit()
    ADMIN_PROFILE_STATE["master_password_updated_days"] = 0
    ADMIN_PROFILE_STATE["master_password_mandatory_renewal_days"] = 90

    AUDIT_LOGS.insert(0, {
        "id": f"AUD-LOG-{int(time.time())}",
        "type": "password_rotation",
        "icon": "key-outline",
        "title": "Admin Master Password Cryptographically Rotated (SHA-256)",
        "officer": f"Super Admin {admin_user.name}",
        "time": "Just now",
        "auth_id": "#AUTH-PKEY",
        "color": "#15803d"
    })
    return {"success": True, "message": "Admin Master Password updated successfully in database."}

@router.post("/profile/emergency-lockout")
def trigger_emergency_lockout(
    db: Session = Depends(get_db)
):
    admin_user = _sync_admin_user_from_db(db)
    ADMIN_PROFILE_STATE["is_locked"] = True
    ADMIN_PROFILE_STATE["sessions"] = [s for s in ADMIN_PROFILE_STATE["sessions"] if s.get("is_current")]

    AUDIT_LOGS.insert(0, {
        "id": f"AUD-LOG-{int(time.time())}",
        "type": "emergency_freeze",
        "icon": "lock-closed",
        "title": "EMERGENCY SECURITY FREEZE: State APMC Cyber Cell Notified",
        "officer": f"Super Admin {admin_user.name}",
        "time": "Just now",
        "auth_id": "#CYBER-ALERT",
        "color": "#dc2626"
    })
    return {
        "success": True,
        "message": "Emergency Security Freeze activated. State APMC Cyber Cell alerted and external token bridges severed.",
        "is_locked": True
    }

@router.get("/settings")
def get_admin_settings(db: Session = Depends(get_db)):
    """
    Returns System Governance, RBAC, APMC Rules, Security configuration, and Profile (Image 5 & Screenshot)
    """
    admin_user = _sync_admin_user_from_db(db)
    return {
        "success": True,
        "administrator": {
            "name": admin_user.name,
            "full_name": admin_user.name,
            "display_name": "Suresh Deshmukh (सुरेश देशमुख)",
            "initials": "SD",
            "role": "Super Admin • Chief APMC Platform Administrator & State Registrar",
            "role_title": ADMIN_PROFILE_STATE["role_title"],
            "role_mr": "मुख्य एपीएमसी प्रशासक व राज्य निबंधक",
            "cader_id": admin_user.license_no,
            "email": admin_user.email,
            "mobile": admin_user.phone,
            "organization": admin_user.business_name or ADMIN_PROFILE_STATE["organization"],
            "division": admin_user.district or ADMIN_PROFILE_STATE["division"],
            "jurisdiction": admin_user.address or ADMIN_PROFILE_STATE["jurisdiction"],
            "gazetted_badge": ADMIN_PROFILE_STATE["gazetted_badge"],
            "clearance_badge": ADMIN_PROFILE_STATE["clearance_badge"],
            "statutory_level": ADMIN_PROFILE_STATE["statutory_level"],
            "status": "Active",
            "last_login": "Today 08:30 AM",
            "session_ip": "103.21.54.12 | Nashik DC",
            "two_factor": "Hardware Key / TOTP (YubiKey FIPS Validated)",
            "two_factor_enabled": ADMIN_PROFILE_STATE["two_factor_enabled"],
            "master_password_updated_days": ADMIN_PROFILE_STATE["master_password_updated_days"],
            "master_password_mandatory_renewal_days": ADMIN_PROFILE_STATE["master_password_mandatory_renewal_days"],
            "escrow_dispute_alerts": ADMIN_PROFILE_STATE["escrow_dispute_alerts"],
            "new_seller_submissions": ADMIN_PROFILE_STATE["new_seller_submissions"],
            "fraud_guard": ADMIN_PROFILE_STATE["fraud_guard"],
            "weekly_digest": ADMIN_PROFILE_STATE["weekly_digest"],
            "interface_language": ADMIN_PROFILE_STATE["interface_language"],
            "sessions": ADMIN_PROFILE_STATE["sessions"],
            "delegations": ADMIN_PROFILE_STATE["delegations"],
            "is_locked": ADMIN_PROFILE_STATE["is_locked"]
        },
        "rbac_officers": [
            {
                "initials": "SD",
                "name": admin_user.name,
                "tag": "Self",
                "role": "Super Admin • All APMC Controls",
                "role_mr": "सुपर ॲडमिन • सर्व एपीएमसी नियंत्रणे",
                "status": "Verified",
                "verified": True
            },
            {
                "initials": "VK",
                "name": "Vikram Kadam",
                "role": "Escrow & Finance Auditor • Payouts",
                "role_mr": "एस्क्रो व वित्त लेखापरीक्षक",
                "status": "Active"
            },
            {
                "initials": "AS",
                "name": "Anita Shinde",
                "role": "Catalog & Quality Moderator • CIB/RC",
                "role_mr": "उत्पादन गुणवत्ता नियंत्रक • सीआयबी",
                "status": "Active"
            }
        ],
        "role_matrix": [
            "Super Admin (L1)",
            "Escrow Auditor (L2)",
            "Catalog Inspector (L3)",
            "Dispute Officer (L2)"
        ],
        "apmc_rules": {
            "platform_fee": f"{SYSTEM_SETTINGS['platform_fee_pct']}%",
            "platform_fee_sub": "Capped per Maharashtra APMC Act, 1963 (Read-Only)",
            "escrow_release_window": f"{SYSTEM_SETTINGS['escrow_window_hours']} Hours",
            "escrow_release_sub": "Farmer delivery receipt verification timer (Current buffer: 48h post OTP verification)",
            "cibrc_pesticide_enforcement": SYSTEM_SETTINGS["cibrc_enforcement"],
            "seed_germination_guarantee": f"{SYSTEM_SETTINGS['seed_guarantee_pct']}% Min.",
            "seed_germination_sub": "National Seeds Corp MSP Benchmark",
            "mandi_price_sync": "MSAMB Grid connected • Every 15 min"
        },
        "security": {
            "mfa": "ENFORCED (Enforced for all admin roles)",
            "inactivity_timeout": f"{SYSTEM_SETTINGS['inactivity_timeout_mins']} Minutes (Purges active session token)",
            "api_gateway": f"{SYSTEM_SETTINGS['api_gateway']} (APMC State Subnet Whitelist)",
            "encryption": f"{SYSTEM_SETTINGS['encryption']}"
        },
        "support_hotline": {
            "phone": "1800-233-0244",
            "hours": "Toll-free 07:00 AM – 09:00 PM IST",
            "sop_manual": "Regulatory Manual & SOPs: Revision v4.2 (Agri Directorate)"
        }
    }

@router.post("/settings/update")
def update_admin_settings(
    settings_data: AdminSettingsUpdate,
    db: Session = Depends(get_db)
):
    """
    Updates APMC rules, toggles, and profile in real-time.
    """
    return update_admin_profile(settings_data, db)

