from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "File Manager Service"
    API_V1_STR: str = "/api/v1"
    
    # MinIO
    MINIO_ENDPOINT: str = "minio:9000"
    MINIO_ACCESS_KEY: str = "admin"
    MINIO_SECRET_KEY: str = "admin123"
    MINIO_BUCKET_RAW: str = "raw-files"
    MINIO_SECURE: bool = False
    
    # Database (for metadata)
    DATABASE_URL: str
    
    # Auth
    JWT_SECRET: str = "secret"
    JWT_ALGORITHM: str = "HS256"
    
    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True)

settings = Settings()
