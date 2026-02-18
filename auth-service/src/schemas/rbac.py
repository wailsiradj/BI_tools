from typing import Optional, List
from pydantic import BaseModel

class PermissionBase(BaseModel):
    name: str
    description: Optional[str] = None

class PermissionCreate(PermissionBase):
    pass

class Permission(PermissionBase):
    id: str

    class Config:
        from_attributes = True

class RoleBase(BaseModel):
    name: str
    company_id: Optional[str] = None

class RoleCreate(RoleBase):
    permission_ids: Optional[List[str]] = None

class RoleUpdate(BaseModel):
    name: Optional[str] = None
    permission_ids: Optional[List[str]] = None

class Role(RoleBase):
    id: str
    permissions: List[Permission] = []

    class Config:
        from_attributes = True

class UserWorkspaceRoleBase(BaseModel):
    user_id: str
    workspace_id: str
    role_id: str

class UserWorkspaceRoleCreate(UserWorkspaceRoleBase):
    pass

class UserWorkspaceRole(UserWorkspaceRoleBase):
    role: Role

    class Config:
        from_attributes = True

class WorkspacePermissionsUpdate(BaseModel):
    workspace_id: str
    role_id: str

class UserWorkspacePermissionsUpdate(BaseModel):
    assignments: List[WorkspacePermissionsUpdate]
