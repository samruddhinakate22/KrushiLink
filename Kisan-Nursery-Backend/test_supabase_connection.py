import os
import psycopg2
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env", override=True)

try:
    host = os.getenv("SUPABASE_DB_HOST") or os.getenv("SUPABASE_HOST")
    port = os.getenv("SUPABASE_DB_PORT") or os.getenv("SUPABASE_PORT") or "5432"
    dbname = os.getenv("SUPABASE_DB_NAME") or os.getenv("SUPABASE_DATABASE") or "postgres"
    user = os.getenv("SUPABASE_DB_USER") or os.getenv("SUPABASE_USERNAME_POOLER")
    password = os.getenv("SUPABASE_DB_PASSWORD") or os.getenv("SUPABASE_PASSWORD")

    if not password or password in ("YOUR_SUPABASE_PASSWORD_HERE", "[YOUR-PASSWORD]"):
        raise ValueError("SUPABASE_DB_PASSWORD is missing or set to placeholder in .env")

    conn = psycopg2.connect(
        host=host,
        port=int(port),
        dbname=dbname,
        user=user,
        password=password,
        connect_timeout=10,
        sslmode="require",
    )

    print("Supabase connection successful!")

    with conn.cursor() as cur:
        cur.execute("SELECT current_database(), current_user")
        print("Connected details:", cur.fetchone())

    conn.close()

except Exception as error:
    print("Connection failed:", error)
