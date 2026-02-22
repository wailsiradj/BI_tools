import httpx
import asyncio
import json

async def main():
    headers = {
        'x-company-id': 'b1dd94c1-4bcf-4cc1-9f20-1e5b22558661', # Need valid company ID or it returns 404
        'x-workspace-id': 'a1dd94c1-4bcf-4cc1-9f20-1e5b22558661'
    }
    
    # Just try the specific pipeline ID the user requested if known: 
    pid = "f85cc7a6-97ef-4c06-b946-9ff420a45711"
    did = "a933f48a-67ce-4a7b-9fbf-fa042991db11"
    url = f'http://localhost:8000/api/v1/pipelines/{pid}/preview-step'
    payload = {'dataset_id': did, 'steps': []}
    
    async with httpx.AsyncClient() as client:
        r2 = await client.post(url, json=payload, headers=headers)
        print("Status:", r2.status_code)
        print("Response:", r2.text[:500])

asyncio.run(main())
