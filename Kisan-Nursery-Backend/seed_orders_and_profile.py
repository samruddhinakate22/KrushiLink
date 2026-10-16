import sqlite3
from datetime import datetime

def seed():
    conn = sqlite3.connect("kisan_nursery.db")
    c = conn.cursor()

    # 1. Update user Rahul Patil with verified MahaAgri credentials
    c.execute("""
        UPDATE users SET 
            name = 'Rahul Patil',
            phone = '9822012345',
            district = 'Nashik',
            village_taluka = 'Niphad',
            pincode = '422303',
            farm_size_acres = 5.5,
            primary_crops = 'Cotton, Onion, Grapes',
            address = 'Gat No. 142, Near Someshwar Temple, Village Niphad, Taluka Niphad, Nashik - 422303'
        WHERE email = 'rahul@farmer.in'
    """)
    conn.commit()

    # Get Rahul's user id
    c.execute("SELECT id FROM users WHERE email = 'rahul@farmer.in'")
    row = c.fetchone()
    if not row:
        print("User rahul@farmer.in not found!")
        return
    user_id = row[0]
    print(f"Rahul Patil User ID: {user_id}")

    # 2. Seed Orders matching Screenshot 2
    # Check if orders already seeded
    c.execute("DELETE FROM orders WHERE user_id = ?", (user_id,))
    
    sample_orders = [
        (
            "KL-89421", user_id, "patil-krushi-seva-kendra",
            "Mahyco Bollgard II Cotton Seeds (450g) + IFFCO Nano DAP (500ml)",
            "Certified Hybrid + Nano Fertilizer",
            2, 650.0, 1300.0, 1300.0, "Dispatched",
            "Gat No. 142, Near Someshwar Temple, Village Niphad, Taluka Niphad, Nashik - 422303",
            "Nashik", "9822012345", "TRK-MH-89421", "22°C - 24°C Climate Monitored",
            "Tomorrow, 2:00 PM", "2024-10-24 15:15:00"
        ),
        (
            "KL-89104", user_id, "patil-krushi-seva-kendra",
            "Jain 16mm Drip Lateral Pipe 100m",
            "Heavy Duty UV Protected Drip",
            1, 1180.0, 1180.0, 1180.0, "Processing",
            "Gat No. 142, Near Someshwar Temple, Village Niphad, Taluka Niphad, Nashik - 422303",
            "Nashik", "9822012345", "TRK-MH-89104", "Standard Agri Transit",
            "In 2 Days", "2024-10-24 11:20:00"
        ),
        (
            "KL-87650", user_id, "patil-krushi-seva-kendra",
            "Tata Rallis Tafgor 250ml",
            "Insecticide - Systemic Protection",
            1, 290.0, 290.0, 290.0, "Delivered",
            "Rahul Patil Farm, Gat No. 142, Niphad, Nashik - 422303",
            "Nashik", "9822012345", "TRK-MH-87650", "Completed",
            "Delivered on 12 Oct 2024", "2024-10-12 10:00:00"
        ),
        (
            "KL-86510", user_id, "patil-krushi-seva-kendra",
            "Syngenta Tomato Seeds Abhinav (10g)",
            "Hybrid High Yield Seed Pack",
            4, 750.0, 3000.0, 3000.0, "Delivered",
            "Rahul Patil Farm, Gat No. 142, Niphad, Nashik - 422303",
            "Nashik", "9822012345", "TRK-MH-86510", "Completed",
            "Delivered on 28 Sep 2024", "2024-09-28 14:00:00"
        ),
        (
            "KL-85219", user_id, "patil-krushi-seva-kendra",
            "Multiplex Samras Bio Growth Promoter (1L)",
            "Organic Liquid Fertilizer",
            2, 450.0, 900.0, 900.0, "Delivered",
            "Rahul Patil Farm, Gat No. 142, Niphad, Nashik - 422303",
            "Nashik", "9822012345", "TRK-MH-85219", "Completed",
            "Delivered on 15 Sep 2024", "2024-09-15 09:30:00"
        )
    ]

    for ord in sample_orders:
        c.execute("""
            INSERT INTO orders (
                order_number, user_id, nursery_id, crop_name, variety,
                quantity, price_per_unit, total_amount, advance_escrow_paid,
                status, delivery_address, delivery_district, contact_phone,
                tracking_number, transit_temperature, expected_delivery, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, ord)

    print(f"Seeded {len(sample_orders)} orders for Rahul Patil!")

    # 3. Seed Saved Locations
    c.execute("DELETE FROM saved_locations WHERE user_id = ?", (user_id,))
    locations = [
        (user_id, "Home Farm / घराची शेतजमीन (Primary)", "Gat No. 142, Near Someshwar Temple, Village Niphad, Taluka Niphad, Nashik, Maharashtra - 422303", 1),
        (user_id, "Wadi Warehouse / गोडाऊन", "Plot 18, Opp Gram Panchayat, Niphad, Nashik - 422303", 0)
    ]
    for loc in locations:
        c.execute("""
            INSERT INTO saved_locations (user_id, title, address, is_default)
            VALUES (?, ?, ?, ?)
        """, loc)
    print("Seeded saved locations!")

    conn.commit()
    conn.close()

if __name__ == "__main__":
    seed()
