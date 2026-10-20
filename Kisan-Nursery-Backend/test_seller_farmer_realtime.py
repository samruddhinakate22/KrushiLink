import urllib.request
import json
import sqlite3
import time

BASE_URL = "http://127.0.0.1:8000"

def test_full_realtime_seller_farmer_cycle():
    print("=" * 60)
    print("TESTING REAL-TIME FARMER ORDER -> SELLER ACCEPTANCE LIFECYCLE")
    print("=" * 60)

    # 1. Farmer creates an order (e.g. from FarmerCheckoutView)
    order_payload = {
        "user_id": 1,
        "nursery_id": "patil-krushi-seva-kendra",
        "crop_name": "IFFCO Nano DAP Liquid Fertilizer (500ml)",
        "variety": "Nano Formulation",
        "quantity": 3,
        "price_per_unit": 600.0,
        "total_amount": 1800.0,
        "delivery_address": "Gat No 104, Niphad Road, Nashik",
        "delivery_district": "Nashik",
        "contact_phone": "9822334455"
    }

    req = urllib.request.Request(
        f"{BASE_URL}/api/orders",
        data=json.dumps(order_payload).encode('utf-8'),
        headers={"Content-Type": "application/json"},
        method="POST"
    )
    with urllib.request.urlopen(req) as resp:
        created = json.loads(resp.read().decode('utf-8'))

    order = created["order"]
    order_id = order["id"]
    order_num = order["order_number"]
    print(f"\n[1] Farmer Order Placed Successfully!")
    print(f"    - Order ID: {order_id}")
    print(f"    - Order Number: {order_num}")
    print(f"    - Initial Status: '{order['status']}' (Expected: 'New Order')")
    assert order["status"] == "New Order", f"Expected 'New Order', got {order['status']}"

    # 2. Seller queries real-time orders (SellerHomeDashboardView.tsx loadRealTimeData)
    req_orders = urllib.request.Request(f"{BASE_URL}/api/orders?district=Nashik", method="GET")
    with urllib.request.urlopen(req_orders) as resp:
        seller_orders = json.loads(resp.read().decode('utf-8'))

    matching = [o for o in seller_orders if o["id"] == order_id]
    assert len(matching) > 0, "Seller did not see the new order in real-time query!"
    print(f"\n[2] Seller Dashboard Retrieved New Order in Real-Time!")
    print(f"    - Found Order #{order_num} from {matching[0]['farmer_name']}")
    print(f"    - Total Amount: Rs.{matching[0]['total_amount']}")

    # 3. Seller clicks 'Accept Order' (handleAcceptOrder -> PATCH /api/orders/{id}/status)
    req_accept = urllib.request.Request(
        f"{BASE_URL}/api/orders/{order_id}/status",
        data=json.dumps({"status": "In Progress"}).encode('utf-8'),
        headers={"Content-Type": "application/json"},
        method="PATCH"
    )
    with urllib.request.urlopen(req_accept) as resp:
        accept_res = json.loads(resp.read().decode('utf-8'))

    print(f"\n[3] Seller Accepted Order!")
    print(f"    - Response: {accept_res['message']}")
    print(f"    - New Status: '{accept_res['order']['status']}'")
    assert accept_res["order"]["status"] == "In Progress"

    # 4. Seller clicks 'Mark Ready for Dispatch'
    req_dispatch = urllib.request.Request(
        f"{BASE_URL}/api/orders/{order_id}/status",
        data=json.dumps({"status": "Dispatched"}).encode('utf-8'),
        headers={"Content-Type": "application/json"},
        method="PATCH"
    )
    with urllib.request.urlopen(req_dispatch) as resp:
        dispatch_res = json.loads(resp.read().decode('utf-8'))

    print(f"\n[4] Seller Dispatched Order!")
    print(f"    - Tracking Number: {dispatch_res['order']['tracking_number']}")
    print(f"    - Status: '{dispatch_res['order']['status']}'")
    assert dispatch_res["order"]["status"] == "Dispatched"
    assert dispatch_res["order"]["tracking_number"] is not None

    # 5. Farmer views their updated order in FarmerOrdersView (GET /api/orders/user/1)
    req_farmer = urllib.request.Request(f"{BASE_URL}/api/orders/user/1", method="GET")
    with urllib.request.urlopen(req_farmer) as resp:
        farmer_orders = json.loads(resp.read().decode('utf-8'))

    farmer_matching = [o for o in farmer_orders if o["id"] == order_id]
    assert len(farmer_matching) > 0
    print(f"\n[5] Farmer Views Order Update in Real-Time!")
    print(f"    - Order #{farmer_matching[0]['order_number']} is now: '{farmer_matching[0]['status']}'")
    print(f"    - Carrier Tracking: {farmer_matching[0]['tracking_number']}")

    # 6. Verify directly in SQLite Database
    conn = sqlite3.connect("kisan_nursery.db")
    cur = conn.cursor()
    cur.execute("SELECT order_number, status, tracking_number FROM orders WHERE id = ?", (order_id,))
    row = cur.fetchone()
    conn.close()
    print(f"\n[6] Direct SQLite Database Row Verification:")
    print(f"    - DB Record: {row}")
    assert row[1] == "Dispatched"

    print("\n" + "=" * 60)
    print("ALL REAL-TIME LIFECYCLE TESTS COMPLETED & VERIFIED 100%!")
    print("=" * 60)

if __name__ == "__main__":
    test_full_realtime_seller_farmer_cycle()
