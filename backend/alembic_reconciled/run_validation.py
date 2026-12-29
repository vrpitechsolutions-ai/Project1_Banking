import os
import sys
import argparse
import importlib
import pkgutil
from pathlib import Path

from dotenv import dotenv_values
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.engine import make_url
from alembic.config import Config
from alembic.script import ScriptDirectory
from alembic.migration import MigrationContext
from alembic.autogenerate import compare_metadata
from alembic import command

parser = argparse.ArgumentParser()
parser.add_argument("--env-file", required=True)
args = parser.parse_args()

env_file = Path(args.env_file).resolve()
backend = Path(__file__).resolve().parents[1]

os.chdir(backend)
sys.path.insert(0, str(backend))

target = "banking_migration_110_test"

url = make_url(
    dotenv_values(env_file)["DATABASE_URL"]
).set(database=target)

os.environ["DATABASE_URL"] = url.render_as_string(hide_password=False)

import secrets
os.environ["JWT_SECRET_KEY"] = secrets.token_urlsafe(48)

import app.models
from app.db.session import Base

for module in pkgutil.iter_modules(app.models.__path__):
    importlib.import_module("app.models." + module.name)

engine = create_engine(url)
cfg = Config(str(backend / "alembic_reconciled.ini"))

heads = ScriptDirectory.from_config(cfg).get_heads()

if len(heads) != 1:
    raise RuntimeError("Expected exactly one migration head")

tracking = {"alembic_version", "migration_history"}
expected = set(Base.metadata.tables.keys()) | tracking

with engine.begin() as conn:

    if conn.execute(text("SELECT current_database()")).scalar_one() != target:
        raise RuntimeError("Wrong database")

    existing = set(inspect(conn).get_table_names(schema="public"))

    if not existing or existing == {"alembic_version"}:

        if existing and conn.execute(
            text("SELECT COUNT(*) FROM alembic_version")
        ).scalar_one():
            raise RuntimeError("Unexpected existing revision")

        cfg.attributes["connection"] = conn
        command.upgrade(cfg, "head")

    elif existing != expected:
        raise RuntimeError("Unexpected existing database schema")

    actual = set(inspect(conn).get_table_names(schema="public"))

    revision = conn.execute(
        text("SELECT version_num FROM alembic_version")
    ).scalars().all()

    differences = compare_metadata(
        MigrationContext.configure(
            conn,
            opts={
                "compare_type": True,
                "compare_server_default": True,
                "include_object": lambda obj, name, type_, reflected, compare_to:
                    not (type_ == "table" and name == "migration_history")
            }
        ),
        Base.metadata
    )

    triggers = conn.execute(text("""
        SELECT COUNT(*)
        FROM pg_trigger t
        JOIN pg_class c ON c.oid = t.tgrelid
        JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'public'
        AND NOT t.tgisinternal
    """)).scalar_one()

    print("DATABASE:", target)
    print("APPLICATION TABLES:", len(actual - tracking))
    print("TOTAL TABLES:", len(actual))
    print("TRIGGERS:", triggers)
    print("MIGRATION HEADS:", len(heads))
    print("SCHEMA DIFFERENCES:", len(differences))

    if actual != expected or revision != heads or differences or triggers != 22:
        raise RuntimeError("Migration validation failed")

print("MIGRATION VALIDATION: PASSED")
