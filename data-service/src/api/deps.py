from typing import Generator, Optional
from fastapi import Depends, HTTPException, Header
from jose import jwt, JWTError
from sqlalchemy.orm import Session
from src.db.base import SessionLocal
from src.core import config

def get_db() -> Generator:
    try:
        db = SessionLocal()
        yield db
    finally:
        db.close()

async def get_current_user(
    authorization: Optional[str] = Header(None),
    x_company_id: Optional[str] = Header(None),
    x_workspace_id: Optional[str] = Header(None)
):
    """
    Simplified user injection based on headers passed by API Gateway.
    In a real scenario, we'd also validate the JWT here if not already 
    done by the gateway.
    """
    if not x_company_id:
        raise HTTPException(status_code=401, detail="X-Company-ID header missing")
    
    return {
        "company_id": x_company_id,
        "workspace_id": x_workspace_id,
        "user_id": "system", # Placeholder
        "token": authorization
    }
