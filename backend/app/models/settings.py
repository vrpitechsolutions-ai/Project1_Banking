
from sqlalchemy import (
    Column,
    BigInteger,
    String,
    Boolean,
    DateTime,
    ForeignKey,
    Identity,
    Text,
    JSON,
    text,
)

from app.db.session import Base


# ==========================================
# TABLE 1: PLATFORM_SETTINGS
# General company and platform configuration
# ==========================================
class PlatformSetting(Base):
    __tablename__ = "platform_settings"

    setting_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    company_legal_name = Column(String(200), nullable=False)
    cin = Column(String(30), unique=True)
    support_email = Column(String(150))
    timezone = Column(String(100), nullable=False)
    settlement_currency = Column(String(3), nullable=False)
    entity_tier = Column(String(50))

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
    updated_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )


# ==========================================
# TABLE 2: PLATFORM_SECURITY_SETTINGS
# Security and settlement automation switches
# ==========================================
class PlatformSecuritySetting(Base):
    __tablename__ = "platform_security_settings"

    security_setting_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    two_factor_enabled = Column(
        Boolean,
        nullable=False,
        server_default=text("false")
    )
    critical_alerts_enabled = Column(
        Boolean,
        nullable=False,
        server_default=text("true")
    )
    auto_settlement_enabled = Column(
        Boolean,
        nullable=False,
        server_default=text("false")
    )
    developer_sandbox_enabled = Column(
        Boolean,
        nullable=False,
        server_default=text("false")
    )
    updated_by = Column(
        BigInteger,
        ForeignKey("users.user_id")
    )

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
    updated_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )


# ==========================================
# TABLE 3: PLATFORM_NOTIFICATION_SETTINGS
# SMS and webhook notification configuration
# ==========================================
class PlatformNotificationSetting(Base):
    __tablename__ = "platform_notification_settings"

    notification_setting_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    channel_type = Column(
        String(30),
        nullable=False
    )
    provider_name = Column(String(100))
    endpoint_url = Column(String(500))
    enabled = Column(
        Boolean,
        nullable=False,
        server_default=text("true")
    )
    event_types = Column(JSON)
    configuration = Column(JSON)
    webhook_secret_encrypted = Column(Text)

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
    updated_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )


# ==========================================
# TABLE 4: PLATFORM_INTEGRATIONS
# External platform integration details
# ==========================================
class PlatformIntegration(Base):
    __tablename__ = "platform_integrations"

    integration_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    integration_name = Column(String(100), nullable=False)
    integration_type = Column(String(50), nullable=False)
    provider_name = Column(String(100))
    status = Column(
        String(30),
        nullable=False,
        server_default=text("'INACTIVE'")
    )
    configuration = Column(JSON)
    last_sync_at = Column(DateTime)

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
    updated_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )


# ==========================================
# TABLE 5: API_CREDENTIALS
# API keys and switch token metadata
# ==========================================
class APICredential(Base):
    __tablename__ = "api_credentials"

    credential_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    key_name = Column(String(100), nullable=False)
    key_identifier = Column(
        String(100),
        nullable=False,
        unique=True
    )
    key_snippet = Column(String(100))
    secret_hash = Column(String(255), nullable=False)

    environment = Column(
        String(30),
        nullable=False,
        server_default=text("'SANDBOX'")
    )
    status = Column(
        String(30),
        nullable=False,
        server_default=text("'ACTIVE'")
    )

    created_by = Column(
        BigInteger,
        ForeignKey("users.user_id")
    )

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
    last_used_at = Column(DateTime)
    expires_at = Column(DateTime)
    revoked_at = Column(DateTime)


# ==========================================
# TABLE 6: PLATFORM_AUDIT_LOGS
# Administrative activity history
# ==========================================
class PlatformAuditLog(Base):
    __tablename__ = "platform_audit_logs"

    audit_log_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id")
    )
    action = Column(String(100), nullable=False)
    module_name = Column(String(100), nullable=False)
    record_reference = Column(String(100))
    old_values = Column(JSON)
    new_values = Column(JSON)
    ip_address = Column(String(45))
    description = Column(Text)

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )


# ==========================================
# TABLE 7: PLATFORM_SECURITY_LOGS
# Security event history
# ==========================================
class PlatformSecurityLog(Base):
    __tablename__ = "platform_security_logs"

    security_log_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id")
    )
    event_type = Column(String(100), nullable=False)
    severity = Column(
        String(20),
        nullable=False,
        server_default=text("'INFO'")
    )
    ip_address = Column(String(45))
    device_info = Column(String(255))
    description = Column(Text)
    event_status = Column(String(30))

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )
