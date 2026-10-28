"""
Comprehensive Test:
1. Seller Registration with Document Upload (Camera / Folder simulated)
2. Seller Dashboard Profile Avatar (Circular image of seller)
3. Seller Dashboard Shop Banner (Landscape image of shop)
4. Independent persistence in database without mutual overwriting
"""
import base64
import sqlite3
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

# 1x1 green pixel PNG base64
SAMPLE_PNG_BASE64 = (
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk"
    "+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
)

def run_tests():
    print("=" * 70)
    print("TEST: SELLER REGISTRATION DOCUMENT UPLOADS & PROFILE CIRCLE/BANNER")
    print("=" * 70)

    # Step 1: Upload a business license document (simulating camera capture or folder select)
    print("\n[Step 1] Uploading Seller Business License Document (Camera/Folder)...")
    doc_res = client.post("/api/auth/upload/image-base64", json={
        "image_base64": SAMPLE_PNG_BASE64,
        "content_type": "image/png",
        "prefix": "license_doc"
    })
    assert doc_res.status_code == 200, f"Doc upload failed: {doc_res.text}"
    doc_data = doc_res.json()
    assert doc_data["success"] is True
    license_doc_url = doc_data["url"]
    print(f"  -> License Document uploaded successfully: {license_doc_url}")

    # Step 2: Upload a Circular Seller Personal Avatar
    print("\n[Step 2] Uploading Circular Seller Personal Image (Avatar)...")
    avatar_res = client.post("/api/auth/upload/image-base64", json={
        "image_base64": SAMPLE_PNG_BASE64,
        "content_type": "image/jpeg",
        "prefix": "seller_avatar"
    })
    assert avatar_res.status_code == 200
    seller_avatar_url = avatar_res.json()["url"]
    print(f"  -> Circular Seller Avatar uploaded: {seller_avatar_url}")

    # Step 3: Upload a Landscape Storefront Banner Image
    print("\n[Step 3] Uploading Landscape Storefront Banner Image (Shop)...")
    banner_res = client.post("/api/auth/upload/image-base64", json={
        "image_base64": SAMPLE_PNG_BASE64,
        "content_type": "image/jpeg",
        "prefix": "shop_banner"
    })
    assert banner_res.status_code == 200
    shop_banner_url = banner_res.json()["url"]
    print(f"  -> Landscape Shop Banner uploaded: {shop_banner_url}")

    # Step 4: Register Seller with Document URL
    print("\n[Step 4] Registering New Seller with Document Upload...")
    import time
    unique_suffix = int(time.time())
    unique_phone = f"98{str(unique_suffix)[-8:]}"
    unique_email = f"seller_{unique_suffix}@gmail.com"

    reg_payload = {
        "name": "Rameshwar G. Patil",
        "phone": unique_phone,
        "email": unique_email,
        "password": "Password@123",
        "role": "seller",
        "state": "Maharashtra",
        "district": "Nashik",
        "village_taluka": "Niphad",
        "pincode": "422303",
        "business_name": "Patil Krushi Kendra & Nursery",
        "license_no": f"MH-AGRI-{unique_suffix}",
        "address": "Shop No. 12, APMC Market Yard, Niphad",
        "product_categories": "Seeds, Fertilizers, Crop Protection",
        "language": "mr",
        "document_url": license_doc_url,
        "banner_url": shop_banner_url
    }

    reg_res = client.post("/api/auth/register", json=reg_payload)
    assert reg_res.status_code == 200, f"Registration failed: {reg_res.text}"
    reg_data = reg_res.json()
    new_user_id = reg_data["user"]["id"]
    print(f"  -> Seller Registered! ID: {new_user_id}, Name: {reg_data['user']['name']}")

    # Step 5: Update Seller Profile (Separate Avatar and Banner)
    print("\n[Step 5] Updating Seller Profile - Setting Circular Avatar and Landscape Banner...")
    update_res = client.put(f"/api/auth/profile/{new_user_id}", json={
        "avatar_url": seller_avatar_url,
        "banner_url": shop_banner_url
    })
    assert update_res.status_code == 200, f"Update profile failed: {update_res.text}"
    updated_user = update_res.json()["user"]

    print(f"  -> Updated user avatar_url : {updated_user['avatar_url']}")
    print(f"  -> Updated user banner_url : {updated_user['banner_url']}")
    print(f"  -> Registered document_url : {updated_user['document_url']}")

    # Verify they are separate and NOT overwriting each other
    assert updated_user["avatar_url"] == seller_avatar_url, "Avatar URL does not match"
    assert updated_user["banner_url"] == shop_banner_url, "Banner URL does not match"
    assert updated_user["avatar_url"] != updated_user["banner_url"], "Avatar and Banner must be distinct!"
    assert updated_user["document_url"] == license_doc_url, "Document URL does not match"

    # Step 6: Verify Directly in SQLite DB
    print("\n[Step 6] Direct SQLite Database Verification...")
    conn = sqlite3.connect("d:/Btech/Kisan-Nursery-Backend/kisan_nursery.db")
    cur = conn.cursor()
    cur.execute(
        "SELECT id, name, avatar_url, banner_url, document_url, business_name FROM users WHERE id = ?",
        (new_user_id,)
    )
    row = cur.fetchone()
    conn.close()

    print(f"  -> DB Record: ID={row[0]}, Name={row[1]}")
    print(f"     Circular Avatar : {row[2]}")
    print(f"     Landscape Banner: {row[3]}")
    print(f"     Document URL    : {row[4]}")
    print(f"     Business Name   : {row[5]}")

    assert row[2] == seller_avatar_url, "DB avatar_url mismatch"
    assert row[3] == shop_banner_url, "DB banner_url mismatch"
    assert row[4] == license_doc_url, "DB document_url mismatch"

    print("\n" + "=" * 70)
    print("ALL TESTS PASSED! SELLER REGISTRATION DOCUMENT UPLOAD AND")
    print("SELLER PROFILE CIRCLE AVATAR & LANDSCAPE SHOP BANNER FULLY VERIFIED!")
    print("=" * 70)

if __name__ == "__main__":
    run_tests()
