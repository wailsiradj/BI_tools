import httpx
from fastapi import Request, HTTPException, Response
from typing import Optional

async def proxy_request(
    request: Request, 
    target_url: str, 
    method: Optional[str] = None,
    headers: Optional[dict] = None
):
    client = httpx.AsyncClient(timeout=60.0)
    
    url = f"{target_url}{request.url.path}"
    print(f"Proxying to URL: {url} (Method: {method or request.method})")
    # If path starts with /api/v1/auth, we might need to strip or adjust based on how gateway routes
    # But usually gateway just forwards.
    # Let's assume gateway receives /api/v1/auth/... and forwards to http://auth-service:8000/api/v1/...
    
    # We might need to replace the gateway host with the service host in the URL
    # But request.url.path includes the full path.
    
    try:
        req_headers = dict(request.headers)
        req_headers.pop("host", None)
        if headers:
            req_headers.update(headers)
            
        content = await request.body()
        
        response = await client.request(
            method=method or request.method,
            url=url,
            headers=req_headers,
            content=content,
            params=request.query_params,
        )
        
        return Response(
            content=response.content,
            status_code=response.status_code,
            headers=dict(response.headers),
        )
    except httpx.RequestError as exc:
        raise HTTPException(status_code=503, detail=f"Service unavailable: {str(exc)}")
    finally:
        await client.aclose()
