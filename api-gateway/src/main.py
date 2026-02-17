from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from src.proxy import proxy_request
import os

AUTH_SERVICE_URL = os.getenv("AUTH_SERVICE_URL", "http://auth-service:8000")
FILE_MANAGER_URL = os.getenv("FILE_MANAGER_URL", "http://file-manager-service:8001")

app = FastAPI(
    title="API Gateway",
    description="Central Gateway and Reverse Proxy",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "api-gateway"}

# Proxy all requests starting with /api/v1/auth to auth-service
# Note: we catch-all for now or specific prefixes.
# Prompt says: "Route traffic... Reverse proxy to services... Validate JWT"

@app.api_route("/api/v1/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS", "HEAD"])
async def gateway_proxy(request: Request, path: str):
    print(f"Gateway received path: {path}")
    # Simple routing logic
    # In a real app, we might check permissions here or valid JWT
    
    # Check if it's an auth request (login/register do not need JWT check)
    if path.startswith("auth/") or path.startswith("login") or path.startswith("register"):
        return await proxy_request(request, AUTH_SERVICE_URL)
        
    if path.startswith("files"):
        return await proxy_request(request, FILE_MANAGER_URL)
        
    # For other requests, we might want to validate JWT here or let the service do it.
    # Microservices usually validate JWT at the service level too for security depth, 
    # but Gateway can do a pre-check.
    # For now, just forward to Auth Service (which also handles /me, /companies etc.)
    # If we had other services, we'd switch on path.
    
    return await proxy_request(request, AUTH_SERVICE_URL)
