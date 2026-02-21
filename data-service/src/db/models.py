from sqlalchemy import Column, String, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from src.db.base import Base
import uuid

def generate_uuid():
    return str(uuid.uuid4())

class Dataset(Base):
    __tablename__ = "datasets"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, index=True)
    description = Column(String, nullable=True)
    
    # Source metadata
    source_type = Column(String) # "file", "sql"
    source_id = Column(String)   # file_id or connection_id
    
    company_id = Column(String, index=True)
    workspace_id = Column(String, index=True)
    created_by = Column(String)
    
    # Flexible metadata (row count, col count, size, etc.)
    resource_metadata = Column(JSON, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class Pipeline(Base):
    __tablename__ = "pipelines"
    
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, index=True)
    description = Column(String, nullable=True)
    status = Column(String, default="draft") # "draft", "running", "completed", "error"
    
    dataset_id = Column(String, ForeignKey("datasets.id"))
    
    # React Flow structure
    structure = Column(JSON) # { nodes: [], edges: [] }
    
    company_id = Column(String, index=True)
    workspace_id = Column(String, index=True)
    created_by = Column(String)
    
    # Flexible metadata (last run, total steps, etc.)
    resource_metadata = Column(JSON, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
