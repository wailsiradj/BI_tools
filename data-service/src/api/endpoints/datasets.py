from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import httpx
from src.api import deps
from src.db import models
from src.schemas import data as schemas
from src.core import config

router = APIRouter()

@router.get("/", response_model=List[schemas.Dataset])
def read_datasets(
    db: Session = Depends(deps.get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """List all datasets."""
    return db.query(models.Dataset).filter(
        models.Dataset.company_id == current_user["company_id"],
        models.Dataset.workspace_id == current_user["workspace_id"]
    ).all()

@router.get("/{dataset_id}", response_model=schemas.Dataset)
def get_dataset(
    dataset_id: str,
    db: Session = Depends(deps.get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """Get a single dataset by ID."""
    ds = db.query(models.Dataset).filter(
        models.Dataset.id == dataset_id,
        models.Dataset.company_id == current_user["company_id"]
    ).first()
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return ds

@router.get("/{dataset_id}/preview")
async def preview_dataset(
    dataset_id: str,
    db: Session = Depends(deps.get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """Preview the data in a dataset by proxying to the file-manager-service."""
    ds = db.query(models.Dataset).filter(
        models.Dataset.id == dataset_id,
        models.Dataset.company_id == current_user["company_id"]
    ).first()
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")

    # Proxy to file-manager-service preview endpoint
    file_preview_url = f"{config.FILE_MANAGER_URL}/files/{ds.source_id}/preview"
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            headers = {
                "X-Company-ID": current_user["company_id"],
                "X-Workspace-ID": current_user.get("workspace_id", ""),
            }
            if current_user.get("token"):
                headers["Authorization"] = current_user["token"]

            resp = await client.get(
                file_preview_url,
                headers=headers
            )
            if resp.status_code != 200:
                raise HTTPException(status_code=resp.status_code, detail="Failed to fetch preview from file service")
            return resp.json()
    except httpx.RequestError as e:
        raise HTTPException(status_code=502, detail=f"File service unreachable: {str(e)}")

@router.post("/import-file", response_model=schemas.Dataset)
async def import_dataset(
    dataset_in: schemas.DatasetCreate,
    db: Session = Depends(deps.get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """Import a file as a dataset."""
    resource_metadata = dataset_in.resource_metadata or {}
    
    # If it's a file, try to enrich metadata from the file-manager-service
    if dataset_in.source_type == "file":
        try:
            file_preview_url = f"{config.FILE_MANAGER_URL}/files/{dataset_in.source_id}/preview"
            async with httpx.AsyncClient(timeout=10.0) as client:
                headers = {
                    "X-Company-ID": current_user["company_id"],
                    "X-Workspace-ID": current_user.get("workspace_id", ""),
                }
                if current_user.get("token"):
                    headers["Authorization"] = current_user["token"]
                
                resp = await client.get(file_preview_url, headers=headers)
                if resp.status_code == 200:
                    preview_data = resp.json()
                    file_meta = preview_data.get("metadata", {})
                    # Add useful info to dataset metadata
                    resource_metadata.update({
                        "size_bytes": file_meta.get("size_bytes"),
                        "num_rows": file_meta.get("num_rows"),
                        "num_cols": file_meta.get("num_columns") or file_meta.get("num_cols"),
                        "column_names": file_meta.get("column_names"),
                        "dtypes": preview_data.get("table_data", {}).get("dtypes"),
                        "extension": dataset_in.source_id.split(".")[-1] if "." in dataset_in.source_id else None
                    })
        except Exception as e:
            print(f"Failed to enrich metadata for dataset: {e}")

    db_obj = models.Dataset(
        **dataset_in.model_dump(exclude={"resource_metadata"}),
        resource_metadata=resource_metadata,
        company_id=current_user["company_id"],
        workspace_id=current_user["workspace_id"],
        created_by=current_user["user_id"]
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@router.patch("/{dataset_id}", response_model=schemas.Dataset)
def update_dataset(
    dataset_id: str,
    dataset_update: schemas.DatasetUpdate,
    db: Session = Depends(deps.get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """Update dataset metadata (name, description)."""
    ds = db.query(models.Dataset).filter(
        models.Dataset.id == dataset_id,
        models.Dataset.company_id == current_user["company_id"]
    ).first()
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")

    update_data = dataset_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(ds, field, value)

    db.commit()
    db.refresh(ds)
    return ds

@router.delete("/{dataset_id}")
def delete_dataset(
    dataset_id: str,
    db: Session = Depends(deps.get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """Delete a dataset."""
    ds = db.query(models.Dataset).filter(
        models.Dataset.id == dataset_id,
        models.Dataset.company_id == current_user["company_id"]
    ).first()
    if not ds:
        raise HTTPException(status_code=404, detail="Dataset not found")

    db.delete(ds)
    db.commit()
    return {"status": "deleted", "id": dataset_id}
