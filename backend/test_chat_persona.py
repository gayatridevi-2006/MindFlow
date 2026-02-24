import requests
import json
import time

BASE_URL = "http://localhost:5000/analyze"

test_cases = [
    {
        "name": "General Greeting",
        "input": "Hi there!",
        "forbidden": ["---FLOWCHART---", "---ALGORITHM---", "graph TD"]
    },
    {
        "name": "General Question",
        "input": "What is Python?",
        "forbidden": ["---FLOWCHART---", "---ALGORITHM---", "graph TD"]
    },
    {
        "name": "Concept Explanation",
        "input": "Explain recursion simply.",
        "forbidden": ["---FLOWCHART---", "---ALGORITHM---", "graph TD"]
    }
]

print("--- Testing AI Chat Persona ---")

for case in test_cases:
    print(f"\nTesting: {case['name']}...")
    try:
        response = requests.post(
            BASE_URL, 
            json={"code": case['input']}, # /analyze endpoint uses 'code' key for general input too
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            result = response.json().get("result", "")
            print(f"Response:\n{result[:150]}...") 
            
            failed = False
            for fb in case['forbidden']:
                if fb in result:
                    print(f"❌ FAIL: Found forbidden tag '{fb}'")
                    failed = True
                    break
            
            if not failed:
                print("✅ PASS: Pure text response received.")

        else:
            print(f"❌ Error {response.status_code}: {response.text}")

    except Exception as e:
        print(f"❌ Exception: {str(e)}")
