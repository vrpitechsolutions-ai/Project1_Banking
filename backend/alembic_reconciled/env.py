
from alembic import context
from sqlalchemy import text
import importlib
import pkgutil
import app.models
from app.db.session import Base

for module in pkgutil.iter_modules(app.models.__path__):
    importlib.import_module("app.models." + module.name)

connection = context.config.attributes.get("connection")

if connection is None:
    raise RuntimeError("Use the controlled migration test runner")

if connection.execute(text("SELECT current_database()")).scalar_one() != "banking_migration_110_test":
    raise RuntimeError("Wrong migration test database")


from sqlalchemy import inspect

def include_object(obj, name, type_, reflected, compare_to):
    return not (type_ == "table" and name == "migration_history")

def save_migration_history(ctx, step, heads, run_args):
    conn = ctx.connection

    if not step.is_migration:
        return

    if not inspect(conn).has_table("migration_history", schema="public"):
        return

    conn.execute(
        text("""
            INSERT INTO public.migration_history
                (from_version, to_version, migration_type)
            VALUES (:source, :destination, :kind)
        """),
        {
            "source": ",".join(step.source_revision_ids) or None,
            "destination": ",".join(step.destination_revision_ids) or None,
            "kind": "UPGRADE" if step.is_upgrade else "DOWNGRADE"
        }
    )

context.configure(
    connection=connection,
    target_metadata=Base.metadata,
    compare_type=True,
    include_object=include_object,
    on_version_apply=save_migration_history
)

with context.begin_transaction():
    context.run_migrations()
