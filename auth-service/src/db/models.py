from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Table
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from src.db.base import Base
import uuid

def generate_uuid():
    return str(uuid.uuid4())

# Many-to-Many for Users and Workspaces (if a user can belong to multiple workspaces)
# Or Roles can be per workspace.
# Prompt says: "companies, workspaces, users, roles, permissions".
# Multi-tenant isolation using tenant_id (company_id).

class Company(Base):
    __tablename__ = "companies"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, unique=True, index=True)
    logo_url = Column(String, nullable=True)
    industry = Column(String, nullable=True)
    website = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    workspaces = relationship("Workspace", back_populates="company")
    users = relationship("User", back_populates="company")
    roles = relationship("Role", back_populates="company")

class Invitation(Base):
    __tablename__ = "invitations"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, index=True)
    role_id = Column(String, ForeignKey("roles.id"))
    company_id = Column(String, ForeignKey("companies.id"))
    workspace_id = Column(String, ForeignKey("workspaces.id"), nullable=True)
    invited_by = Column(String, ForeignKey("users.id"))
    status = Column(String, default="pending") # pending, accepted, expired
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Workspace(Base):
    __tablename__ = "workspaces"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, index=True)
    company_id = Column(String, ForeignKey("companies.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    company = relationship("Company", back_populates="workspaces")
    # Users might be assigned to workspaces via a mapping table if strictly separate
    # or just have workspace_id in user if 1:1 active workspace session.
    # But usually a user belongs to a company and has access to workspaces.
    # Let's keep it simple: User belongs to Company. Access to Workspace is handled via permissions/roles.

class Permission(Base):
    __tablename__ = "permissions"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, unique=True, index=True) # e.g., "read:reports", "write:users"
    description = Column(String)

# Join table for Role <-> Permission
role_permissions = Table(
    "role_permissions",
    Base.metadata,
    Column("role_id", ForeignKey("roles.id"), primary_key=True),
    Column("permission_id", ForeignKey("permissions.id"), primary_key=True),
)

class Role(Base):
    __tablename__ = "roles"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, index=True) # e.g., "Admin", "Analyst"
    company_id = Column(String, ForeignKey("companies.id"))
    
    company = relationship("Company", back_populates="roles")
    permissions = relationship("Permission", secondary=role_permissions)
    users = relationship("User", back_populates="role")

class UserWorkspaceRole(Base):
    __tablename__ = "user_workspace_roles"
    
    user_id = Column(String, ForeignKey("users.id"), primary_key=True)
    workspace_id = Column(String, ForeignKey("workspaces.id"), primary_key=True)
    role_id = Column(String, ForeignKey("roles.id"), primary_key=True)
    
    user = relationship("User", back_populates="workspace_roles")
    workspace = relationship("Workspace")
    role = relationship("Role")

class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    is_active = Column(Boolean, default=True)
    
    company_id = Column(String, ForeignKey("companies.id"))
    role_id = Column(String, ForeignKey("roles.id")) # Global company role
    
    company = relationship("Company", back_populates="users")
    role = relationship("Role", back_populates="users")
    workspace_roles = relationship("UserWorkspaceRole", back_populates="user")
