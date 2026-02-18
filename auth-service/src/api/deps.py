from typing import Generator, Optional, List
from fastapi import Depends, HTTPException, status, Header
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from pydantic import ValidationError
from sqlalchemy.orm import Session
from src.db.session import SessionLocal
from src.core import security
from src.core.config import settings
from src.schemas import token as token_schema
from src.db import models

reusable_oauth2 = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/login/access-token"
)

def get_db() -> Generator:
    try:
        db = SessionLocal()
        yield db
    finally:
        db.close()

def get_current_user(
    db: Session = Depends(get_db),
    token: str = Depends(reusable_oauth2)
) -> models.User:
    try:
        payload = jwt.decode(
            token, settings.JWT_SECRET, algorithms=[security.ALGORITHM]
        )
        token_data = token_schema.TokenPayload(**payload)
    except (JWTError, ValidationError):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Could not validate credentials",
        )
    # Eager load role and permissions
    from sqlalchemy.orm import joinedload
    user = db.query(models.User).options(
        joinedload(models.User.role).joinedload(models.Role.permissions)
    ).filter(models.User.id == token_data.sub).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

class PermissionChecker:
    def __init__(self, required_permissions: List[str]):
        self.required_permissions = required_permissions

    def __call__(
        self, 
        current_user: models.User = Depends(get_current_user),
        db: Session = Depends(get_db),
        x_workspace_id: Optional[str] = Header(None, alias="X-Workspace-ID")
    ) -> bool:
        # 1. Gather all permissions from global role
        user_permissions = set()
        if current_user.role:
            user_permissions.update({p.name for p in current_user.role.permissions})
        
        # 2. Gather permissions from specific workspace role if context provided
        if x_workspace_id:
            ws_role = db.query(models.UserWorkspaceRole).filter(
                models.UserWorkspaceRole.user_id == current_user.id,
                models.UserWorkspaceRole.workspace_id == x_workspace_id
            ).first()
            if ws_role and ws_role.role:
                user_permissions.update({p.name for p in ws_role.role.permissions})

        # 3. Check for required permissions
        for perm in self.required_permissions:
            # Check for direct match or "manage" override for that resource
            # e.g., if "file:read" is required, "file:manage" or global "Admin" works.
            resource_part = perm.split(":")[0] if ":" in perm else None
            manage_perm = f"{resource_part}:manage" if resource_part else None
            
            has_perm = (
                perm in user_permissions or 
                (manage_perm and manage_perm in user_permissions) or
                "all:manage" in user_permissions  # Super-admin escape hatch if we add it later
            )
            
            if not has_perm:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Permission denied: {perm} required"
                )
        return True
