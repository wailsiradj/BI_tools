from typing import Optional, List
from pydantic import BaseModel, EmailStr

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    is_active: Optional[bool] = True

class UserCreate(UserBase):
    password: str
    company_name: str
    workspace_name: str
    logo_url: Optional[str] = None
    industry: Optional[str] = None
    website: Optional[str] = None
    invitations: Optional[List[str]] = None

class UserUpdate(UserBase):
    password: Optional[str] = None

class CompanyInfo(BaseModel):
    id: str
    name: str
    logo_url: Optional[str] = None
    industry: Optional[str] = None
    website: Optional[str] = None

    class Config:
        from_attributes = True

class UserInDBBase(UserBase):
    id: str
    company_id: Optional[str] = None
    role_id: Optional[str] = None

    class Config:
        from_attributes = True

class User(UserInDBBase):
    company: Optional[CompanyInfo] = None
