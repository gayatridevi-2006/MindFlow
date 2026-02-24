import requests
import json
import re

BASE_URL = "http://localhost:5000/generate-graph"

def test_chart_generation():
    print("--- Testing Chart Generation (Strict Mode) ---")
    
    test_inputs = [
        # User Error Case
        """Temperature recorded over five days:
        Day 1: 29°C
        Day 2: 31°C
        Day 3: 30°C
        Day 4: 32°C
        Day 5: 34°C""",
        
        # Simple Data
        "Sales: Jan 100, Feb 200, Mar 150",
    ]

    for i, inp in enumerate(test_inputs):
        print(f"\nTest Case {i+1}:")
        print(f"Input: {inp[:50]}...")
        
        try:
            response = requests.post(
                BASE_URL,
                json={"text": inp},
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                result = response.json().get("result", "")
                print(f"✅ Result:\n{result}")
                
                # Validation
                if "graph LR" in result and "title " in result:
                    print("❌ FAILURE: Generated graph with invalid title!")
                elif "xychart-beta" in result or "pie" in result:
                     print("✅ SUCCESS: Generated valid Chart syntax.")
                elif "graph" in result:
                     print("⚠️ WARNING: Fallback to graph (Check for invalid keywords).")
                     if "title " in result:
                         print("❌ FAILURE: Invalid 'title' keyword found in graph.")
                     else:
                         print("✅ SUCCESS: Graph appears clean.")

            else:
                print(f"❌ Error {response.status_code}: {response.text}")
                
        except Exception as e:
            print(f"❌ Exception: {str(e)}")

if __name__ == "__main__":
    test_chart_generation()
