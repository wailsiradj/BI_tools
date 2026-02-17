from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
import pandas as pd
import io
import uuid

from src.db import models
from src.schemas import user as user_schema
from src.schemas import rbac as rbac_schema
from src.api import deps
from src.core import security

router = APIRouter()

@router.get("/", response_model=List[user_schema.User])
def read_users(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """List all users in the current company."""
    users = db.query(models.User).filter(models.User.company_id == current_user.company_id).all()
    return users

@router.post("/bulk", response_model=List[user_schema.User])
async def bulk_add_users(
    file: UploadFile = File(...),
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """Bulk add users from CSV or Excel file."""
    # Read file
    content = await file.read()
    if file.filename.endswith('.csv'):
        df = pd.read_csv(io.BytesIO(content))
    elif file.filename.endswith(('.xls', '.xlsx')):
        df = pd.read_excel(io.BytesIO(content))
    else:
        raise HTTPException(status_code=400, detail="Unsupported file format. Use CSV or Excel.")

    # Expect columns: email, full_name, role_name
    required_cols = {'email', 'full_name'}
    if not required_cols.issubset(df.columns):
        raise HTTPException(status_code=400, detail=f"File must contain columns: {required_cols}")

    new_users = []
    for _, row in df.iterrows():
        email = row['email']
        full_name = row['full_name']
        role_name = row.get('role_name', 'Analyst') # Default role

        # Check if user exists
        existing_user = db.query(models.User).filter(models.User.email == email).first()
        if existing_user:
            continue

        # Find or create role
        role = db.query(models.Role).filter(
            models.Role.name == role_name,
            models.Role.company_id == current_user.company_id
        ).first()
        if not role:
            role = models.Role(name=role_name, company_id=current_user.company_id)
            db.add(role)
            db.flush()

        # Create user with a temporary random password
        temp_password = str(uuid.uuid4())[:12]
        user = models.User(
            email=email,
            full_name=full_name,
            hashed_password=security.get_password_hash(temp_password),
            company_id=current_user.company_id,
            role_id=role.id,
            is_active=True
        )
        db.add(user)
        new_users.append(user)
    
    db.commit()
    return new_users

@router.get("/roles", response_model=List[rbac_schema.Role])
def get_roles(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """List roles for the current company."""
    return db.query(models.Role).filter(models.Role.company_id == current_user.company_id).all()

@router.get("/permissions", response_model=List[rbac_schema.Permission])
def get_permissions(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """List all available permissions."""
    return db.query(models.Permission).all()

@router.post("/roles", response_model=rbac_schema.Role)
def create_role(
    role_in: rbac_schema.RoleCreate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """Create a new role with permissions."""
    role = models.Role(name=role_in.name, company_id=current_user.company_id)
    if role_in.permission_ids:
        permissions = db.query(models.Permission).filter(models.Permission.id.in_(role_in.permission_ids)).all()
        role.permissions = permissions
    db.add(role)
    db.commit()
    db.refresh(role)
    return role
