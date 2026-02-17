import requests
import sys
import time

BASE_URL = "http://localhost:8000/api/v1"

def login():
    login_url = f"{BASE_URL}/login/access-token"
    # Use the admin account created in Phase 1
    login_data = {
        "username": "admin@example.com",
        "password": "securepassword123"
    }
    try:
        response = requests.post(login_url, data=login_data)
        if response.status_code == 200:
            return response.json()["access_token"]
        print(f"Login failed: {response.text}")
    except Exception as e:
        print(f"Login connection failed: {e}")
    return None

def verify_file_manager(token):
    print("Verifying File Manager..." )
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Upload File
    upload_url = f"{BASE_URL}/files/upload"
    files = {
        "file": ("test_data.csv", "id,name,value\n1,Test,100\n2,Data,200", "text/csv")
    }
    # We need a workspace_id. For now we use "default" or "1" as per our logic/implementation.
    data = {"workspace_id": "default_workspace"}
    
    print("Uploading file...")
    response = requests.post(upload_url, headers=headers, files=files, data=data)
    if response.status_code != 200:
        print(f"Upload failed: {response.status_code} - {response.text}")
        return False
    
    file_metadata = response.json()
    file_id = file_metadata["id"]
    print(f"File uploaded! ID: {file_id}")
    
    # 2. List Files
    list_url = f"{BASE_URL}/files/?workspace_id=default_workspace"
    print("Listing files...")
    response = requests.get(list_url, headers=headers)
    if response.status_code != 200:
        print(f"List failed: {response.status_code} - {response.text}")
        return False
        
    files_list = response.json()
    if not any(f["id"] == file_id for f in files_list):
        print("Uploaded file not found in list.")
        return False
    print(f"List successful! Found {len(files_list)} files.")

    # 3. Preview File
    preview_url = f"{BASE_URL}/files/{file_id}/preview"
    print("Requesting preview...")
    response = requests.get(preview_url, headers=headers)
    if response.status_code != 200:
        print(f"Preview failed: {response.status_code} - {response.text}")
        return False
        
    preview_data = response.json()
    if "sample_data" not in preview_data or len(preview_data["sample_data"]) == 0:
        print("Preview data empty or invalid.")
        return False
        
    print("Preview successful!")
    return True

if __name__ == "__main__":
    # Wait a bit for services
    time.sleep(5) 
    
    token = login()
    if not token:
        print("Skipping Phase 2 verification due to Login failure.")
        sys.exit(1)
        
    if verify_file_manager(token):
        print("Phase 2 Backend Verification SUCCESS!")
        sys.exit(0)
    else:
        print("Phase 2 Backend Verification FAILED.")
        sys.exit(1)
