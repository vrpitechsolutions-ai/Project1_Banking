from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


PROJECT_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    PROFILE_OTP_URL: str = ""
    PROFILE_OTP_TOKEN: str = ""
    # Explicit local fixtures only. Never infer customer identity from user ID.
    DEMO_CUSTOMERS: dict[str, int] = {}
    DATABASE_URL: str
    FRONTEND_URL: str = "http://localhost:5173"

    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[2] / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()

frontend_url = settings.FRONTEND_URL
