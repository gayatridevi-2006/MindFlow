
import requests
import json
import time

API_URL = "http://localhost:5000/analyze"

def test_flowchart(code, name):
    print(f"\n--- Testing: {name} ---")
    payload = {"code": code}
    try:
        response = requests.post(API_URL, json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json().get('result', '')
            # Extract flowchart
            if "---FLOWCHART---" in data:
                parts = data.split("---FLOWCHART---")
                if len(parts) > 1:
                    flow_part = parts[1].split("---PSEUDOCODE---")[0].strip()
                    print("FLOWCHART OUTPUT:")
                    print(flow_part)
                    
                    # Basic Validation
                    if "([Start])" in flow_part or "([start])" in flow_part.lower(): # Check loosely for start
                        print("✅ Contains Start Node")
                    else:
                        print("❌ MISSING Start Node")

                    if "([End])" in flow_part or "([end])" in flow_part.lower(): 
                         print("✅ Contains End Node")
                    else:
                        print("❌ MISSING End Node")
                        
                    if "[" in flow_part or "{" in flow_part: # Check for shapes
                         print("✅ Contains Shapes")
                    
                else:
                    print("❌ Flowchart section empty")
            else:
                print("❌ No Flowchart section found")
        else:
            print(f"❌ API Error: {response.status_code}")
            print(response.text)
    except Exception as e:
        print(f"❌ Request Failed: {e}")

if __name__ == "__main__":
    # Wait for server to potentially start
    time.sleep(2)
    
    # Test 1: Simple Print
    test_flowchart('print("Hello")', "Simple Print")
    
    # Test 2: If/Else
    test_flowchart('x = 10\nif x > 5:\n    print("Big")\nelse:\n    print("Small")', "If/Else Logic")
