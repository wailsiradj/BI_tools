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

class AdminUserCreate(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    role_id: str
    is_active: Optional[bool] = True

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None

class UserUpdate(UserBase):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    password: Optional[str] = None
    role_id: Optional[str] = None
    is_active: Optional[bool] = None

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
