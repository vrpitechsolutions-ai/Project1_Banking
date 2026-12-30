
from logging.config import fileConfig
import importlib
import pkgutil

from alembic import context

import app.models
from app.db.session import Base, engine

config = context.config

if config.config_file_name:
    fileConfig(config.config_file_name)

# Import all application models so that Base.metadata
# contains every registered database table.
for module in pkgutil.iter_modules(app.models.__path__):
    importlib.import_module(f"app.models.{module.name}")

target_metadata = Base.metadata


def include_object(obj, name, type_, reflected, compare_to):
    # Keep the custom migration history table out of
    # automatic model-to-database comparison.
    if type_ == "table" and name == "migration_history":
        return False

    return True


def run_migrations_offline():
    context.configure(
        url=engine.url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        include_object=include_object,
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online():
    with engine.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            include_object=include_object,
            compare_type=True,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
