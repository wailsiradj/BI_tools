from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from src.db import models
from src.api import deps
from pydantic import BaseModel, EmailStr

router = APIRouter()

class InvitationCreate(BaseModel):
    emails: List[EmailStr]
    workspace_id: str | None = None

@router.post("/")
def create_invitations(
    *,
    db: Session = Depends(deps.get_db),
    invitation_in: InvitationCreate,
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    Create new invitations for team members.
    """
    admin_role = db.query(models.Role).filter(
        models.Role.company_id == current_user.company_id,
        models.Role.name == "Admin"
    ).first()
    
    invitations = []
    for email in invitation_in.emails:
        invitation = models.Invitation(
            email=email,
            company_id=current_user.company_id,
            workspace_id=invitation_in.workspace_id,
            invited_by=current_user.id,
            role_id=admin_role.id if admin_role else None # Default to some role
        )
        db.add(invitation)
        invitations.append(invitation)
    
    db.commit()
    return {"status": "success", "count": len(invitations)}
