
from sqlalchemy import (
    BigInteger,
    Boolean,
    Column,
    Date,
    ForeignKey,
    Identity,
    Integer,
    String,
    TIMESTAMP,
    UniqueConstraint,
    text,
)

from app.db.session import Base


# ==========================================
# 1. USERS TABLE
# ==========================================
class User(Base):
    __tablename__ = "users"

    user_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    full_name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True)
    mobile_number = Column(String(15), nullable=False, unique=True)
    password_hash = Column(String(255))
    token_version = Column(
        Integer,
        nullable=False,
        server_default=text("0")
    )
    account_status = Column(
        String(20),
        nullable=False,
        server_default="ACTIVE"
    )
    email_verified = Column(Boolean, server_default=text("false"))
    mobile_verified = Column(Boolean, server_default=text("false"))
    created_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )
    updated_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )


# ==========================================
# 2. USER PROFILES TABLE
# ==========================================
class UserProfile(Base):
    __tablename__ = "user_profiles"

    profile_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", name="fk_user_profiles_user"),
        nullable=False,
        unique=True
    )
    date_of_birth = Column(Date)
    gender = Column(String(20))
    profile_image_url = Column(String(255))
    occupation = Column(String(100))
    created_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )
    updated_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )


# ==========================================
# 3. ROLES TABLE
# ==========================================
class Role(Base):
    __tablename__ = "roles"

    role_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", name="fk_roles_user"),
        nullable=True
    )
    full_name = Column(String(100), nullable=True)
    role_name = Column(String(50), nullable=False, unique=True)
    description = Column(String(255))
    created_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )


# ==========================================
# 4. USER ROLES TABLE
# ==========================================
class UserRole(Base):
    __tablename__ = "user_roles"

    user_role_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", name="fk_user_roles_user"),
        nullable=False
    )
    role_id = Column(
        BigInteger,
        ForeignKey("roles.role_id", name="fk_user_roles_role"),
        nullable=False
    )
    assigned_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "role_id",
            name="uq_user_roles"
        ),
    )


# ==========================================
# 5. OTP CHALLENGES TABLE
# ==========================================
class OTPChallenge(Base):
    __tablename__ = "otp_challenges"

    otp_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", name="fk_otp_challenges_user"),
        nullable=False
    )
    mobile_number = Column(String(15), nullable=False)
    otp_hash = Column(String(255), nullable=False)
    purpose = Column(String(30), nullable=False)
    expires_at = Column(TIMESTAMP, nullable=False)
    attempts = Column(Integer, server_default=text("0"))
    verified_at = Column(TIMESTAMP)
    created_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )


# ==========================================
# 6. OAUTH ACCOUNTS TABLE
# ==========================================
class OAuthAccount(Base):
    __tablename__ = "oauth_accounts"

    oauth_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", name="fk_oauth_accounts_user"),
        nullable=False
    )
    provider = Column(String(30), nullable=False)
    provider_user_id = Column(String(255), nullable=False)
    email = Column(String(150))
    created_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )
    updated_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )

    __table_args__ = (
        UniqueConstraint(
            "provider",
            "provider_user_id",
            name="uq_oauth_provider_user"
        ),
    )


# ==========================================
# 7. LOGIN ATTEMPTS TABLE
# ==========================================
class LoginAttempt(Base):
    __tablename__ = "login_attempts"

    attempt_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", name="fk_login_attempts_user")
    )
    login_method = Column(String(30), nullable=False)
    login_identifier = Column(String(150), nullable=False)
    ip_address = Column(String(45))
    is_success = Column(
        Boolean,
        nullable=False,
        server_default=text("false")
    )
    failure_reason = Column(String(255))
    attempted_at = Column(TIMESTAMP, server_default=text("CURRENT_TIMESTAMP"))



class RevokedToken(Base):
    __tablename__ = "revoked_tokens"

    id = Column(BigInteger, Identity(always=True), primary_key=True)

    token_jti = Column(String(255), nullable=False, unique=True)

    revoked_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )
class Device(Base):
    __tablename__ = "devices"

    device_id = Column(BigInteger, Identity(always=True), primary_key=True)
    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", name="fk_devices_user"),
        nullable=False,
    attempted_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )


# ==========================================
# 8. DEVICES TABLE
# ==========================================
class Device(Base):
    __tablename__ = "devices"

    device_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", name="fk_devices_user"),
        nullable=False
    )
    device_name = Column(String(100))
    device_type = Column(String(30), nullable=False)
    operating_system = Column(String(50))
    browser = Column(String(50))
    device_token = Column(String(255), unique=True)
    last_login = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )
    created_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )
    updated_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )


# ==========================================
# 9. REVOKED TOKENS TABLE
# ==========================================
class RevokedToken(Base):
    __tablename__ = "revoked_tokens"

    revoked_token_id = Column(
        BigInteger,
        Identity(always=True),
        primary_key=True
    )
    token_jti = Column(String(255), nullable=False, unique=True)
    expires_at = Column(TIMESTAMP, nullable=False)
    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id"),
        nullable=True
    )
    user_name = Column(String(100))
    user_id = Column(
        BigInteger,
        ForeignKey("users.user_id", name="fk_revoked_tokens_user"),
        nullable=True
    )
    user_name = Column(String(100), nullable=True)
    token_jti = Column(
        String(255),
        nullable=False,
        unique=True
    )
    expires_at = Column(TIMESTAMP, nullable=False)
    created_at = Column(
        TIMESTAMP,
        server_default=text("CURRENT_TIMESTAMP")
    )
