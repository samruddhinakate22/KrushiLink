import os
import json
import sqlite3
from datetime import date, datetime, time
from decimal import Decimal
from uuid import UUID

import psycopg2
from dotenv import load_dotenv
from psycopg2 import sql

load_dotenv()

DATABASE_URL = os.getenv("SUPABASE_DATABASE_URL")
SQLITE_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "kisan_nursery.db")


def convert_value(value):
    if value is None:
        return None
    if isinstance(value, bool):
        return int(value)
    if isinstance(value, (date, datetime, time)):
        return value.isoformat()
    if isinstance(value, (Decimal, UUID)):
        return str(value)
    if isinstance(value, (dict, list)):
        return json.dumps(value, default=str)
    return value


def sqlite_type(data_type):
    if data_type in ("smallint", "integer", "bigint", "boolean"):
        return "INTEGER"
    if data_type in ("real", "double precision"):
        return "REAL"
    if data_type in ("numeric", "decimal"):
        return "NUMERIC"
    if data_type == "bytea":
        return "BLOB"
    return "TEXT"


def main():
    if not DATABASE_URL:
        raise RuntimeError(
            "SUPABASE_DATABASE_URL is missing from your .env file"
        )

    source = psycopg2.connect(DATABASE_URL)
    target = sqlite3.connect(SQLITE_FILE)

    try:
        with source.cursor() as cur:
            cur.execute("""
                SELECT table_name
                FROM information_schema.tables
                WHERE table_schema = 'public'
                  AND table_type = 'BASE TABLE'
                ORDER BY table_name
            """)
            tables = [row[0] for row in cur.fetchall()]

        if not tables:
            print("No tables found in Supabase public schema.")
            return

        for table in tables:
            print(f"Migrating table: {table}")

            with source.cursor() as cur:
                cur.execute("""
                    SELECT column_name, data_type, is_nullable
                    FROM information_schema.columns
                    WHERE table_schema = 'public'
                      AND table_name = %s
                    ORDER BY ordinal_position
                """, (table,))
                columns = cur.fetchall()

            with source.cursor() as cur:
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
                primary_keys = [row[0] for row in cur.fetchall()]

            definitions = []
            for name, data_type, nullable in columns:
                definition = (
                    f'"{name.replace(chr(34), chr(34)*2)}" '
                    f'{sqlite_type(data_type)}'
                )
                if nullable == "NO":
                    definition += " NOT NULL"
                definitions.append(definition)

            if primary_keys:
                pk = ", ".join(
                    '"' + name.replace('"', '""') + '"'
                    for name in primary_keys
                )
                definitions.append(f"PRIMARY KEY ({pk})")

            quoted_table = '"' + table.replace('"', '""') + '"'
            target.execute(f"DROP TABLE IF EXISTS {quoted_table}")
            target.execute(
                f"CREATE TABLE {quoted_table} "
                f"({', '.join(definitions)})"
            )

            with source.cursor() as cur:
                cur.execute(
                    sql.SQL("SELECT * FROM {}.{}").format(
                        sql.Identifier("public"),
                        sql.Identifier(table)
                    )
                )
                names = [desc.name for desc in cur.description]
                quoted_columns = ", ".join(
                    '"' + name.replace('"', '""') + '"'
                    for name in names
                )
                placeholders = ", ".join(["?"] * len(names))
                insert = (
                    f"INSERT OR REPLACE INTO {quoted_table} "
                    f"({quoted_columns}) VALUES ({placeholders})"
                )

                total = 0
                while True:
                    rows = cur.fetchmany(500)
                    if not rows:
                        break
                    target.executemany(
                        insert,
                        [tuple(convert_value(v) for v in row)
                         for row in rows]
                    )
                    target.commit()
                    total += len(rows)

            print(f"  Copied {total} rows")

        print(f"\nMigration completed: {SQLITE_FILE}")

    finally:
        source.close()
        target.close()


if __name__ == "__main__":
    main()
