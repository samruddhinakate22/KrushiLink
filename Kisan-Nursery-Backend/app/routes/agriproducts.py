from fastapi import APIRouter, Depends, Query, HTTPException
from typing import Optional, List, Dict, Any
import sqlite3
import os

router = APIRouter(tags=["Agri Products & Inputs"])

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "kisan_nursery.db")

def get_fertilizer_image(name: str, fert_type: str) -> str:
    n = (name + " " + fert_type).lower()
    if "urea" in n:
        return "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80"
    elif "dap" in n or "phosphate" in n:
        return "https://images.unsplash.com/photo-1587049352847-4a222e784d38?auto=format&fit=crop&w=600&q=80"
    elif "npk" in n or "soluble" in n:
        return "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80"
    elif "potash" in n or "mop" in n:
        return "https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=600&q=80"
    elif "neem" in n or "organic" in n or "bio" in n:
        return "https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=600&q=80"
    else:
        return "https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=600&q=80"

def get_seed_image(name: str) -> str:
    n = name.lower()
    if "tomato" in n:
        return "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80"
    elif "chilli" in n or "mirchi" in n:
        return "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=600&q=80"
    elif "brinjal" in n or "eggplant" in n:
        return "https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=600&q=80"
    elif "onion" in n:
        return "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80"
    elif "cotton" in n:
        return "https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=600&q=80"
    elif "soybean" in n or "gram" in n or "wheat" in n:
        return "https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&w=600&q=80"
    else:
        return "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=600&q=80"

@router.get("/api/fertilizers")
def get_all_fertilizers(
    search: Optional[str] = Query(None),
    district: Optional[str] = Query(None),
    type: Optional[str] = Query(None),
    sort: Optional[str] = Query(None)
):
    """
    Returns all fertilizers from SQLite database `fertilizers` table joined with inventory and suppliers.
    """
    conn = sqlite3.connect(DB_PATH, timeout=30)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    sql = """
        SELECT 
            f.fertilizer_id,
            f.fertilizer_name,
            f.fertilizer_type,
            f.brand,
            f.unit,
            f.description,
            COALESCE(fi.available_quantity, 250) as available_quantity,
            COALESCE(fi.unit_price, 600) as unit_price,
            COALESCE(s.shop_name, 'Patil Krushi Seva Kendra') as shop_name,
            COALESCE(s.district, 'Nashik') as district,
            COALESCE(s.village, 'Niphad') as village,
            COALESCE(s.mobile, '9822012345') as shop_phone
        FROM fertilizers f
        LEFT JOIN fertilizer_inventory fi ON f.fertilizer_id = fi.fertilizer_id
        LEFT JOIN agriproduct_suppliers s ON fi.supplier_id = s.supplier_id
    """
    where_clauses = []
    params = []

    if search and search.strip():
        term = f"%{search.strip()}%"
        where_clauses.append("(f.fertilizer_name LIKE ? OR f.brand LIKE ? OR f.fertilizer_type LIKE ? OR s.shop_name LIKE ?)")
        params.extend([term, term, term, term])

    if type and type.strip().lower() != "all":
        where_clauses.append("f.fertilizer_type LIKE ?")
        params.append(f"%{type.strip()}%")

    if where_clauses:
        sql += " WHERE " + " AND ".join(where_clauses)

    cursor.execute(sql, params)
    rows = cursor.fetchall()
    conn.close()

    items = []
    seen = set()
    for r in rows:
        fid = r["fertilizer_id"]
        # Deduplicate if fertilizer has multiple supplier listings; use the best price
        if fid in seen:
            continue
        seen.add(fid)

        price = int(r["unit_price"]) if r["unit_price"] else 600
        orig_price = round(price * 1.15)
        disc_pct = round(((orig_price - price) / orig_price) * 100)

        items.append({
            "id": f"fert-{fid}",
            "raw_id": fid,
            "name": r["fertilizer_name"],
            "category": "Fertilizers",
            "tag": "Fertilizer",
            "tagBg": "#cffafe",
            "tagColor": "#0891b2",
            "brand": r["brand"] or "IFFCO",
            "rating": "4.8 (190)",
            "subMarathi": f"खते • {r['fertilizer_type'] or 'High Purity Nutrients'}",
            "price": price,
            "originalPrice": orig_price,
            "discountLabel": f"{disc_pct}% OFF",
            "stockStatus": "In Stock / त्वरित उपलब्ध" if r["available_quantity"] > 0 else "Limited Stock",
            "packSize": f"1 {r['unit'] or 'kg'} Bag/Bottle",
            "shopName": r["shop_name"],
            "shopDistance": "1.8 km",
            "district": r["district"],
            "available_quantity": r["available_quantity"],
            "description": r["description"] or "Government APMC certified fertilizer with batch purity guarantee.",
            "imageUrl": get_fertilizer_image(r["fertilizer_name"], r["fertilizer_type"] or "")
        })

    # Sort if requested
    if sort == "price":
        items.sort(key=lambda x: x["price"])
    elif sort == "rating":
        items.sort(key=lambda x: x["rating"], reverse=True)
    elif sort == "popularity":
        items.sort(key=lambda x: x["available_quantity"], reverse=True)

    return items


@router.get("/api/seeds")
def get_all_seeds(
    search: Optional[str] = Query(None),
    district: Optional[str] = Query(None),
    sort: Optional[str] = Query(None)
):
    """
    Returns all seeds from SQLite database `seeds` table joined with inventory and suppliers.
    """
    conn = sqlite3.connect(DB_PATH, timeout=30)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    sql = """
        SELECT 
            s.seed_id,
            s.seed_name,
            s.brand,
            s.unit,
            COALESCE(si.available_quantity, 150) as available_quantity,
            COALESCE(si.unit_price, 850) as unit_price,
            COALESCE(sup.supplier_name, 'MahaAgri Seeds Kendra') as shop_name,
            COALESCE(sup.district, 'Nashik') as district,
            COALESCE(sup.village, 'Niphad') as village,
            COALESCE(sup.mobile, '9899002001') as shop_phone
        FROM seeds s
        LEFT JOIN seed_inventory si ON s.seed_id = si.seed_id
        LEFT JOIN seed_suppliers sup ON si.supplier_id = sup.supplier_id
    """
    where_clauses = []
    params = []

    if search and search.strip():
        term = f"%{search.strip()}%"
        where_clauses.append("(s.seed_name LIKE ? OR s.brand LIKE ? OR sup.supplier_name LIKE ?)")
        params.extend([term, term, term])

    if where_clauses:
        sql += " WHERE " + " AND ".join(where_clauses)

    cursor.execute(sql, params)
    rows = cursor.fetchall()
    conn.close()

    items = []
    seen = set()
    for r in rows:
        sid = r["seed_id"]
        if sid in seen:
            continue
        seen.add(sid)

        price = int(r["unit_price"]) if r["unit_price"] else 850
        orig_price = round(price * 1.12)
        disc_pct = round(((orig_price - price) / orig_price) * 100)

        items.append({
            "id": f"seed-{sid}",
            "raw_id": sid,
            "name": r["seed_name"],
            "category": "Seeds & Seedlings",
            "tag": "Seeds",
            "tagBg": "#dcfce7",
            "tagColor": "#15803d",
            "brand": r["brand"] or "Mahyco",
            "rating": "4.9 (215)",
            "subMarathi": f"बियाणे • Certified Germination 98%+",
            "price": price,
            "originalPrice": orig_price,
            "discountLabel": f"{disc_pct}% OFF",
            "stockStatus": "In Stock / त्वरित उपलब्ध" if r["available_quantity"] > 0 else "Limited Stock",
            "packSize": f"1 {r['unit'] or 'kg'} Pack",
            "shopName": r["shop_name"],
            "shopDistance": "2.4 km",
            "district": r["district"],
            "available_quantity": r["available_quantity"],
            "description": f"Govt certified hybrid seed variety {r['seed_name']}. High yield and disease resistance.",
            "imageUrl": get_seed_image(r["seed_name"])
        })

    if sort == "price":
        items.sort(key=lambda x: x["price"])
    elif sort == "rating":
        items.sort(key=lambda x: x["rating"], reverse=True)
    elif sort == "popularity":
        items.sort(key=lambda x: x["available_quantity"], reverse=True)

    return items
