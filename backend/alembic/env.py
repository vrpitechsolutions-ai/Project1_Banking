import app.models.dashboard
import app.models.bank_account
import app.models.digital_services
from logging.config import fileConfig
from alembic import context
from sqlalchemy import inspect, text

from app.db.session import Base, engine
from app.models import (
    user,
    product,
    customer,
    order,
    payment,
    support,
    settings,
)


config = context.config

if config.config_file_name:
    fileConfig(config.config_file_name)


# Load all application models before migration comparison.
import importlib
import pkgutil
import app.models

for module in pkgutil.iter_modules(app.models.__path__):
    importlib.import_module("app.models." + module.name)

target_metadata = Base.metadata


# Automatically record successful migration history
def save_migration_history(ctx, step, heads, run_args):

    connection = ctx.connection

    if not step.is_migration:
        return

    # Check whether history table exists
    if not inspect(connection).has_table(
        "migration_history",
        schema="public"
    ):
        return

    from_revision = (
        ",".join(step.source_revision_ids) or None
    )

    to_revision = (
        ",".join(step.destination_revision_ids) or None
    )

    connection.execute(
        text("""
            INSERT INTO public.migration_history (
                from_revision,
                to_revision,
                migration_status
            )
            VALUES (
                :from_revision,
                :to_revision,
                :migration_status
            )
        """),
        {
            "from_revision": from_revision,
            "to_revision": to_revision,
            "migration_status": "SUCCESS"
        }
    )

# Exclude the migration tracking table
# from automatic model comparisons
def include_object(obj, name, type_, reflected, compare_to):

    if type_ == "table" and name == "migration_history":
        return False

    return True


# Offline migrations
def run_migrations_offline():

    context.configure(
        url=engine.url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        include_object=include_object
    )

    with context.begin_transaction():
        context.run_migrations()


# Online migrations
def run_migrations_online():

    with engine.connect() as connection:

        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            include_object=include_object,
            on_version_apply=save_migration_history
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()