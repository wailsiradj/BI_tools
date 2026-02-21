from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from src.api import deps
from src.db import models
from src.schemas import data as schemas

from src.services.polars_engine import PolarsEngine
import requests
from src.core import config

router = APIRouter()

@router.get("/", response_model=List[schemas.Pipeline])
def read_pipelines(
    db: Session = Depends(deps.get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """List all pipelines."""
    return db.query(models.Pipeline).filter(
        models.Pipeline.company_id == current_user["company_id"],
        models.Pipeline.workspace_id == current_user["workspace_id"]
    ).all()

@router.post("/", response_model=schemas.Pipeline)
def create_pipeline(
    pipeline_in: schemas.PipelineCreate,
    db: Session = Depends(deps.get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """Create a new pipeline."""
    db_obj = models.Pipeline(
        **pipeline_in.model_dump(),
        company_id=current_user["company_id"],
        workspace_id=current_user["workspace_id"],
        created_by=current_user["user_id"]
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@router.post("/{pipeline_id}/execute")
def execute_pipeline(
    pipeline_id: str,
    db: Session = Depends(deps.get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """Execute a pipeline and return preview."""
    pipeline = db.query(models.Pipeline).filter(models.Pipeline.id == pipeline_id).first()
    if not pipeline:
        raise HTTPException(status_code=404, detail="Pipeline not found")
    
    dataset = db.query(models.Dataset).filter(models.Dataset.id == pipeline.dataset_id).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
    
    # 1. Fetch file content from file-manager-service
    # Note: In a real app, this would be more robust (streaming, caching)
    file_url = f"{config.FILE_MANAGER_URL}/files/{dataset.source_id}/download"
    headers = {"X-Company-ID": current_user["company_id"], "X-Workspace-ID": current_user["workspace_id"]}
    
    try:
        response = requests.get(file_url, headers=headers)
        response.raise_for_status()
        file_content = response.content
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch source file: {str(e)}")
    
    # 2. Load into Polars
    file_extension = "csv" if dataset.source_id.endswith(".csv") else "xlsx"
    df = PolarsEngine.load_data(file_content, file_extension)
    
    # 3. Apply transformations
    steps = pipeline.structure.get("steps", [])
    df = PolarsEngine.apply_transformations(df, steps)
    
    # 4. Return preview
    return PolarsEngine.get_preview(df)

@router.patch("/{pipeline_id}", response_model=schemas.Pipeline)
def update_pipeline(
    pipeline_id: str,
    pipeline_in: schemas.PipelineUpdate,
    db: Session = Depends(deps.get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """Update a pipeline."""
    db_obj = db.query(models.Pipeline).filter(
        models.Pipeline.id == pipeline_id,
        models.Pipeline.company_id == current_user["company_id"]
    ).first()
    if not db_obj:
        raise HTTPException(status_code=404, detail="Pipeline not found")
    
    update_data = pipeline_in.model_dump(exclude_unset=True)
    for field in update_data:
        setattr(db_obj, field, update_data[field])
    
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@router.delete("/{pipeline_id}")
def delete_pipeline(
    pipeline_id: str,
    db: Session = Depends(deps.get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """Delete a pipeline."""
    db_obj = db.query(models.Pipeline).filter(
        models.Pipeline.id == pipeline_id,
        models.Pipeline.company_id == current_user["company_id"]
    ).first()
    if not db_obj:
        raise HTTPException(status_code=404, detail="Pipeline not found")
    
    db.delete(db_obj)
    db.commit()
    return {"status": "success"}
