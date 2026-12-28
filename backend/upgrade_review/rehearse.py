"""Local PostgreSQL clone only. Never applies DDL or DML to the source or reference."""

from pathlib import Path
import argparse
import re
from dotenv import dotenv_values
from sqlalchemy.engine import make_url
import psycopg

SOURCE = "banking_integration_75"
TARGET = "banking_upgrade_rehearsal_112"
REFERENCE = "banking_migration_110_test"
OLD, NEW = "cf75bade2301", "749a47b6af39"


def require(condition, why):
    if not condition:
        raise RuntimeError(why)


def connect(name):
    u = make_url(dotenv_values(".env")["DATABASE_URL"])
    require(
        u.host in ("localhost", "127.0.0.1", "::1") and not u.query,
        "Use a simple local PostgreSQL URL without query parameters",
    )
    c = psycopg.connect(
        host=u.host,
        port=u.port or 5432,
        dbname=name,
        user=u.username,
        password=u.password,
        connect_timeout=5,
        autocommit=True,
    )
    require(
        c.execute("select current_database()").fetchone() == (name,),
        "Unexpected database",
    )
    return c


def schema(c):
    queries = {
        "columns": """SELECT table_name,column_name,data_type,udt_name,is_nullable,column_default,
        character_maximum_length,numeric_precision,numeric_scale,datetime_precision,identity_generation,generation_expression
        FROM information_schema.columns WHERE table_schema='public'""",
        "constraints": """SELECT conrelid::regclass::text,pg_get_constraintdef(oid),convalidated
        FROM pg_constraint WHERE connamespace='public'::regnamespace AND contype IN ('p','u','c','f','x')""",
        "indexes": """SELECT tablename,regexp_replace(indexdef,' INDEX [^ ]+ ON ',' INDEX ON ')
        FROM pg_indexes WHERE schemaname='public'""",
        "triggers": """SELECT pg_get_triggerdef(t.oid),t.tgenabled,pg_get_functiondef(t.tgfoid)
        FROM pg_trigger t JOIN pg_class r ON r.oid=t.tgrelid
        WHERE r.relnamespace='public'::regnamespace AND NOT t.tgisinternal""",
    }
    from collections import Counter

    return {name: Counter(c.execute(q).fetchall()) for name, q in queries.items()}


def tables(c):
    return [
        r[0]
        for r in c.execute(
            "SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY 1"
        )
    ]


def check(c, n, rev):
    require(
        len(tables(c)) == n
        and c.execute("SELECT version_num FROM public.alembic_version").fetchall()
        == [(rev,)],
        "Unexpected table count or revision",
    )


def execute(create, keep):
    with connect(REFERENCE) as ref, ref.transaction():
        ref.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY")
        ref.execute("SET LOCAL search_path=public,pg_catalog")
        check(ref, 112, NEW)
        expected = schema(ref)
    if create:
        with connect("postgres") as admin:
            require(
                admin.execute("SELECT current_setting('is_superuser')").fetchone()[0]
                == "on",
                "The local clone operation requires an existing PostgreSQL administrator",
            )
            admin.execute(
                "CREATE DATABASE banking_upgrade_rehearsal_112 TEMPLATE banking_integration_75 CONNECTION LIMIT 0"
            )
            admin.execute(
                "REVOKE CONNECT ON DATABASE banking_upgrade_rehearsal_112 FROM PUBLIC"
            )
            print("Private local clone created. It contains data. Do not share it.")
    with connect(TARGET) as c, c.transaction(force_rollback=not keep):
        c.execute("SET LOCAL search_path=public,pg_catalog")
        c.execute("SET LOCAL lock_timeout='5s'")
        c.execute("SET LOCAL statement_timeout='120s'")
        check(c, 75, OLD)
        require(
            not c.execute(
                "SELECT 1 FROM pg_stat_activity WHERE datname=current_database() AND pid<>pg_backend_pid()"
            ).fetchone(),
            "Close other connections to the rehearsal database",
        )
        old = tables(c)
        snapshots = []
        for i, t in enumerate(old):
            require(re.fullmatch("[a-z_][a-z0-9_]*", t), "Unexpected table name")
            c.execute(f'LOCK TABLE public."{t}" IN ACCESS EXCLUSIVE MODE')
            if t == "alembic_version":
                continue
            names = [
                d.name
                for d in c.execute(f'SELECT * FROM public."{t}" LIMIT 0').description
            ]
            cols = ",".join('"' + x.replace('"', '""') + '"' for x in names)
            c.execute(
                f'CREATE TEMP TABLE before_{i} ON COMMIT DROP AS SELECT * FROM public."{t}"'
            )
            snapshots.append((t, i, cols))
        c.execute(Path(__file__).with_name("changes.sql").read_text(encoding="utf8"))
        actual = schema(c)
        for key in expected:
            if expected[key] != actual[key]:
                print(
                    "Mismatch:",
                    key,
                    "missing",
                    sum((expected[key] - actual[key]).values()),
                    "additional",
                    sum((actual[key] - expected[key]).values()),
                )
                raise RuntimeError(
                    "Reference mismatch. Rolled back. Check differences before any handover."
                )
        for t, i, cols in snapshots:
            a = f"SELECT to_jsonb(x) FROM before_{i} x"
            b = f'SELECT to_jsonb(x) FROM (SELECT {cols} FROM public."{t}") x'
            require(
                not c.execute(
                    f"({a} EXCEPT ALL {b}) UNION ALL ({b} EXCEPT ALL {a}) LIMIT 1"
                ).fetchone(),
                "Rows changed in " + t,
            )
        require(
            c.execute(
                "UPDATE public.alembic_version SET version_num=%s WHERE version_num=%s",
                (NEW, OLD),
            ).rowcount
            == 1,
            "Tracking update failed",
        )
        c.execute(
            "INSERT INTO public.migration_history(from_version,to_version,migration_type) VALUES (%s,%s,'UPGRADE')",
            (OLD, NEW),
        )
        check(c, 112, NEW)
    print("PASS: clone upgraded" if keep else "PASS: dry run rolled back on the clone")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create-clone", action="store_true")
    parser.add_argument("--keep-on-clone", action="store_true")
    opts = parser.parse_args()
    execute(opts.create_clone, opts.keep_on_clone)
