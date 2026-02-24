
import requests
import json
import time

API_URL = "http://localhost:5000/generate-graph"

def test_graph(text, name):
    print(f"\n--- Testing: {name} ---")
    payload = {"text": text}
    try:
        response = requests.post(API_URL, json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json().get('graph', '')
            print("GRAPH OUTPUT:")
            print(data)
            
            # Basic Validation
            if "graph TD" in data or "graph LR" in data:
                print("✅ Valid Graph Header")
            else:
                print("❌ Invalid Graph Header")
                
            if "style" in data:
                print("✅ Contains Styles")
            else:
                print("⚠️ No Styles Found")
                
        else:
            print(f"❌ API Error: {response.status_code}")
            print(response.text)
    except Exception as e:
        print(f"❌ Request Failed: {e}")

if __name__ == "__main__":
    time.sleep(2)
    test_graph("The Solar System consists of the Sun and planets like Earth and Mars.", "Solar System")
