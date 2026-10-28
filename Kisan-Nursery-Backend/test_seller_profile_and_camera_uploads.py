import urllib.request
import json
import base64
import sqlite3

BASE_URL = "http://127.0.0.1:8000"

# 1x1 green PNG pixel base64 for testing
SAMPLE_PNG_BASE64 = (
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk"
    "+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
)

def run_tests():
    print("=" * 65)
    print("TEST: REAL-TIME SELLER PROFILE UPDATE & CAMERA/IMAGE UPLOAD")
    print("=" * 65)

    # 1. Test realtime image upload (simulating camera capture base64 payload)
    print("\n[Step 1] Uploading Real-Time Captured Product Photo (Base64)...")
    upload_payload = {
        "base64_data": SAMPLE_PNG_BASE64,
        "mime_type": "image/png",
        "prefix": "product_cam"
    }
    req = urllib.request.Request(
        f"{BASE_URL}/api/auth/upload/image-base64",
        data=json.dumps(upload_payload).encode('utf-8'),
        headers={"Content-Type": "application/json"},
        method="POST"
    )
    with urllib.request.urlopen(req) as resp:
        upload_res = json.loads(resp.read().decode('utf-8'))

    assert upload_res["success"] is True
    product_img_url = upload_res["url"]
    print(f"  -> Uploaded successfully! Image URL: {product_img_url}")

    # 2. Test Add Product with the realtime uploaded image
    print("\n[Step 2] Registering New Product with Uploaded Photo...")
    crop_payload = {
        "name": "IFFCO Nano Zinc Suspension (500ml)",
        "variety": "Bio-Available Liquid Zinc",
        "category": "Fertilizers & Micronutrients",
        "price_per_plant": 450.0,
        "discount_price": 500.0,
        "available_quantity": 85,
        "min_order_qty": 1,
        "root_health_grade": "MahaAgri Tested",
        "description": "Realtime APMC verified nano-fertilizer with camera-inspected batch packaging",
        "image_url": product_img_url,
        "nursery_id": "1"
    }
    req = urllib.request.Request(
        f"{BASE_URL}/api/crops",
        data=json.dumps(crop_payload).encode('utf-8'),
        headers={"Content-Type": "application/json"},
        method="POST"
    )
    with urllib.request.urlopen(req) as resp:
        crop_res = json.loads(resp.read().decode('utf-8'))
        crop_data = crop_res.get("crop", crop_res)

    print(f"  -> Product created! ID: {crop_data.get('id')}, Name: {crop_data.get('name')}")
    assert crop_data.get("image_url") == product_img_url, "Product image_url does not match uploaded URL"

    # 3. Test Seller Profile Edit (PUT /api/auth/profile/{user_id})
    print("\n[Step 3] Updating Seller Profile & Shop Credentials...")
    # Get a seller user ID from DB
    conn = sqlite3.connect("d:/Btech/Kisan-Nursery-Backend/kisan_nursery.db")
    cur = conn.cursor()
    cur.execute("SELECT id, role, name, email FROM users WHERE role = 'seller' LIMIT 1")
    seller_row = cur.fetchone()
    seller_id = seller_row[0] if seller_row else 1
    conn.close()

    seller_update_payload = {
        "name": "Balasaheb Vikhe Patil",
        "business_name": "Godavari Krushi Seva Mandi Hub",
        "license_no": "MH-APMC-NSK-9901",
        "phone": "9822998877",
        "email": "godavari.krushi@apmc.in",
        "address": "Gala No. 44, New Vegetable Mandi, Dindori Rd, Nashik",
        "district": "Nashik",
        "village_taluka": "Dindori",
        "pincode": "422004",
        "product_categories": "Fertilizers, Hybrid Seeds, Micro-Nutrients, Solar Fencing",
        "avatar_url": product_img_url
    }

    req = urllib.request.Request(
        f"{BASE_URL}/api/auth/profile/{seller_id}",
        data=json.dumps(seller_update_payload).encode('utf-8'),
        headers={"Content-Type": "application/json"},
        method="PUT"
    )
    with urllib.request.urlopen(req) as resp:
        update_res = json.loads(resp.read().decode('utf-8'))

    updated_user = update_res["user"]
    print(f"  -> Profile updated successfully for Seller ID {seller_id}!")
    print(f"     Business Name : {updated_user.get('business_name')}")
    print(f"     Owner Name    : {updated_user.get('name')}")
    print(f"     License No    : {updated_user.get('license_no')}")
    print(f"     Address       : {updated_user.get('address')}")
    print(f"     Categories    : {updated_user.get('product_categories')}")
    print(f"     Avatar URL    : {updated_user.get('avatar_url')}")

    assert updated_user.get("business_name") == "Godavari Krushi Seva Mandi Hub"
    assert updated_user.get("license_no") == "MH-APMC-NSK-9901"
    assert updated_user.get("product_categories") == "Fertilizers, Hybrid Seeds, Micro-Nutrients, Solar Fencing"
    assert updated_user.get("avatar_url") == product_img_url

    # 4. Verify in DB directly
    print("\n[Step 4] Direct Database Verification in SQLite...")
    conn = sqlite3.connect("d:/Btech/Kisan-Nursery-Backend/kisan_nursery.db")
    cur = conn.cursor()
    cur.execute("SELECT name, business_name, license_no, address, product_categories, avatar_url FROM users WHERE id = ?", (seller_id,))
    row = cur.fetchone()
    conn.close()

    print(f"  -> DB Record: name={row[0]}, business_name={row[1]}, license_no={row[2]}, avatar_url={row[5]}")
    assert row[1] == "Godavari Krushi Seva Mandi Hub"
    assert row[2] == "MH-APMC-NSK-9901"

    # 5. Farmer upload verification
    print("\n[Step 5] Uploading Farmer Profile Photo (Base64)...")
    farmer_upload_payload = {
        "base64_data": SAMPLE_PNG_BASE64,
        "mime_type": "image/png",
        "prefix": "farmer_cam"
    }
    req = urllib.request.Request(
        f"{BASE_URL}/api/auth/upload/image-base64",
        data=json.dumps(farmer_upload_payload).encode('utf-8'),
        headers={"Content-Type": "application/json"},
        method="POST"
    )
    with urllib.request.urlopen(req) as resp:
        f_upload_res = json.loads(resp.read().decode('utf-8'))

    assert f_upload_res["success"] is True
    print(f"  -> Farmer photo saved! URL: {f_upload_res['url']}")

    print("\n" + "=" * 65)
    print("ALL TESTS PASSED! REAL-TIME SELLER & FARMER CAMERA/UPLOAD & PROFILE SYNC VERIFIED!")
    print("=" * 65)

if __name__ == "__main__":
    run_tests()
