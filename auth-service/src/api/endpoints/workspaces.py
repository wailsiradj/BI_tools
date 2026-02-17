from typing import List, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from src.db import models
from src.schemas import workspace as workspace_schema
from src.api import deps

router = APIRouter()

@router.get("/", response_model=List[workspace_schema.Workspace])
def list_workspaces(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    List all workspaces for the current user's company.
    """
    return db.query(models.Workspace).filter(models.Workspace.company_id == current_user.company_id).all()

@router.post("/", response_model=workspace_schema.Workspace)
def create_workspace(
    *,
    db: Session = Depends(deps.get_db),
    workspace_in: workspace_schema.WorkspaceCreate,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Create a new workspace in the current user's company.
    """
    if workspace_in.company_id != current_user.company_id:
        raise HTTPException(status_code=403, detail="Not authorized to create workspace for another company")
    
    workspace = models.Workspace(
        name=workspace_in.name,
        company_id=workspace_in.company_id
    )
    db.add(workspace)
    db.commit()
    db.refresh(workspace)
    return workspace
