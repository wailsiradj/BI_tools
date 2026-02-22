from typing import Any, List, Dict
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from src.api import deps
from src.db import models
from src.schemas import data as schemas
from src.services.polars_engine import PolarsEngine
import httpx
from src.core import config

router = APIRouter()


# ---------------------------------------------------------------------------
# Pydantic schemas (request bodies)
# ---------------------------------------------------------------------------

class StepParam(BaseModel):
    type: str
    params: Dict[str, Any] = {}

class PreviewStepRequest(BaseModel):
    dataset_id: str
    steps: List[StepParam] = []

class RunPipelineRequest(BaseModel):
    save_results: bool = True


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

async def _fetch_dataset_df(dataset: models.Dataset, current_user: dict):
    """Download the source file and load it into a Polars DataFrame."""
    file_url = f"{config.FILE_MANAGER_URL}/files/{dataset.source_id}/download"
    headers = {
        "X-Company-ID": current_user["company_id"],
        "X-Workspace-ID": current_user.get("workspace_id", ""),
    }
    if current_user.get("token"):
        headers["Authorization"] = current_user["token"]

    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.get(file_url, headers=headers)
        resp.raise_for_status()
        filename = dataset.source_id if "." in dataset.source_id else f"{dataset.source_id}.csv"
        return PolarsEngine.load_data(resp.content, filename)


async def _upload_result_file(csv_bytes: bytes, path: str, current_user: dict):
    """Upload a CSV result file to the file manager."""
    upload_url = f"{config.FILE_MANAGER_URL}/files/upload-raw"
    headers = {
        "X-Company-ID": current_user["company_id"],
        "X-Workspace-ID": current_user.get("workspace_id", ""),
    }
    if current_user.get("token"):
        headers["Authorization"] = current_user["token"]

    async with httpx.AsyncClient(timeout=120.0) as client:
        files = {"file": (path.split("/")[-1], csv_bytes, "text/csv")}
        data = {"workspace_id": current_user.get("workspace_id", ""), "virtual_path": path}
        resp = await client.post(upload_url, headers=headers, files=files, data=data)
        return resp.status_code, resp.text


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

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


@router.get("/operations")
def get_operations() -> Any:
    """Return the full catalogue of available pipeline operations."""
    return PolarsEngine.OPERATIONS


@router.post("/{pipeline_id}/preview-step")
async def preview_step(
    pipeline_id: str,
    body: PreviewStepRequest,
    db: Session = Depends(deps.get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """Preview the result of applying a list of steps to a dataset."""
    dataset = db.query(models.Dataset).filter(
        models.Dataset.id == body.dataset_id,
        models.Dataset.company_id == current_user["company_id"],
    ).first()
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")

    try:
        df = await _fetch_dataset_df(dataset, current_user)
        # Limit to 50 rows for fast preview computation
        if df.height > 50:
            df = df.head(50)
    except Exception as e:
        import traceback
        print("ERROR IN PREVIEW_STEP fetch_dataset_df:")
        traceback.print_exc()
        raise HTTPException(status_code=502, detail=f"Could not fetch source file: {e}")

    # Apply each step in order
    for step in body.steps:
        step_dict = {"type": step.type, "params": step.params}
        if step.type == "join":
            # Resolve the right dataset
            right_dataset_id = step.params.get("right_dataset_id")
            right_dataset = db.query(models.Dataset).filter(
                models.Dataset.id == right_dataset_id,
                models.Dataset.company_id == current_user["company_id"],
            ).first()
            if not right_dataset:
                raise HTTPException(status_code=404, detail=f"Join dataset {right_dataset_id} not found")
            try:
                right_df = await _fetch_dataset_df(right_dataset, current_user)
                if right_df.height > 50:
                    right_df = right_df.head(50)
            except Exception as e:
                raise HTTPException(status_code=502, detail=f"Could not fetch join dataset: {e}")
            left_on = step.params.get("left_on")
            right_on = step.params.get("right_on")
            how = step.params.get("how", "inner")
            df = df.join(right_df, left_on=left_on, right_on=right_on, how=how)
        else:
            try:
                df = PolarsEngine.apply_step(df, step_dict)
            except Exception as e:
                raise HTTPException(status_code=422, detail=f"Step '{step.type}' failed: {e}")

    return PolarsEngine.get_preview(df)


@router.post("/{pipeline_id}/run")
async def run_pipeline(
    pipeline_id: str,
    db: Session = Depends(deps.get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """
    Execute the full pipeline:
    1. Load each source dataset.
    2. Apply transform steps node by node.
    3. Save result nodes as CSV files to the file manager.
    4. Update pipeline status.
    """
    pipeline = db.query(models.Pipeline).filter(
        models.Pipeline.id == pipeline_id,
        models.Pipeline.company_id == current_user["company_id"],
    ).first()
    if not pipeline:
        raise HTTPException(status_code=404, detail="Pipeline not found")

    structure = pipeline.structure or {}
    nodes = structure.get("nodes", [])
    steps_by_node = {s["node_id"]: s for s in structure.get("steps", []) if "node_id" in s}
    result_node_ids = structure.get("result_nodes", [])
    edges = structure.get("edges", [])

    # Build adjacency: source → target per node id
    node_by_id = {n["id"]: n for n in nodes}

    # Topological processing: maintain a dict of computed DataFrames per node
    computed: Dict[str, Any] = {}

    async def get_df_for_node(node_id: str):
        if node_id in computed:
            return computed[node_id]

        node = node_by_id.get(node_id)
        if not node:
            raise HTTPException(status_code=422, detail=f"Node {node_id} not found in structure")

        node_data = node.get("data", {})

        # Source node — load from dataset
        if node_data.get("node_type") == "source" or node.get("type") == "input":
            dataset_id = node_data.get("dataset_id") or pipeline.dataset_id
            dataset = db.query(models.Dataset).filter(
                models.Dataset.id == dataset_id,
                models.Dataset.company_id == current_user["company_id"],
            ).first()
            if not dataset:
                raise HTTPException(status_code=404, detail=f"Dataset {dataset_id} not found")
            df = await _fetch_dataset_df(dataset, current_user)
            computed[node_id] = df
            return df

        # Transform/result node — find parent via edges
        parent_ids = [e["source"] for e in edges if e["target"] == node_id]
        if not parent_ids:
            raise HTTPException(status_code=422, detail=f"No parent for node {node_id}")

        parent_df = await get_df_for_node(parent_ids[0])

        # Apply this node's steps
        node_steps = steps_by_node.get(node_id, {}).get("steps", [])
        df = parent_df.clone()
        for step in node_steps:
            if step.get("type") == "join":
                right_dataset_id = step.get("params", {}).get("right_dataset_id")
                right_dataset = db.query(models.Dataset).filter(
                    models.Dataset.id == right_dataset_id,
                    models.Dataset.company_id == current_user["company_id"],
                ).first()
                if right_dataset:
                    right_df = await _fetch_dataset_df(right_dataset, current_user)
                    left_on = step["params"].get("left_on")
                    right_on = step["params"].get("right_on")
                    how = step["params"].get("how", "inner")
                    df = df.join(right_df, left_on=left_on, right_on=right_on, how=how)
            else:
                df = PolarsEngine.apply_step(df, step)

        computed[node_id] = df
        return df

    # Execute result nodes
    saved_files = []
    errors = []
    pipeline_name = pipeline.name.replace(" ", "_").lower()

    for result_node_id in result_node_ids:
        try:
            node = node_by_id.get(result_node_id, {})
            node_label = node.get("data", {}).get("label", result_node_id)
            safe_label = node_label.replace(" ", "_").lower()
            df = await get_df_for_node(result_node_id)
            csv_bytes = PolarsEngine.df_to_csv_bytes(df)
            file_path = f"pipelines/{pipeline_name}/results/{safe_label}.csv"
            status_code, resp_text = await _upload_result_file(csv_bytes, file_path, current_user)
            saved_files.append({
                "node_id": result_node_id,
                "label": node_label,
                "path": file_path,
                "rows": df.height,
                "cols": df.width,
                "upload_status": status_code,
            })
        except Exception as e:
            errors.append({"node_id": result_node_id, "error": str(e)})

    # Update pipeline status
    new_status = "completed" if not errors else "error"
    pipeline.status = new_status
    db.commit()

    return {
        "status": new_status,
        "saved_files": saved_files,
        "errors": errors,
        "pipeline_id": pipeline_id,
    }


@router.patch("/{pipeline_id}", response_model=schemas.Pipeline)
def update_pipeline(
    pipeline_id: str,
    pipeline_in: schemas.PipelineUpdate,
    db: Session = Depends(deps.get_db),
    current_user: Any = Depends(deps.get_current_user),
) -> Any:
    """Update a pipeline (structure, status, template settings)."""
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
