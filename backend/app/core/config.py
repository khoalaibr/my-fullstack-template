from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "app"
    API_V1_PREFIX: str = "/api/v1"
    DB_URL: str = "postgresql+asyncpg://postgres:postgres@db:5432/appdb"
    REDIS_URL: str = "redis://redis:6379/0"
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:5174"


    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


    @property
    def cors_list(self) -> list[str]:
        return [s.strip() for s in self.CORS_ORIGINS.split(",") if s.strip()]


settings = Settings()