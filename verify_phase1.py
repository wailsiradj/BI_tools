import time
import requests
import sys

BASE_URL = "http://localhost:8000/api/v1"

def wait_for_service(url, name, retries=60, delay=2):
    print(f"Waiting for {name} at {url}...")
    for _ in range(retries):
        try:
            response = requests.get(url)
            if response.status_code == 200:
                print(f"{name} is up!")
                return True
        except requests.exceptions.ConnectionError:
            pass
        time.sleep(delay)
    print(f"{name} failed to start.")
    return False

def verify_auth_flow():
    # 1. Register
    register_url = f"{BASE_URL}/register"
    user_data = {
        "email": "admin@example.com",
        "password": "securepassword123",
        "full_name": "Admin User",
        "company_name": "Test Company",
        "is_active": True
    }
    
    # We need to handle potential re-runs (user already exists)
    print("Registering user...")
    response = requests.post(register_url, json=user_data)
    if response.status_code == 400 and "already exists" in response.text:
        print("User already exists, proceeding to login.")
    elif response.status_code == 200:
        print("Registration successful!")
        print(response.json())
    else:
        print(f"Registration failed: {response.status_code} - {response.text}")
        return False

    # 2. Login
    login_url = f"{BASE_URL}/login/access-token"
    login_data = {
        "username": "admin@example.com",
        "password": "securepassword123"
    }
    print("Logging in...")
    response = requests.post(login_url, data=login_data)
    if response.status_code != 200:
        print(f"Login failed: {response.status_code} - {response.text}")
        return False
    
    token_data = response.json()
    access_token = token_data["access_token"]
    print("Login successful! Token received.")

    # 3. Get Me
    me_url = f"{BASE_URL}/me"
    headers = {"Authorization": f"Bearer {access_token}"}
    print("Fetching user profile...")
    response = requests.get(me_url, headers=headers)
    if response.status_code != 200:
        print(f"Get Me failed: {response.status_code} - {response.text}")
        return False
    
    print("User profile fetched successfully!")
    print(response.json())
    return True

if __name__ == "__main__":
    # Wait for Gateway
    if not wait_for_service("http://localhost:8000/health", "API Gateway"):
        sys.exit(1)
        
    # Wait for Auth Service (via Gateway or direct if port exposed, but gateway proxies /health too?)
    # Gateway /health is local. Auth service is internal.
    # We can try to hit an auth endpoint or just assume if gateway is up, it might be ready.
    # But gateway depends on auth-service.
    
    if verify_auth_flow():
        print("Phase 1 Verification SUCCESS!")
        sys.exit(0)
    else:
        print("Phase 1 Verification FAILED.")
        sys.exit(1)
