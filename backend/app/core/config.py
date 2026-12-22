
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    APP_NAME: str = "Explainable and Adaptive Cost-Aware Multi-Model Router"
    APP_VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api/v1"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # AI Providers
    GEMINI_API_KEY: str = ""
    OPENROUTER_API_KEY: str = ""

    # Supabase Database
    DATABASE_URL: str = ""

    # Supabase Authentication
    SUPABASE_URL: str = ""
    SUPABASE_PUBLISHABLE_KEY: str = ""    
    
    # API CORS settings
    ALLOWED_ORIGIN: str

    # Legacy API key (temporary)
    API_ACCESS_KEY: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
