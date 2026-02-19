from fastapi import APIRouter
from src.api.endpoints import auth, workspaces, invitations, users, company

api_router = APIRouter()
api_router.include_router(auth.router, tags=["login"])
api_router.include_router(workspaces.router, prefix="/workspaces", tags=["workspaces"])
api_router.include_router(invitations.router, prefix="/invitations", tags=["invitations"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(company.router, prefix="/company", tags=["company"])
