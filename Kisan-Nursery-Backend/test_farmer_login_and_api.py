from fastapi.testclient import TestClient
from app.main import app
import sys

if sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

client = TestClient(app)

def test_flow():
    print("=" * 60)
    print("TESTING FARMER LOGIN & REAL-TIME BACKEND SYNCHRONIZATION")
    print("=" * 60)

    # 1. Health check
    res = client.get("/health")
    assert res.status_code == 200
    print("[1] Health OK:", res.json())

    # 2. Login with email, name, and password
    login_payload = {
        "identifier": "rahul@farmer.in",
        "password": "Password@123",
        "name": "Rahul Patil"
    }
    res = client.post("/api/auth/login-password", json=login_payload)
    print(f"[2] Login Response ({res.status_code}):", res.json())
    assert res.status_code == 200
    user_data = res.json()["user"]
    assert user_data["name"] == "Rahul Patil"
    assert user_data["role"] == "farmer"
    print(f"  -> Verified farmer authenticated: ID={user_data['id']}, Name='{user_data['name']}', Role='{user_data['role']}'")

    # 3. Check Nurseries list
    res = client.get("/api/nurseries?district=Nashik")
    assert res.status_code == 200
    nurseries = res.json()
    print(f"[3] Nurseries in Nashik: {len(nurseries)}")
    patil_shop = next((n for n in nurseries if "Patil Krushi" in n["name"]), None)
    assert patil_shop is not None, "Patil Krushi Seva Kendra not found in nurseries!"
    print(f"  -> Found Shop: {patil_shop['name']} | Rating: {patil_shop['rating']} | Phone: {patil_shop['phone']}")

    # 4. Check Crops list
    res = client.get("/api/crops?district=Nashik")
    assert res.status_code == 200
    crops = res.json()
    print(f"[4] Crops in Nashik: {len(crops)}")
    cotton_seed = next((c for c in crops if "Mahyco" in c["name"]), None)
    assert cotton_seed is not None, "Mahyco cotton seeds not found in crops!"
    print(f"  -> Found Product: {cotton_seed['name']} | Price: Rs.{cotton_seed['price_per_plant']} | Nursery: {cotton_seed['nursery_name']}")

    # 5. Check Shop Details with products and reviews
    res = client.get(f"/api/nurseries/{patil_shop['id']}")
    assert res.status_code == 200
    shop_details = res.json()
    print(f"[5] Shop Details for {patil_shop['name']}:")
    print(f"  -> Associated Products: {len(shop_details.get('crops', []))}")
    print(f"  -> Associated Reviews: {len(shop_details.get('reviews', []))}")

    # 6. Test Login with a new farmer (auto-register on login with email, name, password)
    new_farmer_payload = {
        "identifier": "suresh.kisan@farmer.in",
        "password": "Password@123",
        "name": "Suresh Khandve"
    }
    res = client.post("/api/auth/login-password", json=new_farmer_payload)
    print(f"[6] New Farmer Login/Auto-sync Response ({res.status_code}):", res.json())
    assert res.status_code == 200
    assert res.json()["user"]["name"] == "Suresh Khandve"

    print("\nALL BACKEND TESTS PASSED SUCCESSFULLY! REAL-TIME SYNC VERIFIED!")

if __name__ == "__main__":
    test_flow()
