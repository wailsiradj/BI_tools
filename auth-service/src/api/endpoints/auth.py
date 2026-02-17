from datetime import timedelta
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session, joinedload
from src.db import models
from src.schemas import token as token_schema
from src.schemas import user as user_schema
from src.api import deps
from src.core import security
from src.core.config import settings

router = APIRouter()

@router.post("/login/access-token", response_model=token_schema.Token)
def login_access_token(
    db: Session = Depends(deps.get_db), form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        subject=user.id, expires_delta=access_token_expires
    )
    return {
        "access_token": access_token,
        "token_type": "bearer",
    }

@router.post("/register", response_model=user_schema.User)
def register_user(
    *,
    db: Session = Depends(deps.get_db),
    user_in: user_schema.UserCreate,
) -> Any:
    user = db.query(models.User).filter(models.User.email == user_in.email).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this username already exists in the system",
        )
    
    # 1. Create Company
    company = models.Company(
        name=user_in.company_name,
        logo_url=user_in.logo_url,
        industry=user_in.industry,
        website=user_in.website
    )
    db.add(company)
    db.flush() # Get ID
    
    # 2. Create Initial Workspace
    workspace = models.Workspace(name=user_in.workspace_name, company_id=company.id)
    db.add(workspace)
    db.flush()
    
    # 3. Create Admin Role for this company
    role = models.Role(name="Admin", company_id=company.id)
    db.add(role)
    db.flush()
    
    # 4. Create User
    user = models.User(
        email=user_in.email,
        hashed_password=security.get_password_hash(user_in.password),
        full_name=user_in.full_name,
        company_id=company.id,
        role_id=role.id,
        is_active=True,
    )
    db.add(user)
    
    # 5. Create Invitations if any
    if user_in.invitations:
        for invited_email in user_in.invitations:
            invitation = models.Invitation(
                email=invited_email,
                company_id=company.id,
                workspace_id=workspace.id,
                invited_by=user.id,
                role_id=role.id
            )
            db.add(invitation)
            
    db.commit()
    
    # Re-fetch user with company eagerly loaded
    user = db.query(models.User).options(joinedload(models.User.company)).filter(models.User.id == user.id).first()
    return user

@router.get("/me", response_model=user_schema.User)
def read_users_me(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    # Eager-load company relationship
    user = db.query(models.User).options(joinedload(models.User.company)).filter(models.User.id == current_user.id).first()
    return user
