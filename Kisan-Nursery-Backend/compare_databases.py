import os
import sqlite3
import psycopg2
from dotenv import load_dotenv
from psycopg2 import sql

load_dotenv()

DATABASE_URL = os.getenv("SUPABASE_DATABASE_URL")
SQLITE_PATH = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "kisan_nursery.db"
)


def main():
    if not DATABASE_URL:
        print("ERROR: SUPABASE_DATABASE_URL missing from .env")
        return

    if not os.path.exists(SQLITE_PATH):
        print("ERROR: SQLite database not found:", SQLITE_PATH)
        return

    pg = psycopg2.connect(DATABASE_URL)
    sq = sqlite3.connect(SQLITE_PATH)

    try:
        with pg.cursor() as cur:
            cur.execute("""
                SELECT table_name
                FROM information_schema.tables
                WHERE table_schema = 'public'
                  AND table_type = 'BASE TABLE'
                ORDER BY table_name
            """)
            pg_tables = {r[0] for r in cur.fetchall()}

        cur = sq.cursor()
        cur.execute("""
            SELECT name FROM sqlite_master
            WHERE type = 'table'
              AND name NOT LIKE 'sqlite_%'
        """)
        sq_tables = {r[0] for r in cur.fetchall()}

        print("\n========== DATABASE COMPARISON ==========")
        print("Supabase tables:", len(pg_tables))
        print("SQLite tables:", len(sq_tables))

        if pg_tables - sq_tables:
            print("\nTABLES MISSING FROM SQLITE:")
            for t in sorted(pg_tables - sq_tables):
                print("  ", t)

        if sq_tables - pg_tables:
            print("\nTABLES ONLY IN SQLITE:")
            for t in sorted(sq_tables - pg_tables):
                print("  ", t)

        all_counts_match = True
        all_keys_match = True

        for table in sorted(pg_tables & sq_tables):
            with pg.cursor() as cur:
                cur.execute(
                    sql.SQL("SELECT COUNT(*) FROM {}.{}").format(
                        sql.Identifier("public"),
                        sql.Identifier(table)
                    )
                )
                pg_count = cur.fetchone()[0]

                cur.execute("""
                    SELECT kcu.column_name
                    FROM information_schema.table_constraints tc
                    JOIN information_schema.key_column_usage kcu
                      ON tc.constraint_name = kcu.constraint_name
                     AND tc.table_schema = kcu.table_schema
                     AND tc.table_name = kcu.table_name
                    WHERE tc.table_schema = 'public'
                      AND tc.table_name = %s
                      AND tc.constraint_type = 'PRIMARY KEY'
                    ORDER BY kcu.ordinal_position
                """, (table,))
                pk_columns = [r[0] for r in cur.fetchall()]

            sq_count = sq.execute(
                'SELECT COUNT(*) FROM "' +
                table.replace('"', '""') + '"'
            ).fetchone()[0]

            count_match = pg_count == sq_count
            if not count_match:
                all_counts_match = False

            status = "COUNT MATCH" if count_match else "COUNT MISMATCH"
            print(
                f"\n{table}: Supabase={pg_count}, SQLite={sq_count} -> {status}"
            )

            if pk_columns:
                pk_str = ", ".join(
                    '"' + c.replace('"', '""') + '"'
                    for c in pk_columns
                )
                with pg.cursor() as cur:
                    cur.execute(f'SELECT {pk_str} FROM public."{table}"')
                    pg_keys = set(cur.fetchall())

                sq_keys = set(sq.execute(f'SELECT {pk_str} FROM "{table}"').fetchall())

                if pg_keys == sq_keys:
                    print("  PRIMARY KEYS MATCH")
                else:
                    all_keys_match = False
                    missing = len(pg_keys - sq_keys)
                    extra = len(sq_keys - pg_keys)
                    print(
                        f"  PRIMARY KEY MISMATCH: "
                        f"{missing} missing, {extra} extra"
                    )

        print("\n========== FINAL RESULT ==========")
        if all_counts_match and all_keys_match:
            print("DATABASES ARE IDENTICAL")
        else:
            print("Differences found. Review the table and key mismatches above.")

    finally:
        pg.close()
        sq.close()


if __name__ == "__main__":
    main()
