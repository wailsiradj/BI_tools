from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class WorkspaceBase(BaseModel):
    name: str
    company_id: str

class WorkspaceCreate(WorkspaceBase):
    pass

class Workspace(WorkspaceBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True
