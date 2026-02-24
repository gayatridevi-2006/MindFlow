import requests
import json
import base64

# Small 1x1 Transparent PNG Base64
TEST_IMAGE_B64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="

BASE_URL = "http://localhost:5000/analyze"

print("--- Testing Image Upload Backend ---")

try:
    payload = {
        "code": "What is in this image?",
        "image": TEST_IMAGE_B64
    }
    
    print("Sending request with image...")
    response = requests.post(
        BASE_URL, 
        json=payload,
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code == 200:
        result = response.json().get("result", "")
        print(f"✅ Success! Response:\n{result[:150]}...")
    else:
        print(f"❌ Error {response.status_code}: {response.text}")

except Exception as e:
    print(f"❌ Exception: {str(e)}")
