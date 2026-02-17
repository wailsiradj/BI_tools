from fastapi import APIRouter
from src.api.endpoints import files

api_router = APIRouter()
api_router.include_router(files.router, prefix="/files", tags=["files"])
