import os
import json
import sqlite3
from pathlib import Path
from datetime import date, datetime, time
from decimal import Decimal
from uuid import UUID

import psycopg2
from dotenv import load_dotenv
from psycopg2 import sql

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env", override=True)

SQLITE_PATH = BASE_DIR / "kisan_nursery.db"
BATCH_SIZE = 500


def get_connection():
    # Allow full database URL if set and does not contain placeholder
    db_url = os.getenv("SUPABASE_DATABASE_URL")
    if db_url and "[YOUR-PASSWORD]" not in db_url and "<password>" not in db_url.lower():
        try:
            return psycopg2.connect(db_url, connect_timeout=15, sslmode="require")
        except Exception as e:
            has_discrete = bool(
                (os.getenv("SUPABASE_DB_HOST") or os.getenv("SUPABASE_HOST"))
                and (os.getenv("SUPABASE_DB_PASSWORD") or os.getenv("SUPABASE_PASSWORD"))
            )
            if not has_discrete:
                raise
            print(f"Connection with SUPABASE_DATABASE_URL failed: {e}. Falling back to discrete parameters...")

    host = os.getenv("SUPABASE_DB_HOST") or os.getenv("SUPABASE_HOST")
    port = os.getenv("SUPABASE_DB_PORT") or os.getenv("SUPABASE_PORT") or "5432"
    dbname = os.getenv("SUPABASE_DB_NAME") or os.getenv("SUPABASE_DATABASE") or "postgres"
    user = os.getenv("SUPABASE_DB_USER") or os.getenv("SUPABASE_USERNAME_POOLER")
    password = os.getenv("SUPABASE_DB_PASSWORD") or os.getenv("SUPABASE_PASSWORD")

    missing = []
    if not host:
        missing.append("SUPABASE_DB_HOST")
    if not port:
        missing.append("SUPABASE_DB_PORT")
    if not dbname:
        missing.append("SUPABASE_DB_NAME")
    if not user:
        missing.append("SUPABASE_DB_USER")
    if not password:
        missing.append("SUPABASE_DB_PASSWORD")

    if missing:
        raise RuntimeError(
            "Missing .env variables: " + ", ".join(missing)
        )

    if password in ("YOUR_SUPABASE_PASSWORD_HERE", "[YOUR-PASSWORD]"):
        raise RuntimeError(
            "SUPABASE_DB_PASSWORD is still set to placeholder in .env. Please update it with your actual Supabase database password."
        )

    return psycopg2.connect(
        host=host,
        port=int(port),
        dbname=dbname,
        user=user,
        password=password,
        connect_timeout=15,
        sslmode="require",
    )


def quote_identifier(name):
    return '"' + name.replace('"', '""') + '"'


def convert_value(value):
    if value is None:
        return None

    if isinstance(value, bool):
        return int(value)

    if isinstance(value, (datetime, date, time)):
        return value.isoformat()

    if isinstance(value, (Decimal, UUID)):
        return str(value)

    if isinstance(value, (dict, list)):
        return json.dumps(value, default=str)

    if isinstance(value, memoryview):
        return value.tobytes()

    return value


def sqlite_type(data_type):
    if data_type in (
        "smallint", "integer", "bigint", "boolean"
    ):
        return "INTEGER"

    if data_type in ("real", "double precision"):
        return "REAL"

    if data_type in ("numeric", "decimal"):
        return "NUMERIC"

    if data_type == "bytea":
        return "BLOB"

    return "TEXT"


def get_tables(pg):
    with pg.cursor() as cur:
        cur.execute("""
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
              AND table_type = 'BASE TABLE'
            ORDER BY table_name
        """)
        return [row[0] for row in cur.fetchall()]


def get_columns(pg, table):
    with pg.cursor() as cur:
        cur.execute("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = %s
            ORDER BY ordinal_position
        """, (table,))
        columns = cur.fetchall()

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

    return columns, primary_keys


def sync_table(pg, sq, table):
    columns, primary_keys = get_columns(pg, table)

    if not columns:
        print(f"SKIP {table}: no columns")
        return

    qt = quote_identifier(table)

    definitions = []

    for name, data_type, nullable in columns:
        definition = (
            f"{quote_identifier(name)} {sqlite_type(data_type)}"
        )

        if nullable == "NO":
            definition += " NOT NULL"

        definitions.append(definition)

    if primary_keys:
        pk = ", ".join(quote_identifier(c) for c in primary_keys)
        definitions.append(f"PRIMARY KEY ({pk})")

    sq.execute(f"DROP TABLE IF EXISTS {qt}")
    sq.execute(
        f"CREATE TABLE {qt} "
        f"({', '.join(definitions)})"
    )

    col_names = [col[0] for col in columns]
    quoted_columns = ", ".join(
        quote_identifier(name) for name in col_names
    )
    placeholders = ", ".join("?" for _ in col_names)

    # Take a complete source snapshot for this table.
    with pg.cursor() as cur:
        cur.execute(
            sql.SQL("SELECT {} FROM {}.{}").format(
                sql.SQL(", ").join(sql.Identifier(col) for col in col_names),
                sql.Identifier("public"),
                sql.Identifier(table)
            )
        )

        # Delete existing mirror rows so deletions in Supabase
        # are reflected locally too.
        sq.execute(f"DELETE FROM {qt}")

        count = 0

        while True:
            rows = cur.fetchmany(BATCH_SIZE)
            if not rows:
                break

            values = [
                tuple(convert_value(v) for v in row)
                for row in rows
            ]

            sq.executemany(
                f"INSERT INTO {qt} "
                f"({quoted_columns}) VALUES ({placeholders})",
                values,
            )
            count += len(values)

    print(f"{table}: synchronized {count} rows")


def main():
    pg = None
    sq = None

    try:
        print("Connecting to Supabase...")
        pg = get_connection()
        print("Supabase connected.")

        sq = sqlite3.connect(SQLITE_PATH)
        sq.execute("PRAGMA foreign_keys = OFF")

        tables = get_tables(pg)

        if not tables:
            print("No tables found in the public schema.")
            return

        print(f"Found {len(tables)} public tables.")

        with sq:
            for table in tables:
                sync_table(pg, sq, table)

        print("\nSynchronization completed successfully.")
        print("SQLite file:", SQLITE_PATH)

    except Exception as error:
        print("\nSynchronization failed:", str(error))
        print("Check credentials, schema compatibility and data types.")

    finally:
        if sq:
            sq.close()
        if pg:
            pg.close()


if __name__ == "__main__":
    main()
