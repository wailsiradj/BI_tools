from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
import polars as pl
import io
import uuid
import base64
import json
import sqlite3
import tempfile
import chardet
import os

from src.db.session import get_db
from src.db import models
from src.db.models import FileMetadata
from src.schemas import file as file_schema
from src.services.minio_client import minio_client, MinioClient
from src.core.config import settings
from src.api import deps

router = APIRouter()

# ---------------------------------------------------------------------------
# Helper: detect preview type from filename
# ---------------------------------------------------------------------------
PREVIEW_TYPE_MAP = {
    # Tabular data
    'csv': 'table', 'tsv': 'table', 'parquet': 'table',
    'xlsx': 'table', 'xls': 'table',
    # Images
    'png': 'image', 'jpg': 'image', 'jpeg': 'image',
    'gif': 'image', 'webp': 'image', 'bmp': 'image', 'svg': 'image', 'ico': 'image',
    # PDF
    'pdf': 'pdf',
    # Presentations
    'pptx': 'presentation', 'ppt': 'presentation',
    # Documents
    'docx': 'document', 'doc': 'document',
    # Text / Code
    'txt': 'text', 'md': 'text', 'log': 'text', 'xml': 'text', 'html': 'text',
    'css': 'text', 'js': 'text', 'ts': 'text', 'py': 'text', 'java': 'text',
    'c': 'text', 'cpp': 'text', 'h': 'text', 'sql': 'text', 'sh': 'text',
    'yaml': 'text', 'yml': 'text', 'toml': 'text', 'ini': 'text', 'cfg': 'text',
    'jsx': 'text', 'tsx': 'text', 'vue': 'text', 'go': 'text', 'rs': 'text',
    'rb': 'text', 'php': 'text', 'swift': 'text', 'kt': 'text', 'r': 'text',
    # JSON
    'json': 'text',
    # Database
    'db': 'database', 'sqlite': 'database', 'sqlite3': 'database',
    # Access (metadata only)
    'mdb': 'unsupported', 'accdb': 'unsupported',
}

def get_extension(filename: str) -> str:
    return filename.rsplit('.', 1)[-1].lower() if '.' in filename else ''

def get_preview_type(filename: str, content_type: Optional[str] = None) -> str:
    ext = get_extension(filename)
    if ext in PREVIEW_TYPE_MAP:
        return PREVIEW_TYPE_MAP[ext]
    
    # MIME-type fallback
    if content_type:
        content_type = content_type.lower()
        if 'csv' in content_type or 'excel' in content_type or 'spreadsheet' in content_type:
            return 'table'
        if 'image/' in content_type:
            return 'image'
        if 'pdf' in content_type:
            return 'pdf'
        if 'text/' in content_type:
            # If it's plain text and NO extension, it's very likely a data asset (CSV/TSV)
            # Default to table for these to trigger the robust parser
            if not ext and 'plain' in content_type:
                return 'table'
            return 'text'
            
    return 'unsupported'

# ---------------------------------------------------------------------------
# Format-specific preview handlers
# ---------------------------------------------------------------------------

def preview_table(data: bytes, filename: str, content_type: Optional[str] = None) -> dict:
    """Preview tabular data files (CSV, XLSX, Parquet, TSV)."""
    buffer = io.BytesIO(data)
    ext = get_extension(filename)

    try:
        is_excel = ext in ('xlsx', 'xls') or (content_type and any(s in content_type.lower() for s in ('excel', 'spreadsheet', 'officedocument.spreadsheetml')))
        is_csv = ext in ('csv', 'txt') or (content_type and 'csv' in content_type.lower())
        is_tsv = ext == 'tsv' or (content_type and 'tab' in content_type.lower())
        is_parquet = ext == 'parquet' or (content_type and 'parquet' in content_type.lower())

        if is_excel:
            # Use pandas + openpyxl directly (no Polars conversion needed)
            import pandas as pd
            buffer.seek(0)
            xls = pd.ExcelFile(buffer, engine='openpyxl')
            sheet_names = xls.sheet_names
            pdf = pd.read_excel(xls, sheet_name=sheet_names[0], nrows=50)
            # Replace NaN with None for JSON serialization
            pdf = pdf.where(pdf.notna(), None)
            columns = list(pdf.columns.astype(str))
            rows = pdf.to_dict(orient='records')
            return {
                "table_data": {
                    "columns": columns,
                    "rows": rows,
                    "total_rows": len(rows),
                    "dtypes": {str(col): str(pdf[col].dtype) for col in pdf.columns}
                },
                "metadata": {
                    "num_columns": len(columns),
                    "num_rows": len(rows),
                    "column_names": columns,
                    "sheet_names": sheet_names,
                    "active_sheet": sheet_names[0],
                }
            }

        if is_parquet:
            df = pl.read_parquet(buffer, n_rows=50)
        else:
            # Detect encoding dynamically
            detected = chardet.detect(data[:10000])
            encoding = detected.get("encoding", "utf-8") or "utf-8"
            try:
                text_content = data.decode(encoding)
            except UnicodeDecodeError:
                text_content = data.decode(encoding, errors="replace")
                
            utf8_data = text_content.encode("utf-8")
            txt_buffer = io.BytesIO(utf8_data)
            
            # Default to text-based tabular (CSV/TSV) or force try if no extension
            separator = '\t' if is_tsv else ','
            if not is_tsv and text_content[:2000].count(';') > text_content[:2000].count(','):
                separator = ';'

            try:
                df = pl.read_csv(txt_buffer, separator=separator, n_rows=50, ignore_errors=True, truncate_ragged_lines=True)
                if df.width <= 1 and not is_tsv and separator == ',': # Possibly wrong delimiter
                     txt_buffer.seek(0)
                     df = pl.read_csv(txt_buffer, separator=';', n_rows=50, ignore_errors=True)
            except Exception:
                # Fallback to pandas for difficult files
                txt_buffer.seek(0)
                import pandas as pd
                try:
                    pdf = pd.read_csv(txt_buffer, sep=None, nrows=50, on_bad_lines='skip', engine='python')
                except:
                    txt_buffer.seek(0)
                    pdf = pd.read_csv(txt_buffer, sep=';', nrows=50, on_bad_lines='skip', engine='python')
                
                pdf = pdf.where(pdf.notna(), None)
                # Return pandas results directly to avoid pyarrow dependency for interop
                columns = [str(c) for c in pdf.columns]
                return {
                    "table_data": {
                        "columns": columns,
                        "rows": pdf.to_dict(orient='records'),
                        "total_rows": len(pdf),
                        "dtypes": {str(col): str(pdf[col].dtype) for col in pdf.columns}
                    },
                    "metadata": {
                        "num_columns": len(columns),
                        "num_rows": len(pdf),
                        "column_names": columns,
                        "engine": "pandas-fallback"
                    }
                }

        # Ensure we have column names as strings
        columns = [str(c) for c in df.columns]
        
        return {
            "table_data": {
                "columns": columns,
                "rows": df.to_dicts(),
                "total_rows": df.height,
                "dtypes": {str(col): str(df[col].dtype) for col in df.columns}
            },
            "metadata": {
                "num_columns": len(columns),
                "num_rows": df.height,
                "column_names": columns,
            }
        }
    except Exception as e:
        raise ValueError(f"Error parsing tabular file: {str(e)}")


def preview_image(data: bytes, filename: str) -> dict:
    """Preview image files — returns dimensions and base64 thumbnail."""
    ext = get_extension(filename)

    # SVG files are text-based
    if ext == 'svg':
        svg_content = data.decode('utf-8', errors='replace')
        b64 = base64.b64encode(data).decode('utf-8')
        return {
            "content": f"data:image/svg+xml;base64,{b64}",
            "metadata": {
                "format": "SVG",
                "size_bytes": len(data),
            }
        }

    try:
        from PIL import Image
        img = Image.open(io.BytesIO(data))
        width, height = img.size
        img_format = img.format or ext.upper()

        # Create thumbnail for large images
        max_dim = 1200
        if width > max_dim or height > max_dim:
            img.thumbnail((max_dim, max_dim), Image.LANCZOS)

        # Convert to base64
        thumb_buffer = io.BytesIO()
        save_format = 'PNG' if img_format in ('PNG', 'ICO', 'BMP') else 'JPEG'
        if img.mode in ('RGBA', 'LA', 'P'):
            img = img.convert('RGBA' if save_format == 'PNG' else 'RGB')
        img.save(thumb_buffer, format=save_format, quality=85)
        thumb_buffer.seek(0)
        b64 = base64.b64encode(thumb_buffer.read()).decode('utf-8')
        mime = 'image/png' if save_format == 'PNG' else 'image/jpeg'

        return {
            "content": f"data:{mime};base64,{b64}",
            "metadata": {
                "width": width,
                "height": height,
                "format": img_format,
                "mode": img.mode,
                "size_bytes": len(data),
            }
        }
    except Exception as e:
        raise ValueError(f"Error processing image: {str(e)}")


def preview_pdf(data: bytes, filename: str) -> dict:
    """Preview PDF — extract page count and text from first pages."""
    try:
        from PyPDF2 import PdfReader
        reader = PdfReader(io.BytesIO(data))
        num_pages = len(reader.pages)

        pages = []
        for i, page in enumerate(reader.pages[:10]):  # First 10 pages
            text = page.extract_text() or ""
            pages.append({
                "page_number": i + 1,
                "text": text[:2000],  # Cap at 2000 chars per page
                "has_more": len(text) > 2000
            })

        # Extract document metadata
        info = reader.metadata
        doc_meta = {}
        if info:
            if info.title: doc_meta["title"] = info.title
            if info.author: doc_meta["author"] = info.author
            if info.subject: doc_meta["subject"] = info.subject
            if info.creator: doc_meta["creator"] = info.creator

        return {
            "pages": pages,
            "metadata": {
                "num_pages": num_pages,
                "size_bytes": len(data),
                **doc_meta
            }
        }
    except Exception as e:
        raise ValueError(f"Error processing PDF: {str(e)}")


def preview_presentation(data: bytes, filename: str) -> dict:
    """Preview PPTX — extract slide titles and content."""
    try:
        from pptx import Presentation
        prs = Presentation(io.BytesIO(data))
        slides = []

        for i, slide in enumerate(prs.slides):
            slide_data = {
                "slide_number": i + 1,
                "title": "",
                "content": [],
                "notes": ""
            }

            for shape in slide.shapes:
                if shape.has_text_frame:
                    text = shape.text_frame.text.strip()
                    if shape.shape_type is not None and hasattr(shape, 'is_placeholder') and shape.is_placeholder:
                        if shape.placeholder_format.idx == 0:  # Title
                            slide_data["title"] = text
                        else:
                            if text:
                                slide_data["content"].append(text)
                    elif text:
                        slide_data["content"].append(text)

                if hasattr(shape, 'has_table') and shape.has_table:
                    table_data = []
                    for row in shape.table.rows:
                        row_data = [cell.text for cell in row.cells]
                        table_data.append(row_data)
                    if table_data:
                        slide_data["content"].append(f"[Table: {len(shape.table.rows)}x{len(shape.table.columns)}]")

            # Get notes
            if slide.has_notes_slide:
                notes_text = slide.notes_slide.notes_text_frame.text.strip()
                if notes_text:
                    slide_data["notes"] = notes_text[:500]

            slides.append(slide_data)

        slide_width = prs.slide_width.inches if prs.slide_width else None
        slide_height = prs.slide_height.inches if prs.slide_height else None

        return {
            "pages": slides,
            "metadata": {
                "num_slides": len(prs.slides),
                "slide_dimensions": f"{slide_width:.1f}x{slide_height:.1f} in" if slide_width else "Unknown",
                "size_bytes": len(data),
            }
        }
    except Exception as e:
        raise ValueError(f"Error processing presentation: {str(e)}")


def preview_document(data: bytes, filename: str) -> dict:
    """Preview DOCX — extract paragraphs and structure."""
    try:
        from docx import Document
        doc = Document(io.BytesIO(data))
        
        paragraphs = []
        for i, para in enumerate(doc.paragraphs[:100]):  # First 100 paragraphs
            if para.text.strip():
                paragraphs.append({
                    "text": para.text[:1000],
                    "style": para.style.name if para.style else "Normal",
                    "is_heading": para.style.name.startswith('Heading') if para.style else False,
                })

        # Count tables
        num_tables = len(doc.tables)
        
        # Extract tables data (first 3)
        tables_preview = []
        for table in doc.tables[:3]:
            rows = []
            for row in table.rows[:20]:
                rows.append([cell.text for cell in row.cells])
            tables_preview.append({
                "num_rows": len(table.rows),
                "num_cols": len(table.columns),
                "sample_rows": rows
            })

        # Get core properties
        doc_meta = {}
        try:
            if doc.core_properties.title: doc_meta["title"] = doc.core_properties.title
            if doc.core_properties.author: doc_meta["author"] = doc.core_properties.author
            if doc.core_properties.subject: doc_meta["subject"] = doc.core_properties.subject
        except Exception:
            pass

        return {
            "pages": [{"paragraphs": paragraphs, "tables": tables_preview}],
            "metadata": {
                "num_paragraphs": len(doc.paragraphs),
                "num_tables": num_tables,
                "size_bytes": len(data),
                **doc_meta
            }
        }
    except Exception as e:
        raise ValueError(f"Error processing document: {str(e)}")


def preview_text(data: bytes, filename: str) -> dict:
    """Preview text/code/JSON files."""
    ext = get_extension(filename)
    
    # Detect encoding dynamically
    detected = chardet.detect(data[:10000])
    encoding = detected.get("encoding", "utf-8") or "utf-8"
    
    try:
        text = data.decode(encoding)
    except UnicodeDecodeError:
        text = data.decode(encoding, errors='replace')

    lines = text.split('\n')
    total_lines = len(lines)
    
    # Cap preview at 500 lines
    preview_text_content = '\n'.join(lines[:500])
    
    metadata = {
        "total_lines": total_lines,
        "size_bytes": len(data),
        "encoding": encoding,
        "language": ext,
    }

    # Special handling for JSON — validate and pretty-print
    if ext == 'json':
        try:
            parsed = json.loads(text)
            preview_text_content = json.dumps(parsed, indent=2, ensure_ascii=False)[:10000]
            if isinstance(parsed, list):
                metadata["json_type"] = "array"
                metadata["json_length"] = len(parsed)
            elif isinstance(parsed, dict):
                metadata["json_type"] = "object"
                metadata["json_keys"] = list(parsed.keys())[:20]
        except json.JSONDecodeError:
            metadata["json_valid"] = False

    return {
        "text_content": preview_text_content,
        "metadata": metadata
    }


def preview_database(data: bytes, filename: str) -> dict:
    """Preview SQLite database files."""
    # Write to a temp file since sqlite3 needs a file path
    tmp_fd, tmp_path = tempfile.mkstemp(suffix='.db')
    try:
        with os.fdopen(tmp_fd, 'wb') as tmp_file:
            tmp_file.write(data)
        
        conn = sqlite3.connect(tmp_path)
        cursor = conn.cursor()
        
        # Get all tables
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
        tables = [row[0] for row in cursor.fetchall()]
        
        table_info = []
        for table_name in tables[:20]:  # Max 20 tables
            # Row count
            cursor.execute(f'SELECT COUNT(*) FROM "{table_name}"')
            row_count = cursor.fetchone()[0]
            
            # Column info
            cursor.execute(f'PRAGMA table_info("{table_name}")')
            columns = [{"name": col[1], "type": col[2]} for col in cursor.fetchall()]
            
            # Sample rows
            cursor.execute(f'SELECT * FROM "{table_name}" LIMIT 50')
            sample_rows = cursor.fetchall()
            col_names = [desc[0] for desc in cursor.description] if cursor.description else []
            
            sample_dicts = [dict(zip(col_names, row)) for row in sample_rows]
            
            table_info.append({
                "name": table_name,
                "row_count": row_count,
                "columns": columns,
                "sample_data": sample_dicts
            })
        
        conn.close()
        
        return {
            "pages": table_info,
            "metadata": {
                "num_tables": len(tables),
                "table_names": tables,
                "size_bytes": len(data),
            }
        }
    except Exception as e:
        raise ValueError(f"Error reading SQLite database: {str(e)}")
    finally:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass


# ---------------------------------------------------------------------------
# CRUD Endpoints
# ---------------------------------------------------------------------------

@router.post("/upload", response_model=file_schema.FileMetadata)
async def upload_file(
    file: UploadFile = File(...),
    workspace_id: str = Form(...),
    parent_id: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user),
    permission: bool = Depends(deps.PermissionChecker(["file:write"]))
):
    # 1. Read file content
    contents = await file.read()
    size = len(contents)
    filename = file.filename
    content_type = file.content_type
    
    # 2. Upload to MinIO
    file_uuid = str(uuid.uuid4())
    object_name = f"{workspace_id}/{file_uuid}-{filename}"
    
    try:
        minio_path = minio_client.upload_file(contents, object_name, content_type)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File upload failed: {str(e)}")
    
    # 3. Save Metadata
    db_file = FileMetadata(
        id=file_uuid,
        filename=filename,
        content_type=content_type,
        size=size,
        minio_path=object_name,
        workspace_id=workspace_id,
        company_id=current_user.company_id,
        parent_id=parent_id,
        uploaded_by=current_user.id,
        is_folder=False
    )
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    
    return db_file

@router.post("/upload-raw", response_model=file_schema.FileMetadata)
async def upload_raw_file(
    file: UploadFile = File(...),
    workspace_id: str = Form(...),
    virtual_path: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user),
    permission: bool = Depends(deps.PermissionChecker(["file:write"]))
):
    """
    Directly upload file content with a virtual path.
    Used by internal services (like data-service) to save results.
    """
    # 1. Read file content
    contents = await file.read()
    size = len(contents)
    filename = file.filename
    content_type = file.content_type or "text/csv"
    
    # 2. Handle virtual path (auto-create folders)
    parent_id = None
    if virtual_path:
        # If virtual_path includes the filename at the end, strip it
        path_parts = virtual_path.split("/")
        if path_parts[-1] == filename:
            folder_path = "/".join(path_parts[:-1])
        else:
            folder_path = virtual_path
            
        parent_id = _get_or_create_folders(
            db, 
            workspace_id, 
            current_user.company_id, 
            folder_path, 
            current_user.id
        )

    # 3. Upload to MinIO
    file_uuid = str(uuid.uuid4())
    object_name = f"{workspace_id}/{file_uuid}-{filename}"
    
    try:
        minio_client.upload_file(contents, object_name, content_type)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File upload failed: {str(e)}")
    
    # 4. Save Metadata
    db_file = FileMetadata(
        id=file_uuid,
        filename=filename,
        content_type=content_type,
        size=size,
        minio_path=object_name,
        workspace_id=workspace_id,
        company_id=current_user.company_id,
        parent_id=parent_id,
        is_folder=False,
        uploaded_by=current_user.id
    )
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    
    return db_file

@router.post("/folders", response_model=file_schema.FileMetadata)
def create_folder(
    folder: file_schema.FolderCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user),
    permission: bool = Depends(deps.PermissionChecker(["file:write"]))
):
    db_folder = FileMetadata(
        id=str(uuid.uuid4()),
        filename=folder.folder_name,
        workspace_id=folder.workspace_id,
        company_id=current_user.company_id,
        uploaded_by=current_user.id,
        parent_id=folder.parent_id,
        is_folder=True,
        content_type="directory",
        size=0
    )
    db.add(db_folder)
    db.commit()
    db.refresh(db_folder)
    return db_folder

@router.get("/", response_model=List[file_schema.FileMetadata])
def list_files(
    workspace_id: str,
    parent_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user),
    permission: bool = Depends(deps.PermissionChecker(["file:read"]))
):
    query = db.query(FileMetadata).filter(
        FileMetadata.workspace_id == workspace_id,
        FileMetadata.company_id == current_user.company_id
    )
    
    if parent_id:
        query = query.filter(FileMetadata.parent_id == parent_id)
    else:
        query = query.filter(FileMetadata.parent_id == None)
        
    files = query.all()
    
    # Calculate sizes for folders
    for f in files:
        if f.is_folder:
            f.size = calculate_folder_size(f.id, db)
            
    return files

def calculate_folder_size(folder_id: str, db: Session) -> int:
    """Recursively calculate the total size of a folder's content."""
    total_size = 0
    children = db.query(FileMetadata).filter(FileMetadata.parent_id == folder_id).all()
    for child in children:
        if child.is_folder:
            total_size += calculate_folder_size(child.id, db)
        else:
            total_size += child.size or 0
    return total_size

def _get_or_create_folders(db: Session, workspace_id: str, company_id: str, virtual_path: str, user_id: str) -> Optional[str]:
    """
    Given a path like 'pipelines/results/test', ensures all folders exist 
    and returns the ID of the last folder.
    """
    if not virtual_path:
        return None
        
    parts = [p for p in virtual_path.split("/") if p]
    if not parts:
        return None
        
    current_parent_id = None
    
    for part in parts:
        # Check if folder exists
        folder = db.query(FileMetadata).filter(
            FileMetadata.workspace_id == workspace_id,
            FileMetadata.company_id == company_id,
            FileMetadata.parent_id == current_parent_id,
            FileMetadata.filename == part,
            FileMetadata.is_folder == True
        ).first()
        
        if not folder:
            # Create folder
            folder = FileMetadata(
                id=str(uuid.uuid4()),
                filename=part,
                workspace_id=workspace_id,
                company_id=company_id,
                parent_id=current_parent_id,
                is_folder=True,
                content_type="directory",
                size=0,
                uploaded_by=user_id
            )
            db.add(folder)
            db.commit()
            db.refresh(folder)
        
        current_parent_id = folder.id
        
    return current_parent_id

@router.get("/{file_id}/download")
def download_file(
    file_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user),
    permission: bool = Depends(deps.PermissionChecker(["file:read"]))
):
    db_file = db.query(FileMetadata).filter(
        FileMetadata.id == file_id,
        FileMetadata.company_id == current_user.company_id
    ).first()
    if not db_file or db_file.is_folder:
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        response = minio_client.get_file(settings.MINIO_BUCKET_RAW, db_file.minio_path)
        from fastapi.responses import StreamingResponse
        return StreamingResponse(
            io.BytesIO(response.read()),
            media_type=db_file.content_type,
            headers={"Content-Disposition": f"inline; filename={db_file.filename}"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{file_id}")
def delete_file(
    file_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user),
    permission: bool = Depends(deps.PermissionChecker(["file:manage"]))
):
    db_file = db.query(FileMetadata).filter(
        FileMetadata.id == file_id,
        FileMetadata.company_id == current_user.company_id
    ).first()
    if not db_file:
        raise HTTPException(status_code=404, detail="File not found")

    _delete_item_recursive(db_file, db)
    db.commit()
    return {"status": "deleted", "id": file_id}

def _delete_item_recursive(item: FileMetadata, db: Session):
    """Internal helper to recursively delete files/folders and their MinIO objects."""
    if item.is_folder:
        children = db.query(FileMetadata).filter(FileMetadata.parent_id == item.id).all()
        for child in children:
            _delete_item_recursive(child, db)
    
    # Delete from MinIO if it's a file
    if not item.is_folder and item.minio_path:
        try:
            minio_client.client.remove_object(settings.MINIO_BUCKET_RAW, item.minio_path)
        except Exception:
            pass  # Continue even if MinIO delete fails
    
    # Delete from database
    db.delete(item)


@router.patch("/{file_id}", response_model=file_schema.FileMetadata)
def update_file(
    file_id: str,
    file_update: file_schema.FileUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user),
    permission: bool = Depends(deps.PermissionChecker(["file:write"]))
):
    db_file = db.query(FileMetadata).filter(
        FileMetadata.id == file_id,
        FileMetadata.company_id == current_user.company_id
    ).first()
    if not db_file:
        raise HTTPException(status_code=404, detail="File not found")

    if file_update.filename:
        # Check for duplicates in the same folder
        existing = db.query(FileMetadata).filter(
            FileMetadata.workspace_id == db_file.workspace_id,
            FileMetadata.parent_id == db_file.parent_id,
            FileMetadata.filename == file_update.filename,
            FileMetadata.id != file_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="A file with this name already exists in the destination folder")
        
        db_file.filename = file_update.filename
        
    db.commit()
    db.refresh(db_file)
    return db_file


@router.get("/{file_id}/preview", response_model=file_schema.FilePreviewUniversal)
def get_file_preview(
    file_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(deps.get_current_user),
    permission: bool = Depends(deps.PermissionChecker(["file:read"]))
):
    """Universal file preview endpoint supporting 15+ formats."""
    db_file = db.query(FileMetadata).filter(
        FileMetadata.id == file_id,
        FileMetadata.company_id == current_user.company_id
    ).first()
    if not db_file or db_file.is_folder:
        raise HTTPException(status_code=404, detail="File not found")

    preview_type = get_preview_type(db_file.filename, db_file.content_type)
    
    # Base response
    result = {
        "file_id": file_id,
        "filename": db_file.filename,
        "file_size": db_file.size or 0,
        "preview_type": preview_type,
        "metadata": {
            "content_type": db_file.content_type,
            "size_bytes": db_file.size or 0,
        }
    }

    # For unsupported formats, return metadata only
    if preview_type == 'unsupported':
        ext = get_extension(db_file.filename)
        result["metadata"]["message"] = f"Preview not available for .{ext} files. Please download to view."
        return result

    # Fetch file from MinIO
    try:
        response = minio_client.get_file(settings.MINIO_BUCKET_RAW, db_file.minio_path)
        data = response.read()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve file: {str(e)}")

    # Route to format-specific handler
    try:
        if preview_type == 'table':
            handler_result = preview_table(data, db_file.filename, db_file.content_type)
        elif preview_type == 'image':
            handler_result = preview_image(data, db_file.filename)
        elif preview_type == 'pdf':
            handler_result = preview_pdf(data, db_file.filename)
        elif preview_type == 'presentation':
            handler_result = preview_presentation(data, db_file.filename)
        elif preview_type == 'document':
            handler_result = preview_document(data, db_file.filename)
        elif preview_type == 'text':
            handler_result = preview_text(data, db_file.filename)
        elif preview_type == 'database':
            handler_result = preview_database(data, db_file.filename)
        else:
            handler_result = {}

        # Merge handler result into response
        result.update(handler_result)
        if "metadata" in handler_result:
            result["metadata"].update(handler_result["metadata"])

    except Exception as e:
        result["preview_type"] = "unsupported"
        result["metadata"]["error"] = str(e)
        result["metadata"]["message"] = "Preview generation failed. Please download the file to view."

    return result
