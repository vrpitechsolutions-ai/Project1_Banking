"""Run as python -m checks.profile_server from backend. Local API test only."""

import os
from dotenv import dotenv_values
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url

url = make_url(dotenv_values(".env")["DATABASE_URL"]).set(
    database="banking_profile_api_test"
)
if url.host not in ("localhost", "127.0.0.1", "::1") or url.query:
    raise SystemExit("Use a simple local PostgreSQL test URL")
os.environ["DATABASE_URL"] = url.render_as_string(hide_password=False)
from app.main import app
from app.db.session import engine
import uvicorn

with engine.connect() as conn:
    conn.execute(text("SET TRANSACTION READ ONLY"))
    database, version = conn.execute(
        text("SELECT current_database(),version_num FROM public.alembic_version")
    ).one()
    if database != url.database or version != "a6e4d9c27f10":
        raise SystemExit("Unexpected database or profile revision. Stopping.")
    print("Verified", database, version)
    print(
        "Existing demo login present:",
        conn.scalar(
            text(
                "SELECT EXISTS(SELECT 1 FROM public.users WHERE lower(email)='mounika.test@example.com')"
            )
        ),
    )
uvicorn.run(app, host="127.0.0.1", port=8000)

