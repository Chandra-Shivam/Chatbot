from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # App
    app_name: str = "ChatAssistance"
    app_env: str = "development"
    log_level: str = "INFO"
    cors_origins: str = "http://localhost:3000,http://0.0.0.0:3000"

    # Database
    database_url: str = "postgresql+asyncpg://chatassist:password@localhost:5432/chatassistance"
    database_pool_size: int = 10

    # Redis
    redis_url: str = "redis://localhost:6379/0"

    # AI
    ai_provider: str = "vllm"  # vllm | ollama
    vllm_base_url: str = "http://localhost:8001/v1"
    vllm_model_name: str = "mistralai/Mistral-7B-Instruct-v0.3"
    ai_default_temperature: float = 0.7
    ai_default_max_tokens: int = 512
    ai_num_suggestions: int = 2

    # OCR
    ocr_engine: str = "paddleocr"
    ocr_language: str = "en"

    # Storage
    upload_dir: str = "./uploads"
    max_upload_size_mb: int = 10

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8", "extra": "ignore"}

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",")]

    @property
    def is_development(self) -> bool:
        return self.app_env == "development"


@lru_cache
def get_settings() -> Settings:
    return Settings()
