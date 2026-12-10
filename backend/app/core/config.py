import os
from pathlib import Path
from typing import List
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(ROOT_DIR / ".env", override=False)


class Settings:
    PROJECT_NAME: str = "VayuNaad — Urban Environmental Intelligence Network"
    PROJECT_VERSION: str = "2.5.0"
    API_PREFIX: str = "/api"

    # Server settings
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", 8000))

    # JWT Authentication
    JWT_SECRET: str = os.getenv("JWT_SECRET", "vayunaad-dev-secret-2026")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_DAYS: int = 7

    # Default Seed Credentials
    ADMIN_EMAIL: str = os.getenv("ADMIN_EMAIL", "admin@vayunaad.in").lower()
    ADMIN_PASSWORD: str = os.getenv("ADMIN_PASSWORD", "Admin@123")
    AUTHORITY_EMAIL: str = os.getenv("AUTHORITY_EMAIL", "authority@vayunaad.gov").lower()
    AUTHORITY_PASSWORD: str = os.getenv("AUTHORITY_PASSWORD", "Authority@123")
    CITIZEN_EMAIL: str = os.getenv("CITIZEN_EMAIL", "citizen@vayunaad.in").lower()
    CITIZEN_PASSWORD: str = os.getenv("CITIZEN_PASSWORD", "Citizen@123")

    # Database
    MONGODB_URI: str = os.getenv("MONGODB_URI", "")
    DATABASE_NAME: str = os.getenv("DATABASE_NAME", "vayunaad")

    # CORS
    CORS_ORIGINS: List[str] = [
        origin.strip()
        for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
        if origin.strip()
    ]

    # Telemetry settings
    TELEMETRY_INTERVAL_SEC: int = int(os.getenv("TELEMETRY_INTERVAL_SEC", 3))
    SOURCE_LABEL: str = "TELEMETRY_ENGINE"


settings = Settings()
