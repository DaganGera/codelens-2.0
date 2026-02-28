# 🔭 CodeLens — Understand Any Codebase

CodeLens analyzes any GitHub repository or ZIP file and produces a multi-view codebase understanding dashboard, powered by **Gemini 2.0 Flash** and **tree-sitter**.

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📥 **Dual Input** | GitHub URL (shallow clone) or ZIP file upload |
| 📝 **Summary Tab** | AI-generated plain-English overview of the codebase |
| 🗂️ **File Tree Tab** | Interactive, color-coded file browser with filters |
| 📦 **Modules Tab** | Logical module groups with dependency graph (Mermaid.js) |
| ⚙️ **Functions Tab** | Every function & class with AI descriptions |
| 🔄 **Execution Flow Tab** | Step-by-step trace from entry point |
| 💬 **AI Chat** | Ask anything about the codebase with multi-turn context |
| 🔍 **Code Preview** | Syntax-highlighted sidebar that scrolls to clicked functions |

## 🛠️ Tech Stack

- **Backend**: Python, FastAPI, tree-sitter, GitPython, NetworkX
- **Frontend**: React 18, Vite, Tailwind CSS, Mermaid.js, Lucide React
- **AI**: Gemini 2.0 Flash (free tier)

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- Git

### 1. Clone & Install

```bash
# Backend
cd codelens
pip install -r requirements.txt

# Frontend
cd frontend
npm install
```

### 2. Configure API Key

Edit `codelens/.env`:
```
GEMINI_API_KEY=your_gemini_api_key_here
```

Get a free key at [aistudio.google.com](https://aistudio.google.com)

### 3. Run

**Windows:**
```
cd codelens
start.bat
```

**Linux/Mac:**
```bash
cd codelens
chmod +x start.sh
./start.sh
```

Or manually:
```bash
# Terminal 1 — Backend
cd codelens/backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Terminal 2 — Frontend
cd codelens/frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

## 📁 Project Structure

```
codelens/
├── backend/
│   ├── main.py          # FastAPI app + full pipeline
│   ├── ingestion.py     # GitHub clone + ZIP extract
│   ├── parser.py        # tree-sitter AST extraction
│   ├── repomap.py       # File scoring + compact text
│   ├── llm.py           # Gemini 2.0 Flash integration
│   ├── graph.py         # NetworkX → Mermaid.js
│   ├── models.py        # Pydantic schemas
│   └── utils.py         # Utilities
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # State machine
│   │   ├── api.js               # Backend client
│   │   └── components/
│   │       ├── LandingPage.jsx
│   │       ├── LoadingScreen.jsx
│   │       ├── Dashboard.jsx
│   │       ├── CodePreviewSidebar.jsx
│   │       ├── ChatBox.jsx
│   │       └── tabs/
│   │           ├── SummaryTab.jsx
│   │           ├── FileTreeTab.jsx
│   │           ├── ModulesTab.jsx
│   │           ├── FunctionsTab.jsx
│   │           └── ExecutionFlowTab.jsx
│   ├── vite.config.js
│   └── tailwind.config.js
├── requirements.txt
├── .env
├── start.sh
└── start.bat
```

## 🎯 How It Works

1. **Ingest** — Clone (depth=1) or extract ZIP to temp folder
2. **Parse** — Walk files, run tree-sitter AST extraction
3. **Score** — Rank files by importance (entry points, imports, definitions)
4. **Graph** — Build dependency graph via NetworkX → Mermaid
5. **Analyze** — Gemini generates summary, module/function descriptions, execution flow
6. **Display** — React dashboard with 5 tabs + code preview + chat

## 📄 License

MIT
