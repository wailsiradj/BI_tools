import os
from dotenv import load_dotenv

load_dotenv()

PROJECT_NAME = "BI Data Service"
API_V1_STR = "/api/v1"

DATABASE_URL = os.getenv("DATABASE_URL")
JWT_SECRET = os.getenv("JWT_SECRET", "secret")
JWT_ALGORITHM = "HS256"

# File Manager Service (for metadata and downloads)
FILE_MANAGER_URL = os.getenv("FILE_MANAGER_URL", "http://bi_file_manager:8001/api/v1")
