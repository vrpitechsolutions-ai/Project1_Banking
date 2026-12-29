
"""Add System and Settings tables."""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# Revision identifiers
revision = "6493b03c31f2"
down_revision = "998f3abbda74"
branch_labels = None
depends_on = None


def upgrade():

    # TABLE 1: PLATFORM_SETTINGS
    op.create_table(
        "platform_settings",
        sa.Column(
            "setting_id",
            sa.BigInteger(),
            sa.Identity(always=True),
            primary_key=True
        ),
        sa.Column("company_legal_name", sa.String(200), nullable=False),
        sa.Column("cin", sa.String(30), unique=True),
        sa.Column("support_email", sa.String(150)),
        sa.Column("timezone", sa.String(100), nullable=False),
        sa.Column("settlement_currency", sa.String(3), nullable=False),
        sa.Column("entity_tier", sa.String(50)),
        sa.Column(
            "created_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP")
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP")
        ),
    )

    # TABLE 2: PLATFORM_SECURITY_SETTINGS
    op.create_table(
        "platform_security_settings",
        sa.Column(
            "security_setting_id",
            sa.BigInteger(),
            sa.Identity(always=True),
            primary_key=True
        ),
        sa.Column(
            "two_factor_enabled",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("false")
        ),
        sa.Column(
            "critical_alerts_enabled",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("true")
        ),
        sa.Column(
            "auto_settlement_enabled",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("false")
        ),
        sa.Column(
            "developer_sandbox_enabled",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("false")
        ),
        sa.Column(
            "updated_by",
            sa.BigInteger(),
            sa.ForeignKey("users.user_id")
        ),
        sa.Column(
            "created_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP")
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP")
        ),
    )

    # TABLE 3: PLATFORM_NOTIFICATION_SETTINGS
    op.create_table(
        "platform_notification_settings",
        sa.Column(
            "notification_setting_id",
            sa.BigInteger(),
            sa.Identity(always=True),
            primary_key=True
        ),
        sa.Column("channel_type", sa.String(30), nullable=False),
        sa.Column("provider_name", sa.String(100)),
        sa.Column("endpoint_url", sa.String(500)),
        sa.Column(
            "enabled",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("true")
        ),
        sa.Column("event_types", postgresql.JSON()),
        sa.Column("configuration", postgresql.JSON()),
        sa.Column("webhook_secret_encrypted", sa.Text()),
        sa.Column(
            "created_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP")
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP")
        ),
    )

    # TABLE 4: PLATFORM_INTEGRATIONS
    op.create_table(
        "platform_integrations",
        sa.Column(
            "integration_id",
            sa.BigInteger(),
            sa.Identity(always=True),
            primary_key=True
        ),
        sa.Column("integration_name", sa.String(100), nullable=False),
        sa.Column("integration_type", sa.String(50), nullable=False),
        sa.Column("provider_name", sa.String(100)),
        sa.Column(
            "status",
            sa.String(30),
            nullable=False,
            server_default=sa.text("'INACTIVE'")
        ),
        sa.Column("configuration", postgresql.JSON()),
        sa.Column("last_sync_at", sa.DateTime()),
        sa.Column(
            "created_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP")
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP")
        ),
    )

    # TABLE 5: API_CREDENTIALS
    op.create_table(
        "api_credentials",
        sa.Column(
            "credential_id",
            sa.BigInteger(),
            sa.Identity(always=True),
            primary_key=True
        ),
        sa.Column("key_name", sa.String(100), nullable=False),
        sa.Column("key_identifier", sa.String(100), nullable=False),
        sa.Column("key_snippet", sa.String(100)),
        sa.Column("secret_hash", sa.String(255), nullable=False),
        sa.Column(
            "environment",
            sa.String(30),
            nullable=False,
            server_default=sa.text("'SANDBOX'")
        ),
        sa.Column(
            "status",
            sa.String(30),
            nullable=False,
            server_default=sa.text("'ACTIVE'")
        ),
        sa.Column(
            "created_by",
            sa.BigInteger(),
            sa.ForeignKey("users.user_id")
        ),
        sa.Column(
            "created_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP")
        ),
        sa.Column("last_used_at", sa.DateTime()),
        sa.Column("expires_at", sa.DateTime()),
        sa.Column("revoked_at", sa.DateTime()),
        sa.UniqueConstraint(
            "key_identifier",
            name="uq_api_credentials_key_identifier"
        ),
    )

    # TABLE 6: PLATFORM_AUDIT_LOGS
    op.create_table(
        "platform_audit_logs",
        sa.Column(
            "audit_log_id",
            sa.BigInteger(),
            sa.Identity(always=True),
            primary_key=True
        ),
        sa.Column(
            "user_id",
            sa.BigInteger(),
            sa.ForeignKey("users.user_id")
        ),
        sa.Column("action", sa.String(100), nullable=False),
        sa.Column("module_name", sa.String(100), nullable=False),
        sa.Column("record_reference", sa.String(100)),
        sa.Column("old_values", postgresql.JSON()),
        sa.Column("new_values", postgresql.JSON()),
        sa.Column("ip_address", sa.String(45)),
        sa.Column("description", sa.Text()),
        sa.Column(
            "created_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP")
        ),
    )

    # TABLE 7: PLATFORM_SECURITY_LOGS
    op.create_table(
        "platform_security_logs",
        sa.Column(
            "security_log_id",
            sa.BigInteger(),
            sa.Identity(always=True),
            primary_key=True
        ),
        sa.Column(
            "user_id",
            sa.BigInteger(),
            sa.ForeignKey("users.user_id")
        ),
        sa.Column("event_type", sa.String(100), nullable=False),
        sa.Column(
            "severity",
            sa.String(20),
            nullable=False,
            server_default=sa.text("'INFO'")
        ),
        sa.Column("ip_address", sa.String(45)),
        sa.Column("device_info", sa.String(255)),
        sa.Column("description", sa.Text()),
        sa.Column("event_status", sa.String(30)),
        sa.Column(
            "created_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP")
        ),
    )


def downgrade():

    op.drop_table("platform_security_logs")
    op.drop_table("platform_audit_logs")
    op.drop_table("api_credentials")
    op.drop_table("platform_integrations")
    op.drop_table("platform_notification_settings")
    op.drop_table("platform_security_settings")
    op.drop_table("platform_settings")
