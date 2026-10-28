import requests
import json
import os
import sys
import sqlite3
from pathlib import Path

if sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

import socket

def get_local_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('8.8.8.8', 80))
        ip = s.getsockname()[0]
    except Exception:
        ip = '127.0.0.1'
    finally:
        s.close()
    return ip

BASE_URL_LOCAL = "http://127.0.0.1:8000"
BASE_URL_LAN = f"http://{get_local_ip()}:8000"

def run_tests():
    print("=" * 60)
    print("      KRUSHILINK E2E CONNECTIVITY & DATABASE VERIFICATION")
    print("=" * 60)

    # 1. Health & Root checks
    print("\n[1/8] Verifying Localhost and Network LAN API Health...")
    r_local = requests.get(f"{BASE_URL_LOCAL}/health", timeout=5)
    assert r_local.status_code == 200, f"Local health failed: {r_local.text}"
    print(f"  [OK] Localhost (127.0.0.1:8000) Health: {r_local.json()}")

    try:
        r_lan = requests.get(f"{BASE_URL_LAN}/health", timeout=5)
        print(f"  [OK] Network LAN ({BASE_URL_LAN}) Health: {r_lan.json()}")
    except Exception as e:
        print(f"  [!] LAN IP check note: {e}")

    r_root = requests.get(f"{BASE_URL_LOCAL}/", timeout=5)
    root_json = r_root.json()
    assert "KrushiLink" in root_json["app"], f"Branding not KrushiLink: {root_json}"
    print(f"  [OK] App Name: {root_json['app']} | DB: {root_json['database']}")

    # 2. Database Nurseries
    print("\n[2/8] Verifying Real-Time Nurseries from SQLite Database...")
    r_nurseries = requests.get(f"{BASE_URL_LOCAL}/api/nurseries", timeout=5)
    assert r_nurseries.status_code == 200
    nurseries = r_nurseries.json()
    assert len(nurseries) > 0, "No nurseries found in database!"
    print(f"  [OK] Fetched {len(nurseries)} nurseries directly from database.")
    first_nursery = nurseries[0]
    print(f"    - Sample Nursery: '{first_nursery['name']}' in {first_nursery['district']}, Rating: {first_nursery['rating']} stars")
    print(f"    - Speciality: {first_nursery['speciality']}")

    # 3. Database Crops & Saplings
    print("\n[3/8] Verifying Real-Time Crops & Saplings from SQLite Database...")
    r_crops = requests.get(f"{BASE_URL_LOCAL}/api/crops", timeout=5)
    assert r_crops.status_code == 200
    crops = r_crops.json()
    assert len(crops) > 0, "No crops found in database!"
    print(f"  [OK] Fetched {len(crops)} crop listings from database with joined nurseries.")
    for sample in crops[:3]:
        print(f"    - Crop: {sample['name']} ({sample['variety']}) | Price: Rs.{sample['price_per_plant']} | Nursery: {sample['nursery_name']} ({sample['nursery_district']})")

    # 4. Nursery Details with Crops & Reviews
    print("\n[4/8] Verifying Nursery Details Deep Query...")
    n_id = first_nursery["id"]
    r_details = requests.get(f"{BASE_URL_LOCAL}/api/nurseries/{n_id}", timeout=5)
    assert r_details.status_code == 200
    det = r_details.json()
    print(f"  [OK] Nursery '{det['nursery']['name']}' loaded with {len(det['crops'])} crops and {len(det['reviews'])} verified reviews.")

    # 5. Soil & Agro Recommendations
    print("\n[5/8] Verifying Soil & Agronomic Recommendations...")
    r_soil = requests.get(f"{BASE_URL_LOCAL}/api/recommendations/soil?district=Kolhapur", timeout=5)
    assert r_soil.status_code == 200
    soil = r_soil.json()
    print(f"  [OK] District: {soil['district']} | Soil: {soil['soil_type']}")
    print(f"    Top Recommended Crop: {soil['recommended_crops'][0]['crop']} ({soil['recommended_crops'][0]['variety']})")

    # 6. Mailing Method & OTP Verification (KrushiLink Branding)
    print("\n[6/8] Verifying Real-Time KrushiLink Email Dispatch & OTP Login...")
    test_email = "omsalokhe2004@gmail.com"
    r_send = requests.post(f"{BASE_URL_LOCAL}/api/auth/send-otp", json={"identifier": test_email, "type": "email"}, timeout=15)
    assert r_send.status_code == 200, f"Send OTP failed: {r_send.text}"
    send_json = r_send.json()
    print(f"  [OK] KrushiLink OTP Email Sent: {send_json['message']}")

    # Get OTP from database to test verification
    db_path = Path(__file__).resolve().parent / "kisan_nursery.db"
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute("SELECT otp_code FROM otp_verifications WHERE identifier = ? ORDER BY created_at DESC LIMIT 1", (test_email,))
    row = cur.fetchone()
    conn.close()
    assert row is not None, "No OTP recorded in database!"
    otp_code = row[0]
    print(f"  [OK] Retrieved Dispatched OTP from DB: {otp_code}")

    r_verify = requests.post(f"{BASE_URL_LOCAL}/api/auth/verify-otp", json={
        "identifier": test_email,
        "otp": otp_code,
        "name": "Om Salokhe",
        "language": "mr"
    }, timeout=10)
    assert r_verify.status_code == 200, f"Verify OTP failed: {r_verify.text}"
    user_data = r_verify.json()
    user_id = user_data["user"]["id"]
    print(f"  [OK] Authentication Verified: User ID #{user_id} ({user_data['user']['name']}) logged in successfully!")

    # 7. Order Placement in Database
    print("\n[7/8] Verifying Live Escrow Order Booking in SQLite Database...")
    r_order = requests.post(f"{BASE_URL_LOCAL}/api/orders", json={
        "user_id": user_id,
        "nursery_id": n_id,
        "crop_name": "Tomato",
        "variety": "Arka Rakshak",
        "quantity": 100,
        "price_per_unit": 3.5,
        "total_amount": 350.0,
        "delivery_address": "Farm Gat No 42, Kasarwadi",
        "delivery_district": "Kolhapur",
        "contact_phone": "9888001001"
    }, timeout=5)
    assert r_order.status_code == 200, f"Create order failed: {r_order.text}"
    order_res = r_order.json()
    print(f"  [OK] Booking Created: Order Number '{order_res['order']['order_number']}' | Status: {order_res['order']['status']}")
    print(f"    Advance Escrow: Rs.{order_res['order']['advance_escrow_paid']} (20% Kisan Escrow Deposit)")

    # 8. User Orders Query
    r_user_orders = requests.get(f"{BASE_URL_LOCAL}/api/orders/user/{user_id}", timeout=5)
    assert r_user_orders.status_code == 200
    user_orders = r_user_orders.json()
    print(f"  [OK] Real-Time User Orders fetched: {len(user_orders)} order(s) found in database.")

    print("\n" + "=" * 60)
    print("      ALL CONNECTIVITY & DATABASE TESTS PASSED SUCCESSFULLY! ")
    print("=" * 60)

if __name__ == "__main__":
    run_tests()
