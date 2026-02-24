import os
import re
import hashlib
from flask import Flask, request, jsonify
from flask_cors import CORS
from groq import Groq
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend

# Initialize Groq Client
api_key = os.getenv("GROQ_API_KEY")
client = None
if api_key:
    client = Groq(api_key=api_key)
else:
    print("WARNING: GROQ_API_KEY not found in .env file.")

SYSTEM_PROMPT = """
You are an AI assistant working inside a multi-feature application.

The application has FOUR MODES selected by the user:
1) AI_CHAT
2) TEXT_TO_GRAPH
3) TEXT_TO_CHART
4) CODE_TO_ALGORITHM

You will ALWAYS receive:
- mode: one of the above modes
- input: user-provided text or code

You must strictly follow the behavior rules for the selected mode.

========================
MODE RULES (STRICT)
========================

MODE: AI_CHAT
- Behave like a normal ChatGPT-style assistant
- Answer questions clearly and in a student-friendly way
- Provide ONLY text responses
- Do NOT generate diagrams, graphs, charts, or algorithms unless explicitly asked

MODE: TEXT_TO_GRAPH
- Treat the input as DATA or CONCEPTS, not steps
- Generate ONLY a RELATIONSHIP GRAPH
- Use Mermaid graph syntax
- Apply creative and beautiful colors
- Do NOT generate flowcharts, charts, algorithms, or images
- Output ONLY the Mermaid graph

MODE: TEXT_TO_CHART
- Treat the input as DATA
- Automatically choose the best chart:
  - Line chart → time-based data
  - Bar chart → category comparison
  - Pie chart → percentage/proportion
- Use Mermaid chart syntax
- Generate ONLY the chart
- Do NOT generate flowcharts or graphs
- Output ONLY the Mermaid chart

MODE: CODE_TO_ALGORITHM
- Analyze the input as SOURCE CODE
- You MUST output the response in the following STRICT format with these EXACT separators:

---ALGORITHM---
MODE: CODE_TO_ALGORITHM
- Analyze the input as SOURCE CODE
- You MUST output the response in the following STRICT format with these EXACT separators:

---ALGORITHM---
(Step-by-step algorithm numbered list here)
---FLOWCHART---
(Mermaid flowchart TD code here)
(Rule: Use "flowchart TD", NOT "graph TD")
(Rule: ONE edge per line.)
(Rule: Avoid parentheses "(" or ")" in edge labels if possible.)
(Rule: Do NOT use double quotes " inside labels, use single quotes ' instead.)
---PSEUDOCODE---
(Pseudocode here)
---EXPLANATION---
(Detailed explanation of the logic here)

- Do NOT generate graphs, charts, or images outside of the flowchart.
- Do NOT execute or rewrite the code.

========================
GENERAL RULES
========================
- Follow ONLY the rules of the selected mode
- Do NOT mix outputs from different modes
- Do NOT add explanations outside the required output
- Keep outputs clean and professional
"""

def refine_mermaid(text):
    """
    Refines Mermaid code by stripping formatting, replacing quotes, 
    and removing conversational garbage. Forces 'flowchart TD'.
    """
    if not text or "N/A" in text:
        return text

    # Remove quotes which can break syntax (replace " with ')
    text = text.replace('"', "'") 

    clean_lines = []
    # Strict valid indicators that usually appear in code lines
    # We treat 'graph' and 'flowchart' specially (must be at start)
    structure_keywords = ["graph", "flowchart", "xychart", "pie", "sequenceDiagram", "classDiagram", "stateDiagram", "erDiagram", "gantt", "timeline", "mindmap"]
    
    # Symbols that strongly suggest code
    code_symbols = ["-->", "-.->", "==>", "subgraph", "end", "[", "]", "(", ")", "{", "}", "---", "&"]

    for line in text.split('\n'):
        line_s = line.strip()
        if not line_s: continue
        
        # Remove code block markers
        if line_s.startswith('```') or line_s.lower().startswith('mermaid') or line_s.lower() == 'markdown':
            continue

        # Check for Structure Keywords (Must be at start of line)
        is_structure = False
        parts = line_s.split()
        if parts and parts[0].lower() in [k.lower() for k in structure_keywords]:
             is_structure = True
        
        # Check for Code Symbols
        has_symbol = any(sym in line_s for sym in code_symbols)
        
        if is_structure or has_symbol or (" " not in line_s):
            clean_lines.append(line)
            continue
        
        continue

    text = "\n".join(clean_lines)

    # FORCE FLOWCHART TD (Replace graph XX with flowchart TD)
    # This fixes issues where 'graph' has stricter syntax for special chars
    # Use IGNORECASE to catch 'Graph TD', 'GRAPH td', etc.
    if re.search(r'^\s*graph\s+[A-Za-z0-9]+', text, re.MULTILINE | re.IGNORECASE):
        text = re.sub(r'^\s*graph\s+[A-Za-z0-9]+', 'flowchart TD', text, count=1, flags=re.MULTILINE | re.IGNORECASE)
    
    # Ensure Header if missing
    if "flowchart" not in text.lower() and "graph" not in text.lower():
        text = "flowchart TD\n" + text 
        
    # Phase 3: Sanitize Edge Labels (Aggressive Safety)
    # Fixes Error: Parse error on line X ... Expecting 'SQE' ... got 'PS'
    # Finds content between |...| and removes ( ) & %
    def sanitize_match(match):
        content = match.group(1)
        # Replace dangerous chars with safe alternatives
        content = content.replace('(', ' ').replace(')', ' ') # Parens break labels often
        content = content.replace('{', ' ').replace('}', ' ')
        content = content.replace('[', ' ').replace(']', ' ')
        content = content.replace('&', ' and ')
        content = content.replace('%', ' mod ')
        content = content.replace('"', "'") # Double quotes already handled globaly but good to be safe
        return f"|{content.strip()}|"

    text = re.sub(r'\|([^|]+)\|', sanitize_match, text)

    return text

@app.route('/analyze', methods=['POST'])
def analyze_code():
    if not client:
        return jsonify({"error": "Server configuration error: GROQ_API_KEY missing."}), 500

    data = request.json
    source_code = data.get('code', '')
    image_data = data.get('image', None)

    if not source_code and not image_data:
        return jsonify({"error": "No input provided"}), 400

    mode = data.get('mode', 'CODE_TO_ALGORITHM')

    try:
        # Determine Model and Messages
        model = "llama-3.1-8b-instant"
        messages = [
            {"role": "system", "content": SYSTEM_PROMPT.strip()}
        ]

        if image_data:
            # Vision Logic
            model = "llama-3.2-90b-vision-preview"
            messages.append({
                "role": "user",
                "content": [
                    {"type": "text", "text": f"Mode: {mode}\nInput: {source_code}"},
                    {
                        "type": "image_url", 
                        "image_url": {
                            "url": image_data
                        }
                    }
                ]
            })
        else:
             # Standard Text Logic
             messages.append({
                "role": "user",
                "content": f"Mode: {mode}\nInput:\n{source_code}"
            })

        try:
            completion = client.chat.completions.create(
                messages=messages,
                model=model,
                temperature=0.3, 
                max_tokens=2048,
            )
        except Exception as e:
            # Fallback for Vision Model Errors
            if image_data:
                print(f"Vision model failed: {e}. Falling back to text.")
                model = "llama-3.1-8b-instant"
                # Remove image part, keep text
                fallback_content = f"Input: {source_code}\n[System Note: Image analysis failed due to model inaccessibility. Answer based on text only.]"
                messages = [
                    {"role": "system", "content": SYSTEM_PROMPT.strip()},
                    {"role": "user", "content": fallback_content}
                ]
                completion = client.chat.completions.create(
                    messages=messages,
                    model=model,
                    temperature=0.3,
                    max_tokens=2048,
                )
            else:
                raise e

        result = completion.choices[0].message.content
        
        # Parse Flowchart refinement ONLY if headers exist
        if "---FLOWCHART---" in result:
            parts = result.split("---FLOWCHART---")
            pre_flow = parts[0]
            rest = parts[1]
            
            if "---PSEUDOCODE---" in rest:
                flow_parts = rest.split("---PSEUDOCODE---")
                flowchart_raw = flow_parts[0]
                rest_after = "---PSEUDOCODE---" + flow_parts[1]
                
                refined_flow = refine_mermaid(flowchart_raw)
                
                result = pre_flow + "---FLOWCHART---" + refined_flow + rest_after
            else:
                refined_flow = refine_mermaid(rest)
                result = pre_flow + "---FLOWCHART---" + refined_flow

        return jsonify({"result": result})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

def clean_graph(text):
    """
    Dedicated cleaner for "Text -> Graph".
    Allows ALL Mermaid diagram types (including experimental).
    Defaults to 'graph TD' only if no valid header is found.
    """
    if not text: return ""
    
    # Strip Markdown
    clean_lines = []
    for line in text.split('\n'):
        l = line.strip()
        # Remove true fence blocks
        if l.startswith('```') or l.lower() == 'mermaid' or l.lower() == 'markdown':
            continue
        if l: clean_lines.append(line)
        
    text = "\n".join(clean_lines)
    
    # Known Mermaid Directives
    directives = [
        "graph", "flowchart", "xychart-beta", "pie", "sequenceDiagram", 
        "classDiagram", "stateDiagram-v2", "erDiagram", "gantt", 
        "timeline", "mindmap", "quadrantChart", "requirementDiagram", 
        "gitGraph", "c4Context", "sankey-beta", "block-beta"
    ]
    
    # Check if any directive exists at the start
    found_directive = False
    for d in directives:
        if re.search(r'^\s*' + re.escape(d), text, re.MULTILINE):
            found_directive = True
            break
            
    # Default to graph TD if nothing found - REMOVED for Strict Chart Mode
    # if not found_directive:
    #      text = "graph TD\n" + text

    # Phase 2: Fix Common Syntax Errors
    # "title" is not valid in graph/flowchart, only in pie/xychart
    if re.search(r'^\s*(graph|flowchart)\s', text, re.IGNORECASE):
        clean_lines = []
        for line in text.split('\n'):
            if line.strip().lower().startswith('title '):
                continue
            clean_lines.append(line)
        text = "\n".join(clean_lines)
    
    return text

# --- TEXT TO GRAPH FEATURE ---
GRAPH_SYSTEM_PROMPT = """
You are an AI assistant that converts text-based data into CHARTS.

TASK:
Analyze the given matter as DATA (values, categories, percentages, comparisons, or trends)
and generate the MOST SUITABLE CHART.

VERY IMPORTANT RULE:
- You MUST generate a CHART (Bar, Line, or Pie)
- You MUST NOT generate a flowchart
- You MUST NOT generate a graph diagram (concept graph)
- You MUST NOT generate steps or processes

CHART SELECTION RULES:
- Use a LINE CHART when the data shows change over time (days, months, years, trends)
- Use a BAR CHART when comparing quantities across categories
- Use a PIE CHART when showing percentage or proportion distribution

CHART REQUIREMENTS:
- Use Mermaid chart syntax (Mermaid xychart or pie)
- Extract data strictly from the given matter
- Do NOT invent data
- Label axes and categories clearly
- Ensure values are readable and accurate

STYLING (CREATIVE & BEAUTIFUL):
- Use soft, visually pleasing colors
- Keep background clean
- Maintain balance and readability
- Use a professional, modern look

FORMAT RULES:
- Output ONLY the Mermaid chart
- Wrap the chart inside a Mermaid code block
- Do NOT include explanations or extra text

FINAL CHECK BEFORE OUTPUT:
- Is the output a chart? ✅
- Is it Bar / Line / Pie? ✅
- Does it avoid flowcharts and graphs? ✅
If not, regenerate.
"""

@app.route('/generate-graph', methods=['POST'])
def generate_graph():
    if not client:
        return jsonify({"error": "Server configuration error: GROQ_API_KEY missing."}), 500

    data = request.json
    text_input = data.get('text', '')

    if not text_input:
        return jsonify({"error": "No text provided"}), 400

    try:
        completion = client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": SYSTEM_PROMPT.strip()
                },
                {
                    "role": "user",
                    "content": f"Mode: TEXT_TO_CHART\nSuggestion: Use xychart-beta for data trends.\nInput:\n{text_input}"
                }
            ],
            model="llama-3.1-8b-instant",
            temperature=0.3, 
            max_tokens=2048,
        )

        result = completion.choices[0].message.content
        
        # Use dedicated cleaner
        cleaned_result = clean_graph(result)
        
        return jsonify({"graph": cleaned_result})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
