from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.core import config
from src.api.api import api_router
from src.db.models import Dataset, Pipeline  # Import to register models
from src.db.base import Base, engine

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title=config.PROJECT_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=config.API_V1_STR)

@app.get("/")
def root():
    return {"message": "Data Service is online"}
