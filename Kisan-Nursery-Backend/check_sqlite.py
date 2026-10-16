import sqlite3
from pathlib import Path

db_path = Path(__file__).parent / "kisan_nursery.db"

if not db_path.exists():
    print("ERROR: Database file not found:", db_path)
else:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
        AND name NOT LIKE 'sqlite_%'
        ORDER BY name
    """)

    tables = cursor.fetchall()

    if not tables:
        print("No tables found in SQLite database.")
    else:
        print("\nDATABASE TABLES AND ROW COUNTS\n")

        for row in tables:
            table_name = row[0]
            cursor.execute(
                'SELECT COUNT(*) FROM "' + table_name.replace('"', '""') + '"'
            )
            count = cursor.fetchone()[0]
            print(f"{table_name}: {count} rows")

    conn.close()
