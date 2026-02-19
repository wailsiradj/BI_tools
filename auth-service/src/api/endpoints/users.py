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
    permission: bool = Depends(deps.PermissionChecker(["user:read"]))
) -> Any:
    """List all users in the current company."""
    users = db.query(models.User).filter(models.User.company_id == current_user.company_id).all()
    return users

@router.get("/me", response_model=user_schema.User)
def read_user_me(
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """Get current user."""
    return current_user

@router.patch("/me", response_model=user_schema.User)
def update_user_me(
    user_in: user_schema.ProfileUpdate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """Update own profile."""
    user = current_user
    update_data = user_in.model_dump(exclude_unset=True)
    if "password" in update_data:
        user.hashed_password = security.get_password_hash(update_data["password"])
        del update_data["password"]
    
    for field, value in update_data.items():
        setattr(user, field, value)
    
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@router.post("/", response_model=user_schema.User)
def create_user(
    user_in: user_schema.AdminUserCreate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
    permission: bool = Depends(deps.PermissionChecker(["user:manage"]))
) -> Any:
    """Manual user provisioning by an administrator."""
    # Check if user already exists
    user = db.query(models.User).filter(models.User.email == user_in.email).first()
    if user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Verify role exists in the company
    role = db.query(models.Role).filter(
        models.Role.id == user_in.role_id,
        models.Role.company_id == current_user.company_id
    ).first()
    if not role:
        raise HTTPException(status_code=400, detail="Invalid role selection")

    new_user = models.User(
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=security.get_password_hash(user_in.password),
        company_id=current_user.company_id,
        role_id=user_in.role_id,
        is_active=user_in.is_active
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@router.patch("/{user_id}", response_model=user_schema.User)
def update_user(
    user_id: str,
    user_in: user_schema.UserUpdate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
    permission: bool = Depends(deps.PermissionChecker(["user:write"]))
) -> Any:
    """Update a user's details and role."""
    user = db.query(models.User).filter(
        models.User.id == user_id, 
        models.User.company_id == current_user.company_id
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    update_data = user_in.model_dump(exclude_unset=True)
    if "password" in update_data:
        user.hashed_password = security.get_password_hash(update_data["password"])
        del update_data["password"]
    
    for field, value in update_data.items():
        setattr(user, field, value)
    
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

@router.delete("/{user_id}", response_model=user_schema.User)
def delete_user(
    user_id: str,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """Delete a user."""
    user = db.query(models.User).filter(
        models.User.id == user_id, 
        models.User.company_id == current_user.company_id
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
        
    db.delete(user)
    db.commit()
    return user

@router.post("/bulk", response_model=List[user_schema.User])
async def bulk_add_users(
    file: UploadFile = File(...),
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
    permission: bool = Depends(deps.PermissionChecker(["user:manage"]))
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

@router.get("/{user_id}/workspaces", response_model=List[rbac_schema.UserWorkspaceRole])
def get_user_workspaces(
    user_id: str,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """Get all workspaces assigned to a user."""
    return db.query(models.UserWorkspaceRole).filter(models.UserWorkspaceRole.user_id == user_id).all()

@router.post("/{user_id}/workspaces", response_model=List[rbac_schema.UserWorkspaceRole])
def assign_user_workspaces(
    user_id: str,
    data: rbac_schema.UserWorkspacePermissionsUpdate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """Update workspace assignments for a user."""
    # Remove existing assignments
    db.query(models.UserWorkspaceRole).filter(models.UserWorkspaceRole.user_id == user_id).delete()
    
    # Add new assignments
    for assignment in data.assignments:
        user_workspace_role = models.UserWorkspaceRole(
            user_id=user_id,
            workspace_id=assignment.workspace_id,
            role_id=assignment.role_id
        )
        db.add(user_workspace_role)
    
    db.commit()
    return db.query(models.UserWorkspaceRole).filter(models.UserWorkspaceRole.user_id == user_id).all()

@router.get("/roles", response_model=List[rbac_schema.Role])
def get_roles(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
    permission: bool = Depends(deps.PermissionChecker(["role:read"]))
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

@router.patch("/roles/{role_id}", response_model=rbac_schema.Role)
def update_role(
    role_id: str,
    role_in: rbac_schema.RoleUpdate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """Update a role and its permissions."""
    role = db.query(models.Role).filter(
        models.Role.id == role_id, 
        models.Role.company_id == current_user.company_id
    ).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    
    if role_in.name:
        role.name = role_in.name
    if role_in.permission_ids is not None:
        permissions = db.query(models.Permission).filter(models.Permission.id.in_(role_in.permission_ids)).all()
        role.permissions = permissions
    
    db.add(role)
    db.commit()
    db.refresh(role)
    return role

@router.delete("/roles/{role_id}", response_model=rbac_schema.Role)
def delete_role(
    role_id: str,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """Delete a role."""
    role = db.query(models.Role).filter(
        models.Role.id == role_id, 
        models.Role.company_id == current_user.company_id
    ).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    
    # Check if any user is using this role
    users_with_role = db.query(models.User).filter(models.User.role_id == role_id).first()
    if users_with_role:
        raise HTTPException(status_code=400, detail="Cannot delete role as it is assigned to users")
        
    db.delete(role)
    db.commit()
    return role

@router.post("/permissions/seed", response_model=List[rbac_schema.Permission])
def seed_permissions(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """Seed initial system permissions and ensure Admin role has full access."""
    resources = [
        "user", "role", "company", "workspace", "dataset", 
        "visualization", "dashboard", "datasource", 
        "pipeline", "file"
    ]
    actions = ["read", "write", "manage"]
    
    # 1. Create permissions
    standard_permissions = []
    for res in resources:
        for action in actions:
            name = f"{res}:{action}"
            desc = f"Can {action} {res}s"
            standard_permissions.append({"name": name, "description": desc})
    
    for p_data in standard_permissions:
        perm = db.query(models.Permission).filter(models.Permission.name == p_data["name"]).first()
        if not perm:
            perm = models.Permission(**p_data)
            db.add(perm)
    
    db.commit()

    # 2. Assign all permissions to "Admin" role for the current company
    all_permissions = db.query(models.Permission).all()
    
    if current_user.company_id:
        admin_role = db.query(models.Role).filter(
            models.Role.name == "Admin",
            models.Role.company_id == current_user.company_id
        ).first()
        
        if not admin_role:
            admin_role = models.Role(name="Admin", company_id=current_user.company_id)
            db.add(admin_role)
            db.flush()
            
        admin_role.permissions = all_permissions
        db.add(admin_role)
        db.commit()
    
    return db.query(models.Permission).all()
