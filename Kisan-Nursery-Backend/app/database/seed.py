from sqlalchemy.orm import Session
from app.database.database import SessionLocal, engine, Base
from app.models.nursery import Nursery
from app.models.crop import Crop
from app.models.review import Review
from app.models.user import User
from app.models.otp import OTPVerification

def seed_database():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    try:
        # Check if already seeded
        if db.query(Nursery).count() > 0:
            print("[INFO] Database already seeded with nurseries and crops.")
            return

        print("[SEED] Seeding Kisan Nursery database with verified nurseries, crops and reviews...")

        # 1. Nurseries
        n1 = Nursery(
            name="Sahyadri Agro Hi-Tech Nursery",
            name_mr="सह्याद्री ऍग्रो हाय-टेक नर्सरी",
            name_hi="सह्याद्री एग्रो हाई-टेक नर्सरी",
            owner_name="Vilas Shinde",
            license_no="MH-NSK-NUR-2023-8891",
            phone="9823012345",
            email="sahyadri.nursery@agro.org",
            address="Gat No. 102, Mohadi Shivar, Dindori Road",
            district="Nashik",
            state="Maharashtra",
            pincode="422206",
            rating=4.9,
            review_count=340,
            is_verified=True,
            audit_badge="ICAR & National Seeds Corp. Certified",
            total_saplings_available=150000,
            speciality="Grafted Bhagwa Pomegranate & Export Table Grapes",
            image_url="https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80"
        )

        n2 = Nursery(
            name="Godavari Krishivikas Certified Plant Center",
            name_mr="गोदावरी कृषीविकास प्रमाणित वनस्पती केंद्र",
            name_hi="गोदावरी कृषिविकास सर्टिफाइड प्लांट सेंटर",
            owner_name="Sanjay Patil",
            license_no="MH-PUN-NUR-2022-4512",
            phone="9876543210",
            email="godavari.krishi@nursery.in",
            address="Pune-Nashik Highway, Narayangaon",
            district="Pune",
            state="Maharashtra",
            pincode="410504",
            rating=4.8,
            review_count=215,
            is_verified=True,
            audit_badge="Govt. Audited Nursery (Class-A)",
            total_saplings_available=85000,
            speciality="Taiwan Pink Guava, Balanagar Custard Apple & Papaya",
            image_url="https://images.unsplash.com/photo-1592417817098-8f3d6eb2252a?auto=format&fit=crop&w=600&q=80"
        )

        n3 = Nursery(
            name="Shree Ganesh Krishi Hi-Tech Seedlings",
            name_mr="श्री गणेश कृषी हाय-टेक रोपवाटिका",
            name_hi="श्री गणेश कृषि हाई-टेक पौधशाला",
            owner_name="Rameshwar Gaikwad",
            license_no="MH-SOL-NUR-2024-1102",
            phone="9422098765",
            email="ganesh.nursery@solapuragro.com",
            address="Pandharpur Road, Mohol",
            district="Solapur",
            state="Maharashtra",
            pincode="413213",
            rating=4.9,
            review_count=180,
            is_verified=True,
            audit_badge="NABARD & Govt. Certified",
            total_saplings_available=120000,
            speciality="Super Bhagwa Pomegranate, Dragon Fruit & Kagzi Lime",
            image_url="https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=600&q=80"
        )

        n4 = Nursery(
            name="Konkan Krishi Ratnagiri Mango Research Nursery",
            name_mr="कोकण कृषी रत्नागिरी हापूस संशोधन केंद्र",
            name_hi="कोंकण कृषि रत्नागिरी आम अनुसंधान पौधशाला",
            owner_name="Dr. Arvind Sawant",
            license_no="MH-RTG-NUR-2021-9981",
            phone="9765432190",
            email="ratnagiri.hapus@konkanagro.org",
            address="Dapoli Road, Ratnagiri",
            district="Ratnagiri",
            state="Maharashtra",
            pincode="415612",
            rating=5.0,
            review_count=420,
            is_verified=True,
            audit_badge="GI-Tagged Mother Orchard Certified",
            total_saplings_available=60000,
            speciality="Authentic Alphonso (Hapus) & Kesar Mango Grafted Saplings",
            image_url="https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80"
        )

        db.add_all([n1, n2, n3, n4])
        db.commit()
        db.refresh(n1)
        db.refresh(n2)
        db.refresh(n3)
        db.refresh(n4)

        # 2. Crops / Saplings
        crops = [
            Crop(
                nursery_id=n1.id,
                name="Pomegranate (डाळिंब)",
                name_mr="भगवा डाळिंब कलमे",
                variety="Super Bhagwa (Arakta Cross)",
                category="Fruit Crop",
                price_per_plant=45.0,
                discount_price=40.0,
                available_quantity=25000,
                min_order_qty=50,
                root_health_grade="Grade A+ Root-Hardened",
                age_months=9,
                soil_compatibility="Black Cotton, Medium & Well-Drained Soils",
                season="Kharif & Rabi 2025",
                climate_fit="Arid & Semi-Arid Matched (Heat Resistant)",
                description="Heavy fruiting mother plant grafts. 100% bacterial blight free certified mother stock with root fungal immunity.",
                is_certified=True,
                image_url="https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80"
            ),
            Crop(
                nursery_id=n4.id,
                name="Mango (आंबा)",
                name_mr="रत्नागिरी हापूस व केशर कलम",
                variety="GI-Tagged Kesar & Ratnagiri Alphonso",
                category="Fruit Crop",
                price_per_plant=120.0,
                discount_price=110.0,
                available_quantity=18000,
                min_order_qty=25,
                root_health_grade="Grade A+ Epicotyl Grafted",
                age_months=12,
                soil_compatibility="Laterite, Alluvial & Red Loam",
                season="Year Round / Monsoon 2025",
                climate_fit="Tropical & Coastal Soil Matched",
                description="True-to-type mother tree grafted mango saplings. High survival rate with hardened tap root system.",
                is_certified=True,
                image_url="https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=600&q=80"
            ),
            Crop(
                nursery_id=n2.id,
                name="Guava (पेरू)",
                name_mr="तैवान पिंक सुपर पेरू",
                variety="Taiwan Pink (VNR Bihi Selection)",
                category="Fruit Crop",
                price_per_plant=55.0,
                discount_price=48.0,
                available_quantity=30000,
                min_order_qty=50,
                root_health_grade="Grade A+ Root Coiled Treated",
                age_months=7,
                soil_compatibility="Loam, Clay & Alkaline Tolerant (pH up to 8.5)",
                season="Kharif 2025",
                climate_fit="All Agro-Climatic Zones",
                description="Crispy, seedless sweet pink guava variety. Starts fruiting in 10-12 months under high-density planting.",
                is_certified=True,
                image_url="https://images.unsplash.com/photo-1536511135899-738d839352e0?auto=format&fit=crop&w=600&q=80"
            ),
            Crop(
                nursery_id=n3.id,
                name="Acid Lime / Citrus (लिंबू)",
                name_mr="कागदी लिंबू - बालाजी",
                variety="Balaji Kagzi Lime (Seedless)",
                category="Fruit Crop",
                price_per_plant=38.0,
                discount_price=35.0,
                available_quantity=40000,
                min_order_qty=50,
                root_health_grade="Grade A+ Rangpur Lime Rootstock",
                age_months=8,
                soil_compatibility="Light Loam to Sandy Loam",
                season="Kharif & Rabi 2025",
                climate_fit="Semi-Arid Warm Climate",
                description="High citric acid & juice percentage. Resistant to canker and root rot diseases.",
                is_certified=True,
                image_url="https://images.unsplash.com/photo-1534940560773-455b768e1460?auto=format&fit=crop&w=600&q=80"
            ),
            Crop(
                nursery_id=n2.id,
                name="Custard Apple (सीताफळ)",
                name_mr="गोल्डन एनएमके-1 सीताफळ",
                variety="NMK-1 Golden Super Balanagar",
                category="Fruit Crop",
                price_per_plant=60.0,
                discount_price=52.0,
                available_quantity=22000,
                min_order_qty=50,
                root_health_grade="Grade A+ Drought Hardened",
                age_months=8,
                soil_compatibility="Shallow, Stony & Dry Soils",
                season="Monsoon & Winter 2025",
                climate_fit="Extreme Drought Resistant",
                description="Big fruit size (400g-800g), less seeds, high sweetness and long shelf-life for market transport.",
                is_certified=True,
                image_url="https://images.unsplash.com/photo-1628178654215-5e60803473ca?auto=format&fit=crop&w=600&q=80"
            ),
            Crop(
                nursery_id=n1.id,
                name="Papaya (पपई)",
                name_mr="रेड लेडी ७८६ पपई रोपे",
                variety="Taiwan 786 Red Lady (F1 Hybrid)",
                category="Fruit Crop",
                price_per_plant=18.0,
                discount_price=15.0,
                available_quantity=50000,
                min_order_qty=100,
                root_health_grade="Grade A+ Virus Free Plug Tray",
                age_months=2,
                soil_compatibility="Rich Loam & Black Soil with good drainage",
                season="Year Round",
                climate_fit="Sub-Tropical & Humid",
                description="Bisexual plants with high yield potential (60-80 kg per plant). Deep red flesh with 13-14% brix sugar.",
                is_certified=True,
                image_url="https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?auto=format&fit=crop&w=600&q=80"
            ),
            Crop(
                nursery_id=n3.id,
                name="Tissue Culture Teak (सागवान)",
                name_mr="टिश्यू कल्चर हायब्रीड सागवान",
                variety="Burma Super Teak (TC Graft)",
                category="Forestry",
                price_per_plant=75.0,
                discount_price=65.0,
                available_quantity=35000,
                min_order_qty=50,
                root_health_grade="Grade A+ Clonal Rooting",
                age_months=6,
                soil_compatibility="All Deep Soils with Irrigation",
                season="Monsoon 2025",
                climate_fit="Pan-India Adaptable",
                description="Fast growing straight timber teak with zero knots. Reaches harvesting maturity in 10-12 years.",
                is_certified=True,
                image_url="https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=600&q=80"
            )
        ]

        db.add_all(crops)
        db.commit()

        # 3. Reviews
        reviews = [
            Review(
                nursery_id=n1.id,
                farmer_name="Babasaheb Dhumal",
                farmer_district="Nashik",
                rating=5.0,
                comment="1000 Bhagwa pomegranate saplings received in excellent condition. 99% survival rate after 4 months!",
                crop_bought="Super Bhagwa Pomegranate"
            ),
            Review(
                nursery_id=n1.id,
                farmer_name="Kailas Sonawane",
                farmer_district="Malegaon",
                rating=4.9,
                comment="Root quality is top class. Drip compatibility and live support from nursery agronomist was very helpful.",
                crop_bought="Bhagwa Pomegranate"
            ),
            Review(
                nursery_id=n4.id,
                farmer_name="Sunil More",
                farmer_district="Kolhapur",
                rating=5.0,
                comment="Direct farm refrigerated delivery arrived in 2 days. Kesar mango grafts have strong stems.",
                crop_bought="Kesar Mango Grafts"
            )
        ]
        db.add_all(reviews)
        db.commit()

        print("[SUCCESS] Database successfully seeded with authentic agrarian data!")

    except Exception as e:
        print(f"[ERROR] Error during seed: {str(e)}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
