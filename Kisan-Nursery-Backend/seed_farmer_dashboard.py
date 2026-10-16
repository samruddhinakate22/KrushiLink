import sqlite3
import hashlib
from datetime import datetime

PASSWORD_SALT = "kisan_nursery_secure_salt_2025"

def hash_password(password: str) -> str:
    salted = f"{PASSWORD_SALT}:{password}"
    return hashlib.sha256(salted.encode('utf-8')).hexdigest()

def seed():
    conn = sqlite3.connect("kisan_nursery.db")
    c = conn.cursor()

    # 1. Ensure User Rahul Patil
    default_pw_hash = hash_password("Password@123")
    
    c.execute("SELECT id FROM users WHERE email = 'rahul@farmer.in'")
    row = c.fetchone()
    if not row:
        c.execute("""
            INSERT INTO users (
                name, phone, email, password_hash, avatar_url, role, language, 
                state, district, village_taluka, pincode, farm_size_acres, 
                primary_crops, is_approved, created_at, updated_at
            ) VALUES (
                'Rahul Patil', '9822334455', 'rahul@farmer.in', ?, 
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
                'farmer', 'mr', 'Maharashtra', 'Nashik', 'Niphad', '422303', 4.5,
                'Cotton, Onion, Grapes, Pomegranate', 1, datetime('now'), datetime('now')
            )
        """, (default_pw_hash,))
        print("Created user: Rahul Patil (rahul@farmer.in / Password@123)")
    else:
        c.execute("""
            UPDATE users SET 
                name = 'Rahul Patil', 
                password_hash = ?, 
                district = 'Nashik', 
                village_taluka = 'Niphad', 
                pincode = '422303' 
            WHERE email = 'rahul@farmer.in'
        """, (default_pw_hash,))
        print("Updated user: Rahul Patil")

    # Also update Om Salokhe password so he can login with Password@123
    c.execute("UPDATE users SET password_hash = ? WHERE email = 'omsalokhe2004@gmail.com'", (default_pw_hash,))

    # 2. Seed Nurseries
    nurseries_data = [
        {
            'id': 'patil-krushi-seva-kendra',
            'name': 'Patil Krushi Seva Kendra',
            'name_mr': 'पाटील कृषी सेवा केंद्र',
            'name_hi': 'पाटिल कृषि सेवा केंद्र',
            'owner_name': 'Dattatray Patil (Authorized Agri Input Dealer)',
            'license_no': 'MH-NSK-SEED-2021-0094',
            'phone': '9822012345',
            'email': 'patil.krushiseva@agri.in',
            'address': 'Shop No. 14, APMC Market Yard, Niphad, Nashik - 422303',
            'district': 'Nashik',
            'taluka': 'Niphad',
            'village': 'Niphad APMC',
            'state': 'Maharashtra',
            'pincode': '422303',
            'latitude': 20.0886,
            'longitude': 74.1082,
            'rating': 4.8,
            'review_count': 312,
            'audit_badge': 'MahaAgri Verified Dealer & APMC Registered',
            'speciality': 'Seeds, Fertilizers, Drip Irrigation & ICAR Certified Stock',
            'image_url': 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=800&q=80'
        },
        {
            'id': 'kisan-suvidha-fertilizers',
            'name': 'Kisan Suvidha Fertilizers',
            'name_mr': 'किसान सुविधा खते व कीटकनाशके',
            'name_hi': 'किसान सुविधा खाद व कीटनाशक',
            'owner_name': 'Suresh Gaikwad',
            'license_no': 'MH-NSK-FERT-2022-1084',
            'phone': '9823055441',
            'email': 'kisan.suvidha@niphad.in',
            'address': 'Station Road, Niphad, Nashik - 422303',
            'district': 'Nashik',
            'taluka': 'Niphad',
            'village': 'Station Road',
            'state': 'Maharashtra',
            'pincode': '422303',
            'latitude': 20.0901,
            'longitude': 74.1120,
            'rating': 4.6,
            'review_count': 148,
            'audit_badge': 'Verified Dealer',
            'speciality': 'Certified Bio-Fertilizers & Crop Nutrition',
            'image_url': 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=800&q=80'
        },
        {
            'id': 'sahyadri-agro-center',
            'name': 'Sahyadri Agro Center',
            'name_mr': 'सह्याद्री ऍग्रो केंद्र',
            'name_hi': 'सह्याद्री एग्रो सेंटर',
            'owner_name': 'Vilas Shinde',
            'license_no': 'MH-NSK-AGRO-2020-5511',
            'phone': '9822099887',
            'email': 'sahyadri.center@agro.org',
            'address': 'Mohadi Shivar, Dindori Road, Nashik - 422206',
            'district': 'Nashik',
            'taluka': 'Dindori',
            'village': 'Mohadi Shivar',
            'state': 'Maharashtra',
            'pincode': '422206',
            'latitude': 20.0450,
            'longitude': 73.8100,
            'rating': 4.9,
            'review_count': 340,
            'audit_badge': 'ICAR & Govt. Certified',
            'speciality': 'Export Grapes, Nano Fertilizers & Cotton Hybrid Inputs',
            'image_url': 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80'
        },
        {
            'id': 'mahaagri-sahakari',
            'name': 'MahaAgri Sahakari Sanstha',
            'name_mr': 'महाऍग्री सहकारी संस्था',
            'name_hi': 'महाएग्री सहकारी संस्था',
            'owner_name': 'MahaAgri Board',
            'license_no': 'MH-NSK-COOP-2019-0021',
            'phone': '9822044332',
            'email': 'info@mahaagri.org',
            'address': 'APMC Complex, Niphad Road, Nashik',
            'district': 'Nashik',
            'taluka': 'Niphad',
            'village': 'APMC Complex',
            'state': 'Maharashtra',
            'pincode': '422303',
            'latitude': 20.0890,
            'longitude': 74.1050,
            'rating': 4.9,
            'review_count': 310,
            'audit_badge': 'State Cooperative Certified',
            'speciality': 'IFFCO Nano Tech Inputs & Subsidized Fertilizers',
            'image_url': 'https://images.unsplash.com/photo-1592417817098-8f3d6eb2252a?auto=format&fit=crop&w=800&q=80'
        },
        {
            'id': 'samarth-krushi-seva',
            'name': 'Samarth Krushi Seva',
            'name_mr': 'समर्थ कृषी सेवा',
            'name_hi': 'समर्थ कृषि सेवा',
            'owner_name': 'Anil Deshmukh',
            'license_no': 'MH-NSK-PROT-2021-3312',
            'phone': '9822055667',
            'email': 'samarth.krushi@gmail.com',
            'address': 'Pimpalgaon Baswant, Nashik',
            'district': 'Nashik',
            'taluka': 'Niphad',
            'village': 'Pimpalgaon Baswant',
            'state': 'Maharashtra',
            'pincode': '422209',
            'latitude': 20.1700,
            'longitude': 73.9800,
            'rating': 4.7,
            'review_count': 89,
            'audit_badge': 'Crop Protection Specialist',
            'speciality': 'Insecticides, Fungicides & Micronutrients',
            'image_url': 'https://images.unsplash.com/photo-1587049352847-4a222e784d38?auto=format&fit=crop&w=800&q=80'
        },
        {
            'id': 'godavari-kisan-hardware',
            'name': 'Godavari Kisan Hardware & Drip',
            'name_mr': 'गोदावरी किसान हार्डवेअर आणि ठिबक',
            'name_hi': 'गोदावरी किसान हार्डवेयर',
            'owner_name': 'Pravin Kadam',
            'license_no': 'MH-NSK-IRR-2020-7761',
            'phone': '9822077889',
            'email': 'godavari.hardware@drip.in',
            'address': 'Dindori Naka, Niphad, Nashik',
            'district': 'Nashik',
            'taluka': 'Niphad',
            'village': 'Dindori Naka',
            'state': 'Maharashtra',
            'pincode': '422303',
            'latitude': 20.0880,
            'longitude': 74.1040,
            'rating': 4.8,
            'review_count': 204,
            'audit_badge': 'ISI Certified Irrigation Hub',
            'speciality': 'Jain Drip Lateral, Sprinklers & Filtration Systems',
            'image_url': 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=800&q=80'
        },
        {
            'id': 'vikas-krushi-dukan',
            'name': 'Vikas Krushi Dukan',
            'name_mr': 'विकास कृषी दुकान',
            'name_hi': 'विकास कृषि दुकान',
            'owner_name': 'Vikas Wagh',
            'license_no': 'MH-NSK-ORG-2022-9901',
            'phone': '9822088990',
            'email': 'vikas.krushi@agro.in',
            'address': 'Lasalgaon, Nashik - 422306',
            'district': 'Nashik',
            'taluka': 'Niphad',
            'village': 'Lasalgaon',
            'state': 'Maharashtra',
            'pincode': '422306',
            'latitude': 20.1400,
            'longitude': 74.2200,
            'rating': 4.6,
            'review_count': 64,
            'audit_badge': 'Organic & Bio Inputs Dealer',
            'speciality': 'Bio-NPK, Organic Manure & Soil Conditioners',
            'image_url': 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80'
        }
    ]

    for item in nurseries_data:
        c.execute("SELECT id FROM nurseries WHERE id = ? OR nursery_id = ?", (item['id'], item['id']))
        exists = c.fetchone()
        if exists:
            c.execute("""
                UPDATE nurseries SET 
                    nursery_name = ?, name = ?, name_mr = ?, name_hi = ?, owner_name = ?,
                    license_no = ?, mobile = ?, phone = ?, email = ?, address = ?,
                    district = ?, taluka = ?, village = ?, state = ?, pincode = ?,
                    latitude = ?, longitude = ?, rating = ?, review_count = ?, is_verified = 1,
                    audit_badge = ?, total_saplings_available = 50000, speciality = ?, image_url = ?
                WHERE id = ? OR nursery_id = ?
            """, (
                item['name'], item['name'], item['name_mr'], item['name_hi'], item['owner_name'],
                item['license_no'], item['phone'], item['phone'], item['email'], item['address'],
                item['district'], item['taluka'], item['village'], item['state'], item['pincode'],
                item['latitude'], item['longitude'], item['rating'], item['review_count'],
                item['audit_badge'], item['speciality'], item['image_url'],
                item['id'], item['id']
            ))
        else:
            c.execute("""
                INSERT INTO nurseries (
                    nursery_id, nursery_name, id, name, name_mr, name_hi, owner_name,
                    license_no, mobile, phone, email, address, district, taluka, village,
                    state, pincode, latitude, longitude, rating, review_count, is_verified,
                    audit_badge, total_saplings_available, speciality, image_url, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 50000, ?, ?, datetime('now'))
            """, (
                item['id'], item['name'], item['id'], item['name'], item['name_mr'], item['name_hi'], item['owner_name'],
                item['license_no'], item['phone'], item['phone'], item['email'], item['address'], item['district'],
                item['taluka'], item['village'], item['state'], item['pincode'], item['latitude'], item['longitude'],
                item['rating'], item['review_count'], item['audit_badge'], item['speciality'], item['image_url']
            ))

    print(f"Upserted {len(nurseries_data)} agro centers")

    # 3. Seed Exact Products
    products_data = [
        {
            'nursery_id': 'patil-krushi-seva-kendra',
            'name': 'Mahyco Bollgard II Cotton Seeds 450g',
            'name_mr': 'माहिको बोलगार्ड II कपाशी बियाणे ४५० ग्रॅम',
            'variety': 'MRC 7351 BG-II Bollgard',
            'category': 'Seeds & Seedlings',
            'price_per_plant': 850.0,
            'discount_price': 950.0,
            'available_quantity': 16,
            'min_order_qty': 1,
            'root_health_grade': 'BCH Certified Hybrid',
            'age_months': 1,
            'soil_compatibility': 'Medium to Heavy Black Soil',
            'season': 'Kharif 2025',
            'climate_fit': 'High Yield Resistance',
            'description': 'Mahyco Bollgard II Cotton Hybrid Seeds (C3) certified by ICAR. 100% genuine seed with Imidacloprid seed treatment for early sucking pest protection. High yield cultivar with proven root vigor.',
            'image_url': 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=600&q=80'
        },
        {
            'nursery_id': 'mahaagri-sahakari',
            'name': 'IFFCO Nano DAP Liquid 500ml',
            'name_mr': 'इफको नॅनो डीएपी द्रव ५०० मि.ली.',
            'variety': 'Foliar Spray Nanotechnology',
            'category': 'Fertilizers',
            'price_per_plant': 600.0,
            'discount_price': 650.0,
            'available_quantity': 45,
            'min_order_qty': 1,
            'root_health_grade': 'Nanotech Bio-Formulation',
            'age_months': 1,
            'soil_compatibility': 'All Soil Types (Foliar)',
            'season': 'Kharif & Rabi 2025',
            'climate_fit': 'All Agro-Climatic Zones',
            'description': 'IFFCO Nano DAP provides accessible nitrogen and phosphorus through foliar application. 1 bottle replaces 1 conventional 50kg DAP bag with 90%+ nutrient absorption efficiency.',
            'image_url': 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80'
        },
        {
            'nursery_id': 'sahyadri-agro-center',
            'name': 'IFFCO Nano Urea (Liquid) 500ml',
            'name_mr': 'इफको नॅनो युरिया द्रव ५०० मि.ली.',
            'variety': 'Foliar Nanotechnology',
            'category': 'Fertilizers',
            'price_per_plant': 225.0,
            'discount_price': 240.0,
            'available_quantity': 60,
            'min_order_qty': 1,
            'root_health_grade': 'ICAR & Govt. Approved',
            'age_months': 1,
            'soil_compatibility': 'All Soil Types (Foliar)',
            'season': 'Kharif & Rabi',
            'climate_fit': 'Pan-India Adaptable',
            'description': 'Original IFFCO Nano Urea (Liquid) for accelerated vegetative growth, chlorophyll enhancement, and reduced chemical leaching.',
            'image_url': 'https://images.unsplash.com/photo-1592417817098-8f3d6eb2252a?auto=format&fit=crop&w=600&q=80'
        },
        {
            'nursery_id': 'samarth-krushi-seva',
            'name': 'Tata Rallis Tafgor Dimethoate 30% EC 250ml',
            'name_mr': 'टाटा रॅलिस टाफगोर कीटकनाशक २५० मि.ली.',
            'variety': 'Dimethoate 30% EC',
            'category': 'Pesticides',
            'price_per_plant': 290.0,
            'discount_price': 330.0,
            'available_quantity': 35,
            'min_order_qty': 1,
            'root_health_grade': 'Govt. Registered Formulation',
            'age_months': 1,
            'soil_compatibility': 'All Soil Types',
            'season': 'Kharif & Rabi',
            'climate_fit': 'Sucking Pest Specialist',
            'description': 'Systemic insecticide with contact and stomach action for controlling sucking pests like aphids, jassids, thrips, and mites on cotton, vegetables, and fruit crops.',
            'image_url': 'https://images.unsplash.com/photo-1587049352847-4a222e784d38?auto=format&fit=crop&w=600&q=80'
        },
        {
            'nursery_id': 'godavari-kisan-hardware',
            'name': 'Jain 16mm Drip Lateral Pipe 100m Bundle',
            'name_mr': 'जैन १६ मिमी ठिबक सिंचन नळी १०० मीटर बंडल',
            'variety': 'ISI Standard Class 2',
            'category': 'Irrigation',
            'price_per_plant': 1180.0,
            'discount_price': 1400.0,
            'available_quantity': 18,
            'min_order_qty': 1,
            'root_health_grade': 'ISI Class 2 Micro-Irrigation',
            'age_months': 1,
            'soil_compatibility': 'All Agricultural Fields',
            'season': 'Year Round',
            'climate_fit': 'UV Protected Virgin Polymer',
            'description': 'Virgin polymer drip pipe with uniform water emission, zero clogging emitters, and multi-season durability.',
            'image_url': 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=600&q=80'
        },
        {
            'nursery_id': 'vikas-krushi-dukan',
            'name': 'Multiplex Organic Bio-NPK 1L',
            'name_mr': 'मल्टिप्लेक्स सेंद्रिय बायो-एनपीके १ लिटर',
            'variety': 'Soil Microbe Activator Consortium',
            'category': 'Organic',
            'price_per_plant': 420.0,
            'discount_price': 480.0,
            'available_quantity': 28,
            'min_order_qty': 1,
            'root_health_grade': 'Certified Organic Input',
            'age_months': 1,
            'soil_compatibility': 'All Soils (Enhances Soil Microflora)',
            'season': 'Year Round',
            'climate_fit': 'Organic Consortium',
            'description': 'Certified organic liquid consortium of Azotobacter, PSB, and KMB for balanced nitrogen, phosphorus, and potassium uptake.',
            'image_url': 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80'
        },
        {
            'nursery_id': 'patil-krushi-seva-kendra',
            'name': 'Dhanuka EM-1 Bio-fertilizer (1L)',
            'name_mr': 'धानुका ईएम-१ बायो-खत १ लिटर',
            'variety': 'Effective Microorganisms Consortium',
            'category': 'Fertilizers',
            'price_per_plant': 480.0,
            'discount_price': 520.0,
            'available_quantity': 20,
            'min_order_qty': 1,
            'root_health_grade': 'Bio-Active Inoculant',
            'age_months': 1,
            'soil_compatibility': 'Loamy, Black & Red Soils',
            'season': 'Year Round',
            'climate_fit': 'Soil Biology Restorer',
            'description': 'Concentrated biological microbial consortium that accelerates organic matter decomposition, releases locked phosphorus, and suppresses fungal root pathogens.',
            'image_url': 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=600&q=80'
        }
    ]

    # Get max crop_id
    c.execute("SELECT MAX(crop_id) FROM crops")
    max_cid = c.fetchone()[0] or 100

    for prod in products_data:
        c.execute("SELECT id FROM crops WHERE name = ? AND nursery_id = ?", (prod['name'], prod['nursery_id']))
        c_exist = c.fetchone()
        if c_exist:
            c.execute("""
                UPDATE crops SET 
                    crop_name = ?, name_mr = ?, variety = ?, category = ?, price_per_plant = ?,
                    discount_price = ?, available_quantity = ?, min_order_qty = ?, root_health_grade = ?,
                    age_months = ?, soil_compatibility = ?, season = ?, climate_fit = ?,
                    description = ?, is_certified = 1, image_url = ?
                WHERE id = ?
            """, (
                prod['name'], prod['name_mr'], prod['variety'], prod['category'], prod['price_per_plant'],
                prod['discount_price'], prod['available_quantity'], prod['min_order_qty'], prod['root_health_grade'],
                prod['age_months'], prod['soil_compatibility'], prod['season'], prod['climate_fit'],
                prod['description'], prod['image_url'], c_exist[0]
            ))
        else:
            max_cid += 1
            c.execute("""
                INSERT INTO crops (
                    crop_id, crop_name, id, nursery_id, name, name_mr, variety, category,
                    price_per_plant, discount_price, available_quantity, min_order_qty,
                    root_health_grade, age_months, soil_compatibility, season,
                    climate_fit, description, is_certified, image_url, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, datetime('now'))
            """, (
                max_cid, prod['name'], max_cid, prod['nursery_id'], prod['name'], prod['name_mr'],
                prod['variety'], prod['category'], prod['price_per_plant'], prod['discount_price'],
                prod['available_quantity'], prod['min_order_qty'], prod['root_health_grade'],
                prod['age_months'], prod['soil_compatibility'], prod['season'], prod['climate_fit'],
                prod['description'], prod['image_url']
            ))

    print(f"Upserted {len(products_data)} products")

    # 4. Seed Reviews
    reviews = [
        (
            'patil-krushi-seva-kendra',
            'Santosh Patil',
            'Nashik',
            5.0,
            'Trusted shop for authentic BG-II seeds with official bill. Received genuine batch code that verified on the government portal. Very prompt advice on sprayer nozzles.',
            'Mahyco Bollgard II Cotton Seeds'
        ),
        (
            'patil-krushi-seva-kendra',
            'Suresh Khandve',
            'Nashik',
            5.0,
            'Nano DAP delivered directly to our orchard via their tractor delivery service. The POS fertilizer DBT was processed in under 2 minutes without hassle.',
            'IFFCO Nano DAP Liquid'
        )
    ]

    for r in reviews:
        c.execute("SELECT id FROM reviews WHERE nursery_id = ? AND farmer_name = ?", (r[0], r[1]))
        if not c.fetchone():
            c.execute("""
                INSERT INTO reviews (
                    nursery_id, farmer_name, farmer_district, rating, comment, crop_bought, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
            """, r)

    print("Upserted reviews")

    conn.commit()
    conn.close()
    print("ALL DONE SUCCESSFULLY!")

if __name__ == "__main__":
    seed()
