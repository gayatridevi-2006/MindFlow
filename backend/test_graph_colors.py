
import requests
import json
import time

API_URL = "http://localhost:5000/generate-graph"

def test_graph_colors(text, name):
    print(f"\n--- Testing Colors: {name} ---")
    payload = {"text": text}
    try:
        response = requests.post(API_URL, json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json().get('graph', '')
            print("GRAPH OUTPUT:")
            print(data)
            
            # Validation for Colors
            if "classDef" in data:
                print("✅ Contains 'classDef' styles")
            else:
                print("❌ Missing 'classDef' styles")

            if "class " in data:
                print("✅ Contains 'class' assignments")
            else:
                print("❌ Missing 'class' assignments")
                
            # Check for specific colors mention in prompt
            colors = ["#ffcccc", "#cfebff", "#e0ffcf", "#fff5cf", "#eaceff"]
            found_colors = [c for c in colors if c in data.lower()]
            if found_colors:
                 print(f"✅ Found colors: {found_colors}")
            else:
                 print("⚠️ No standard palette colors found (might be random)")

        else:
            print(f"❌ API Error: {response.status_code}")
            print(response.text)
    except Exception as e:
        print(f"❌ Request Failed: {e}")

if __name__ == "__main__":
    time.sleep(2)
    test_graph_colors("The Water Cycle involves Evaporation, Condensation, Precipitation, and Collection.", "Water Cycle")
