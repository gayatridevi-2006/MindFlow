import requests
import json
import time

BASE_URL = "http://localhost:5000/generate-graph"

test_cases = [
    {
        "name": "Bar/Line Chart (Stats)",
        "input": "Monthly Revenue: January 50k, February 60k, March 85k. Show this as a bar chart.",
        "expected_keywords": ["xychart-beta", "bar"]
    },
    {
        "name": "Pie Chart (Proportions)",
        "input": "Budget Allocation: 40% Marketing, 30% R&D, 20% Salaries, 10% Ops.",
        "expected_keywords": ["pie"]
    },
    {
        "name": "Timeline (History)",
        "input": "History of Space: 1957 Sputnik, 1969 Moon Landing, 1990 Hubble Launch, 2020 Space X.",
        "expected_keywords": ["timeline", "gantt"]
    },
    {
        "name": "Vague Concept (Fallback)",
        "input": "Love",
        "expected_keywords": ["mindmap", "graph"]
    },
    {
        "name": "Random Sentence (Fallback)",
        "input": "Walking in the park is relaxing.",
        "expected_keywords": ["mindmap", "graph"]
    }
]

print("--- Testing Universal Chart Generation ---")

for case in test_cases:
    print(f"\nTesting: {case['name']}...")
    try:
        start_time = time.time()
        response = requests.post(
            BASE_URL, 
            json={"text": case['input']},
            headers={"Content-Type": "application/json"}
        )
        duration = time.time() - start_time
        
        if response.status_code == 200:
            graph_code = response.json().get("graph", "")
            print(f"Response ({duration:.2f}s):\n{graph_code[:150]}...") 
            
            # Check if ANY of the expected keywords are present
            found = False
            for kw in case['expected_keywords']:
                if kw in graph_code:
                    print(f"✅ PASS: Found '{kw}'")
                    found = True
                    break
            
            if not found:
                 print(f"⚠️ WARN: Expected one of {case['expected_keywords']} but got something else.")
                 print(f"Full Output:\n{graph_code}")
                 
        else:
            print(f"❌ Error {response.status_code}: {response.text}")

    except Exception as e:
        print(f"❌ Exception: {str(e)}")
