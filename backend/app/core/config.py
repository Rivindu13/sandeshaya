
from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # "development" prints emails to the terminal; anything else needs a real
    # email provider (to be added before launch).
    environment: str = "development"

    db_host: str = "127.0.0.1"
    db_port: int = 55432
    db_name: str
    db_user: str
    db_password: str

    # Secret used to protect login codes (HMAC). Long and random; never commit.
    auth_secret: str = Field(min_length=32)

    # Public address of the Next.js site, used in password-reset links.
    frontend_url: str = "http://localhost:3000"

    # Image storage: "local" (a folder, for development) until a cloud
    # provider (R2 / S3) is chosen and added in services/storage.py.
    storage_backend: str = "local"
    local_storage_dir: str = ".local-storage"

    # Outgoing email (sign-in codes, password links). Leave SMTP_HOST empty
    # to only write emails to backend/dev-emails.log (development).
    # Gmail: SMTP_HOST=smtp.gmail.com, SMTP_PORT=587, SMTP_USER=<your gmail>,
    # SMTP_PASSWORD=<a Gmail App Password, not your normal password>.
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = ""  # defaults to SMTP_USER

    session_hours: int = 24
    login_code_minutes: int = 10
    login_code_max_attempts: int = 5
    password_reset_minutes: int = 60
    account_invite_hours: int = 72

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def is_development(self) -> bool:
        return self.environment == "development"


@lru_cache
def get_settings() -> Settings:
    return Settings()
