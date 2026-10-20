import sqlite3
from datetime import datetime, timedelta

def seed_seller_showcase():
    conn = sqlite3.connect("kisan_nursery.db")
    c = conn.cursor()

    # 1. Ensure Rameshwar Patil (Seller) exists
    c.execute("SELECT id FROM users WHERE email = 'patil.krushi.nashik@gmail.com'")
    if not c.fetchone():
        c.execute("""
            INSERT INTO users (
                name, phone, email, password_hash, role, language,
                state, district, village_taluka, pincode,
                business_name, license_no, address, is_approved,
                created_at, updated_at
            ) VALUES (
                'Rameshwar Patil', '+91 98221 44000', 'patil.krushi.nashik@gmail.com',
                '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
                'seller', 'mr', 'Maharashtra', 'Nashik', 'Panchavati', '422003',
                'Patil Krushi Seva Kendra', 'MH-NSK-4402',
                'Shop No. 14, APMC Market Yard, Dindori Road, Panchavati, Nashik, Maharashtra - 422003',
                1, datetime('now'), datetime('now')
            )
        """)
        print("Created seller user: Rameshwar Patil (Patil Krushi Seva Kendra)")
    else:
        c.execute("""
            UPDATE users SET
                name = 'Rameshwar Patil',
                phone = '+91 98221 44000',
                business_name = 'Patil Krushi Seva Kendra',
                license_no = 'MH-NSK-4402',
                address = 'Shop No. 14, APMC Market Yard, Dindori Road, Panchavati, Nashik, Maharashtra - 422003',
                district = 'Nashik',
                village_taluka = 'Panchavati',
                pincode = '422003',
                is_approved = 1
            WHERE email = 'patil.krushi.nashik@gmail.com'
        """)
        print("Updated seller user: Rameshwar Patil")

    # 2. Ensure Farmer Users exist for the orders: Rahul Patil, Suresh Deshmukh, Balasaheb Shinde, Ganesh Gawande
    farmers = [
        ('Rahul Patil', '9823145678', 'rahul.patil@agrifarmer.in', 'Niphad', 'Niphad, Nashik'),
        ('Suresh Deshmukh', '9823055678', 'suresh.deshmukh@agrifarmer.in', 'Dindori', 'Dindori, Nashik'),
        ('Balasaheb Shinde', '9823066789', 'balasaheb.shinde@agrifarmer.in', 'Yeola', 'Yeola, Nashik'),
        ('Ganesh Gawande', '9823077890', 'ganesh.gawande@agrifarmer.in', 'Sinnar', 'Farm Plot 42, Sinnar, Nashik')
    ]
    farmer_ids = {}
    for name, phone, email, dist, addr in farmers:
        c.execute("SELECT id FROM users WHERE email = ?", (email,))
        row = c.fetchone()
        if not row:
            c.execute("""
                INSERT INTO users (
                    name, phone, email, password_hash, role, language,
                    state, district, address, is_approved, created_at, updated_at
                ) VALUES (?, ?, ?, 'dummyhash', 'farmer', 'mr', 'Maharashtra', ?, ?, 1, datetime('now'), datetime('now'))
            """, (name, phone, email, dist, addr))
            farmer_ids[name] = c.lastrowid
        else:
            farmer_ids[name] = row[0]

    # 3. Seed the exact orders from Screenshot 1 & 2
    # Card 1: #KL-90214 (New Order, Rahul Patil, Niphad, Rs.1,450)
    # Card 2: #KL-90185 (Processing, Suresh Deshmukh, Dindori, Rs.3,450)
    # Card 3: #KL-90162 (Ready for Pickup, Balasaheb Shinde, Yeola, Rs.580)
    # Card 4: #KL-90140 (Dispatched, Ganesh Gawande, Sinnar, Rs.2,100)
    orders_to_seed = [
        {
            'order_number': 'KL-90214',
            'user_id': farmer_ids.get('Rahul Patil', 1),
            'nursery_id': 'patil-krushi-seva-kendra',
            'crop_name': 'Mahyco Cotton Seeds (कपाशी बियाणे) (1 Bag) + IFFCO Nano DAP 500ml Liquid (1 Bottle)',
            'variety': 'Hybrid BG-II & Nano DAP',
            'quantity': 2,
            'price_per_unit': 725.0,
            'total_amount': 1450.0,
            'advance_escrow_paid': 1450.0,
            'status': 'New Order',
            'delivery_address': 'At Post Niphad, Near APMC Sub-Yard, Nashik - 422303',
            'delivery_district': 'Nashik',
            'contact_phone': '+91 98231 45678',
            'tracking_number': None,
            'transit_temperature': 'Ambient Normal',
            'expected_delivery': 'Today Pickup'
        },
        {
            'order_number': 'KL-90185',
            'user_id': farmer_ids.get('Suresh Deshmukh', 1),
            'nursery_id': 'patil-krushi-seva-kendra',
            'crop_name': 'Jain Drip Lateral 16mm (2 rolls) + Bio-Stimulant Growth Booster (1 Can)',
            'variety': 'ISI Standard & Bio-Stimulant',
            'quantity': 3,
            'price_per_unit': 1150.0,
            'total_amount': 3450.0,
            'advance_escrow_paid': 690.0,
            'status': 'Processing',
            'delivery_address': 'Gat No. 88, Near Dindori Sugar Factory, Dindori, Nashik',
            'delivery_district': 'Nashik',
            'contact_phone': '+91 98230 55678',
            'tracking_number': None,
            'transit_temperature': 'Ambient Normal',
            'expected_delivery': 'Tomorrow Rural Express'
        },
        {
            'order_number': 'KL-90162',
            'user_id': farmer_ids.get('Balasaheb Shinde', 1),
            'nursery_id': 'patil-krushi-seva-kendra',
            'crop_name': 'Tata Rallis Tafgor 250ml (2 bottles)',
            'variety': 'Dimethoate 30% EC',
            'quantity': 2,
            'price_per_unit': 290.0,
            'total_amount': 580.0,
            'advance_escrow_paid': 580.0,
            'status': 'Ready for Pickup',
            'delivery_address': 'In-Store Handover, APMC Market Yard, Nashik',
            'delivery_district': 'Nashik',
            'contact_phone': '+91 98230 66789',
            'tracking_number': 'OTP-8492',
            'transit_temperature': 'Cool Store',
            'expected_delivery': 'Ready at Counter'
        },
        {
            'order_number': 'KL-90140',
            'user_id': farmer_ids.get('Ganesh Gawande', 1),
            'nursery_id': 'patil-krushi-seva-kendra',
            'crop_name': 'IFFCO Nano DAP Liquid 500ml + Bio-NPK 1L',
            'variety': 'Nano Agri Input',
            'quantity': 3,
            'price_per_unit': 700.0,
            'total_amount': 2100.0,
            'advance_escrow_paid': 2100.0,
            'status': 'Dispatched',
            'delivery_address': 'Farm Plot 42, Near Sinnar Phata, Sinnar, Nashik',
            'delivery_district': 'Nashik',
            'contact_phone': '+91 98230 77890',
            'tracking_number': 'TRK-VAN-MH15-8821',
            'transit_temperature': 'Air Ventilated Van',
            'expected_delivery': 'Out for Delivery (24 mins)'
        }
    ]

    for ord_data in orders_to_seed:
        c.execute("SELECT id FROM orders WHERE order_number = ?", (ord_data['order_number'],))
        row = c.fetchone()
        if not row:
            c.execute("""
                INSERT INTO orders (
                    order_number, user_id, nursery_id, crop_name, variety, quantity,
                    price_per_unit, total_amount, advance_escrow_paid, status,
                    delivery_address, delivery_district, contact_phone, tracking_number,
                    transit_temperature, expected_delivery, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
            """, (
                ord_data['order_number'], ord_data['user_id'], ord_data['nursery_id'],
                ord_data['crop_name'], ord_data['variety'], ord_data['quantity'],
                ord_data['price_per_unit'], ord_data['total_amount'],
                ord_data['advance_escrow_paid'], ord_data['status'],
                ord_data['delivery_address'], ord_data['delivery_district'],
                ord_data['contact_phone'], ord_data['tracking_number'],
                ord_data['transit_temperature'], ord_data['expected_delivery']
            ))
            print(f"Seeded Order: #{ord_data['order_number']} ({ord_data['status']})")
        else:
            c.execute("""
                UPDATE orders SET
                    status = ?,
                    total_amount = ?,
                    delivery_address = ?,
                    delivery_district = ?,
                    contact_phone = ?,
                    tracking_number = ?
                WHERE order_number = ?
            """, (
                ord_data['status'], ord_data['total_amount'],
                ord_data['delivery_address'], ord_data['delivery_district'],
                ord_data['contact_phone'], ord_data['tracking_number'],
                ord_data['order_number']
            ))
            print(f"Updated Order: #{ord_data['order_number']} ({ord_data['status']})")

    conn.commit()
    conn.close()
    print("SHOWCASE SEEDING COMPLETED!")

if __name__ == "__main__":
    seed_seller_showcase()
