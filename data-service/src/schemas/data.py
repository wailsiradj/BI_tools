from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

class DatasetBase(BaseModel):
    name: str
    description: Optional[str] = None
    source_type: str
    source_id: str
    # Flexible metadata (row count, col count, size, etc.)
    resource_metadata: Optional[Dict[str, Any]] = None

class DatasetCreate(DatasetBase):
    pass

class DatasetUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    resource_metadata: Optional[Dict[str, Any]] = None

class Dataset(DatasetBase):
    id: str
    company_id: str
    workspace_id: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class PipelineBase(BaseModel):
    name: str
    description: Optional[str] = None
    dataset_id: str
    status: Optional[str] = "draft"
    structure: Dict[str, Any]
    resource_metadata: Optional[Dict[str, Any]] = None

class PipelineCreate(PipelineBase):
    pass

class PipelineUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    structure: Optional[Dict[str, Any]] = None
    resource_metadata: Optional[Dict[str, Any]] = None

class Pipeline(PipelineBase):
    id: str
    company_id: str
    workspace_id: str
    created_at: datetime
    
    class Config:
        from_attributes = True
