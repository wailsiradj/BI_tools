from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List, Dict, Any

class FileMetadataBase(BaseModel):
    filename: str
    content_type: Optional[str] = None
    size: Optional[int] = 0
    workspace_id: str
    uploaded_by: Optional[str] = None
    is_folder: bool = False
    parent_id: Optional[str] = None

class FileMetadataCreate(FileMetadataBase):
    minio_path: str

class FileMetadata(FileMetadataBase):
    id: str
    minio_path: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class FileUpdate(BaseModel):
    filename: Optional[str] = None


class FolderCreate(BaseModel):
    folder_name: str
    workspace_id: str
    parent_id: Optional[str] = None

# Legacy schema kept for backward compatibility
class FilePreview(BaseModel):
    file_id: str
    filename: str
    total_rows: int
    columns: List[str]
    sample_data: List[Dict[str, Any]]

class FilePreviewUniversal(BaseModel):
    """Universal preview response supporting all file types."""
    file_id: str
    filename: str
    file_size: int = 0
    preview_type: str  # table, image, pdf, text, document, presentation, unsupported
    content: Optional[str] = None  # base64 for images, text content for text files
    metadata: Dict[str, Any] = {}  # format-specific metadata
    table_data: Optional[Dict[str, Any]] = None  # {columns: [], rows: [], total_rows: int}
    text_content: Optional[str] = None  # for text/code/json files
    pages: Optional[List[Dict[str, Any]]] = None  # for multi-page docs (pptx slides, pdf pages, docx)
