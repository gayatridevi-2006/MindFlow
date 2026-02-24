# Code2Logic - AI Agent

Code2Logic is a full-stack AI agent that converts source code (C, C++, Java, JS) into human-readable algorithms, flowcharts, and explanations using the Groq AI API.

## 🚀 Features
- **AI Logic Analysis**: Uses `llama-3.1-8b-instant` via Groq.
- **Visual Feedback**: Clean, dark-themed UI.
- **Universal Support**: Supports Python, C, C++, Java, JS, and others.
- **Structured Output**: Separates Algorithm, Flowchart, and Explanation.

## 📂 Project Structure
```
Code2Logic/
├── backend/          # Flask Python Server
│   ├── app.py        # API Logic & AI Integration
│   ├── requirements.txt
│   └── .env          # API Keys
└── frontend/         # React + Vite Client
    ├── src/
    │   ├── Code2Logic.jsx
    │   └── index.css
    └── package.json
```

## 🛠️ Setup & Run

### 1. Backend Setup
1. Navigate to `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Configure API Key:
   - Open `.env`.
   - Add your Groq API Key: `GROQ_API_KEY=your_key_here`.
4. Run server:
   ```bash
   python app.py
   ```
   Server runs on `http://localhost:5000`.

### 2. Frontend Setup
1. Open a new terminal and navigate to `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run dev server:
   ```bash
   npm run dev
   ```
4. Open browser at `http://localhost:5173`.

## ⚠️ Notes
- **Do not upload .env to GitHub**.
- Python code input is explicitly **rejected**.
