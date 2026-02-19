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

DATA_SERVICE_URL = os.getenv("DATA_SERVICE_URL", "http://bi_data_service:8000")

@app.api_route("/api/v1/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS", "HEAD"])
async def gateway_proxy(request: Request, path: str):
    print(f"Gateway received path: {path}")
    
    # 1. Auth/Login/Users/Company -> Auth Service
    if any(path.startswith(p) for p in ["auth/", "login", "register", "users", "company"]):
        return await proxy_request(request, AUTH_SERVICE_URL)
        
    # 2. Files -> File Manager Service
    if path.startswith("files"):
        return await proxy_request(request, FILE_MANAGER_URL)
        
    # 3. Data/Datasets/Pipelines -> Data Service
    if any(path.startswith(p) for p in ["datasets", "pipelines"]):
        print(f"Proxying {path} to Data Service at {DATA_SERVICE_URL}")
        return await proxy_request(request, DATA_SERVICE_URL)
    
    # Default to Auth Service for other legacy routes
    return await proxy_request(request, AUTH_SERVICE_URL)
