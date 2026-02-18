from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, BigInteger, Table
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.orm import DeclarativeBase
import uuid

class Base(DeclarativeBase):
    pass

def generate_uuid():
    return str(uuid.uuid4())

class FileMetadata(Base):
    __tablename__ = "files"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    filename = Column(String, index=True)
    content_type = Column(String)
    size = Column(BigInteger)
    minio_path = Column(String, nullable=True) # bucket/path (null for folders)
    
    is_folder = Column(Boolean, default=False)
    parent_id = Column(String, ForeignKey("files.id"), nullable=True)
    
    company_id = Column(String, index=True)
    workspace_id = Column(String, index=True)
    uploaded_by = Column(String) # User ID
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Hierarchy relationship
    children = relationship("FileMetadata", backref="parent", remote_side=[id])
    
    # We don't have direct FKs to auth-service tables since they are in a different service/DB (microservices).
    # But here we are sharing the Postgres instance for simplicity in Phase 1/2? 
    # Master prompt says "PostgreSQL as global metadata database" -> So it is shared.
    # But usually services have their own DBs or Schemas. 
    # For now, we assume they share the same DB "bi_platform".
    # So we COULD have FKs if we defined the other models here, but better to keep loose coupling 
    # or just store IDs. Storing IDs is safer for microservices separation later.

# ---------------------------------------------------------------------------
# Auth/RBAC Models (Sync with auth-service)
# ---------------------------------------------------------------------------

class Permission(Base):
    __tablename__ = "permissions"
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, unique=True, index=True)
    description = Column(String)

role_permissions = Table(
    "role_permissions",
    Base.metadata,
    Column("role_id", ForeignKey("roles.id"), primary_key=True),
    Column("permission_id", ForeignKey("permissions.id"), primary_key=True),
)

class Role(Base):
    __tablename__ = "roles"
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, index=True)
    company_id = Column(String, index=True)
    permissions = relationship("Permission", secondary=role_permissions)

class User(Base):
    __tablename__ = "users"
    __table_args__ = {'extend_existing': True}
    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True)
    full_name = Column(String)
    role_id = Column(String, ForeignKey("roles.id"))
    company_id = Column(String, index=True)
    
    role = relationship("Role")

class UserWorkspaceRole(Base):
    __tablename__ = "user_workspace_roles"
    user_id = Column(String, ForeignKey("users.id"), primary_key=True)
    workspace_id = Column(String, primary_key=True)
    role_id = Column(String, ForeignKey("roles.id"), primary_key=True)
    
    role = relationship("Role")
