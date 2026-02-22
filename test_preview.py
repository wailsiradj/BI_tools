import httpx
import asyncio
import json

async def main():
    # First get a valid pipeline to extract dataset id
    # Wait, we need auth tokens, but data_service might not require real auth locally if tokens are mocked. 
    # Let's hit the pipelines list
    headers = {
        'x-company-id': 'test-company',
        'x-workspace-id': 'test-workspace'
    }
    async with httpx.AsyncClient() as client:
        r = await client.get('http://localhost:8000/api/v1/pipelines/', headers=headers)
        pipelines = r.json()
        if not pipelines:
            print("No pipelines")
            return
            
        p = pipelines[0]
        pid = p.get('id')
        did = p.get('dataset_id')
        if not did and p.get('structure') and p['structure'].get('nodes'):
            # Grab from first node
            node = next((n for n in p['structure']['nodes'] if n.get('data', {}).get('node_type') == 'source'), None)
            did = node.get('data', {}).get('dataset_id') if node else None

        if not did:
            print(f"Could not find dataset id for pipeline {pid}")
            return
            
        print(f"Testing pipeline {pid} with dataset {did}")
        url = f'http://localhost:8000/api/v1/pipelines/{pid}/preview-step'
        payload = {'dataset_id': did, 'steps': []}
        r2 = await client.post(url, json=payload, headers=headers)
        print("Status:", r2.status_code)
        print("Response:", r2.text)

asyncio.run(main())
