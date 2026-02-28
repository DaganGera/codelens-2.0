# IMPLEMENTATION.md — CodeLens Build Guide for Antigravity

---

## How Antigravity Should Use This File

Read this entire document before writing a single line of code. Build in the exact phase order listed. Complete + verify each phase before starting the next. The reference repos are in `../reference-repos/` — always read those before implementing the equivalent module.

Also read the attached `problem_statement.pdf` in the workspace root. Every output must satisfy its evaluation criteria: speed, architecture clarity, helpfulness for first-time developers, technical correctness, and usability.

---

## Project Folder Structure to Create

```
codelens/
├── backend/
│   ├── main.py              ← FastAPI app + routes + CORS
│   ├── ingestion.py         ← GitHub clone + ZIP extract
│   ├── parser.py            ← tree-sitter: extract files, classes, functions
│   ├── repomap.py           ← Adapted from aider: compact codebase summary
│   ├── llm.py               ← Gemini 2.0 Flash API calls (all prompts)
│   ├── graph.py             ← Dependency graph builder (networkx)
│   ├── models.py            ← Pydantic request/response schemas
│   └── utils.py             ← File type detection, cleanup, token counter
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                  ← State machine + tab controller
│       ├── api.js                   ← All axios calls to backend
│       └── components/
│           ├── LandingPage.jsx
│           ├── LoadingScreen.jsx
│           ├── Dashboard.jsx        ← 5-tab layout + sidebar
│           ├── tabs/
│           │   ├── SummaryTab.jsx       ← Tab 1: Plain English overview
│           │   ├── FileTreeTab.jsx      ← Tab 2: Interactive file tree
│           │   ├── ModulesTab.jsx       ← Tab 3: Modular breakdown
│           │   ├── FunctionsTab.jsx     ← Tab 4: Function-level details
│           │   └── ExecutionFlowTab.jsx ← Tab 5: Step-by-step trace
│           ├── CodePreviewSidebar.jsx   ← Right-side code viewer
│           └── ChatBox.jsx              ← Bottom AI chat bar
├── reference-repos/         ← All cloned repos (read-only, don't modify)
├── .env                     ← GEMINI_API_KEY=your_key_here
├── requirements.txt
├── start.sh                 ← Single command to run everything
├── problem_statement.pdf    ← Hackathon brief (reference this always)
└── README.md
```

---

## Phase 1 — Scaffold & Verify Both Servers Start

**Objective:** Create the full structure, install deps, confirm both servers run.

Steps:
1. Create all folders and empty placeholder files
2. Write `requirements.txt` (copy from TECHSTACK.md)
3. Write `package.json` (copy from TECHSTACK.md)
4. Write `vite.config.js` — proxy `/api` → `http://localhost:8000`
5. Write `tailwind.config.js` — set content to `./src/**/*.{js,jsx}`
6. Write `postcss.config.js` — standard Tailwind + autoprefixer
7. Write minimal `main.py`:
   ```python
   from fastapi import FastAPI
   from fastapi.middleware.cors import CORSMiddleware
   app = FastAPI()
   app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
   @app.get("/api/health")
   def health(): return {"status": "ok", "version": "1.0"}
   ```
8. Write minimal `App.jsx` rendering "CodeLens is running"
9. Run `pip install -r requirements.txt`
10. Run `npm install` inside `frontend/`
11. Write `start.sh`:
    ```bash
    #!/bin/bash
    echo "Starting CodeLens..."
    cd backend && uvicorn main:app --reload --port 8000 &
    cd frontend && npm run dev
    ```
12. Start both servers

**Verify:** `localhost:5173` shows text. `localhost:8000/api/health` returns `{"status":"ok"}`.

---

## Phase 2 — Ingestion Module

**File:** `backend/ingestion.py`

### GitHub URL Cloning

```python
import git, uuid, shutil, os
from pathlib import Path

TEMP_DIR = Path(os.getenv("TEMP_DIR", "/tmp/codelens"))

async def ingest_github(url: str) -> dict:
    """
    Shallow-clone a public GitHub repo.
    Returns: { job_id, local_path, repo_name, error }
    """
    job_id = str(uuid.uuid4())[:8]
    local_path = TEMP_DIR / job_id
    local_path.mkdir(parents=True, exist_ok=True)
    
    # Validate URL format
    # Clone with depth=1 (fastest — only latest commit)
    # Set timeout to 60 seconds
    # Return local_path as string
```

### ZIP File Extraction

```python
async def ingest_zip(file_bytes: bytes, filename: str) -> dict:
    """
    Extract a ZIP file to temp directory.
    Returns: { job_id, local_path, error }
    """
    # Write bytes to temp ZIP file
    # Extract with zipfile.ZipFile
    # Find the actual root folder inside (handle single-folder ZIPs)
    # Return root path
```

### Cleanup

```python
def schedule_cleanup(path: str, minutes: int = 10):
    """Delete temp folder after N minutes using threading.Timer"""
```

**Verify:** Test with `https://github.com/fastapi/fastapi` — confirm repo appears in `/tmp/codelens/{id}/`.

---

## Phase 3 — Parser Module

**File:** `backend/parser.py`

**Reference:** Read `reference-repos/aider/aider/grep_ast.py` before implementing.

### What It Must Extract

```python
def parse_codebase(root_path: str) -> dict:
    """
    Walk the codebase and extract full structural data.
    Returns the ParsedRepo object (see models.py).
    """
```

### Output Schema (define in models.py)

```python
class ParsedRepo(BaseModel):
    file_tree: list          # Nested folder/file structure for D3
    flat_files: list         # Flat list with metadata per file
    modules: list            # Logically grouped modules
    definitions: list        # All classes and functions across all files
    imports: list            # Import relationships per file
    entry_points: list       # Detected entry point files
    primary_language: str    # Most common language detected
    stats: dict              # total_files, total_lines, language_breakdown
```

### Implementation Steps

1. Walk directory with `pathlib.Path.rglob("*")`
2. Skip these always: `.git`, `node_modules`, `__pycache__`, `*.min.js`, `dist`, `build`, `.venv`, `vendor`, `*.lock`
3. Detect language by extension: `.py`→python, `.js`→javascript, `.ts`→typescript, `.java`→java, `.go`→go
4. For each supported file, use tree-sitter to extract:
   - All class definitions (name, line number, docstring if present)
   - All function/method definitions (name, params, line number, docstring)
   - All import statements
5. Build `file_tree` as nested dict for D3 circle-packing
6. Detect entry points by checking for: `main.py`, `app.py`, `server.py`, `index.js`, `index.ts`, `manage.py`, `Application.java`, `main.go`, `__main__.py`
7. Group files into logical modules by folder name + naming patterns
8. Return complete `ParsedRepo`

**Verify:** Parse the FastAPI repo → `entry_points` includes `fastapi/applications.py`. Definitions list has 50+ functions.

---

## Phase 4 — Repo Map Generator

**File:** `backend/repomap.py`

**Reference:** Read `reference-repos/aider/aider/repomap.py` carefully. Understand:
- How it scores/ranks files by importance
- How it formats the compact text output
- How it stays within a token budget

### What the Repo Map Is

The repo map is a **compact text representation** of the entire codebase that gets sent to Gemini. It looks like this:

```
Entry Points:
  fastapi/applications.py

fastapi/applications.py (FastAPI app class):
  class FastAPI(Starlette)
    def __init__(self, *, debug, routes, title, description, version)
    def openapi(self) -> dict
    def setup(self) -> None

fastapi/routing.py (URL routing and dispatch):
  class APIRouter
    def add_api_route(path, endpoint, *, methods, response_model)
    def include_router(router, *, prefix, tags)
  class APIRoute(routing.Route)
    def get_dependant(path, call)

fastapi/dependencies/utils.py (Dependency injection):
  def solve_dependencies(*, request, dependant, body)
  def get_typed_signature(call)

Dependencies:
  fastapi/applications.py → fastapi/routing.py
  fastapi/routing.py → fastapi/dependencies/utils.py
  fastapi/routing.py → fastapi/params.py

Stats: 31 files | 8,420 lines | Primary: Python
```

### Implementation

```python
def build_repo_map(parsed: ParsedRepo, max_tokens: int = 8000) -> str:
    """
    Build a compact, ranked text summary of the codebase.
    Priority order: entry points first, then most-imported files,
    then files with most definitions, then the rest.
    Truncate to max_tokens if needed, keeping highest-priority files.
    """
```

Scoring algorithm (simplified from aider):
- Entry points: highest priority (score = 100)
- Files imported by many others: score += import_count * 10
- Files with many definitions: score += definition_count * 5
- Test files: score -= 20 (deprioritize)
- Config/lock files: score = 0 (exclude)

**Verify:** Run on FastAPI repo → output is under 8000 tokens, readable, and captures the key modules.

---

## Phase 5 — LLM Module (Gemini 2.0 Flash)

**File:** `backend/llm.py`

**Reference:** `reference-repos/continuedev/continue` for context management patterns.

### Setup

```python
import google.generativeai as genai
import os, asyncio

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-2.0-flash")
```

### Function 1: Generate Summary (Tab 1)

```python
async def generate_summary(repo_map: str, repo_name: str, stats: dict) -> str:
    """Returns structured markdown summary with 4 sections."""
```

Prompt:
```
You are a senior developer helping a new team member understand a codebase.
Given the repo map below for "{repo_name}", write a concise structured summary in markdown.

Use EXACTLY these 4 sections:
## 🎯 What This Project Does
(2-3 sentences about the project's purpose and what problem it solves)

## 🏗️ How It Is Structured
(2-3 sentences about the main layers or areas of the codebase)

## 🚪 Entry Points
(Bullet list: file path — one sentence about why it's an entry point)

## 📍 Start Here (New Developer Guide)
(Numbered list of top 3 files to read first, with WHY each one matters)

Be specific. Use actual file names from the repo map. Do not be generic.

Repo Map:
{repo_map}
```

### Function 2: Generate Module Descriptions (Tab 3)

```python
async def generate_module_descriptions(repo_map: str, modules: list) -> dict:
    """
    For each module group, generate a plain-English description.
    Returns: { module_name: { purpose, depends_on, used_by, description } }
    """
```

Prompt:
```
Given this codebase repo map, describe each of the following module groups.
For each module, return a JSON object with:
  - purpose: one sentence about what this module does
  - key_responsibility: the single most important thing this module handles
  - depends_on: list of other modules it imports from
  - used_by: list of other modules that import this one

Modules to describe: {module_list}

Respond ONLY with a valid JSON object. No markdown, no extra text.

Repo Map:
{repo_map}
```

### Function 3: Generate Function Descriptions (Tab 4)

```python
async def generate_function_descriptions(repo_map: str, definitions: list) -> dict:
    """
    For each function/class, generate a one-line plain English description.
    Returns: { "file::FunctionName": "one-line description" }
    Process in batches of 30 to avoid token limits.
    """
```

Prompt (per batch):
```
For each function/class listed below, write a single plain-English sentence 
describing what it does. Be specific to this codebase.

Format your response as JSON: { "filename::FunctionName": "description" }

Functions:
{batch_of_functions}

Repo Map context:
{repo_map}
```

### Function 4: Generate Execution Flow (Tab 5)

```python
async def generate_execution_flow(repo_map: str, entry_points: list) -> str:
    """Returns a numbered step-by-step execution trace as markdown."""
```

Prompt:
```
Given this codebase, describe step-by-step how the system actually executes — 
trace what happens from the moment it starts or receives a request.

Write it as a numbered list. For each step:
- Start with a plain English action
- Then show the specific file and function called (in backticks)
- Keep each step to 2 lines max

Also list 2-3 alternate flows the user can explore.

Do not be generic. Use actual file names and function names from the repo map.

Repo Map:
{repo_map}
```

### Function 5: Chat

```python
async def chat(question: str, repo_map: str, history: list) -> str:
    """
    Answer a developer's question about the codebase.
    Include chat history for multi-turn context.
    """
```

### Parallel Execution

```python
async def analyze_all(repo_map: str, parsed: ParsedRepo, repo_name: str) -> AnalysisResult:
    """Run all LLM calls in parallel to minimize total time."""
    summary, module_descs, func_descs, exec_flow = await asyncio.gather(
        generate_summary(repo_map, repo_name, parsed.stats),
        generate_module_descriptions(repo_map, parsed.modules),
        generate_function_descriptions(repo_map, parsed.definitions),
        generate_execution_flow(repo_map, parsed.entry_points)
    )
    return AnalysisResult(summary=summary, module_descriptions=module_descs,
                          function_descriptions=func_descs, execution_flow=exec_flow)
```

**Verify:** Call `analyze_all()` on FastAPI repo map → all 4 outputs populated, runs under 30 seconds.

---

## Phase 6 — Dependency Graph

**File:** `backend/graph.py`

```python
import networkx as nx

def build_dependency_graph(imports: list) -> dict:
    """
    Build a directed graph of file dependencies.
    Returns: { nodes: [...], edges: [...] } for Mermaid.js rendering.
    """
    G = nx.DiGraph()
    # Add nodes for each file
    # Add edges for each import relationship
    # Run community detection to identify module clusters
    # Return graph data formatted for Mermaid flowchart
```

Output format for Mermaid:
```
graph TD
    A[applications.py] --> B[routing.py]
    B --> C[dependencies/utils.py]
    B --> D[params.py]
    A --> E[middleware/cors.py]
```

---

## Phase 7 — FastAPI Main App (Wire Everything)

**File:** `backend/main.py`

### Endpoints

```python
@app.post("/api/analyze")
async def analyze(url: str = None, file: UploadFile = None):
    """
    Main endpoint. Accepts GitHub URL or ZIP upload.
    1. Ingest
    2. Parse
    3. Build repo map
    4. Build dependency graph
    5. Run all LLM calls in parallel
    6. Return full AnalysisResult
    """

@app.post("/api/chat")
async def chat(body: ChatRequest):
    """
    body: { question, repo_map, history }
    Returns: { answer }
    """
```

### Response Schema (AnalysisResult)

```python
class AnalysisResult(BaseModel):
    repo_name: str
    primary_language: str
    stats: dict                    # files, lines, languages
    # Tab 1
    summary: str                   # Markdown
    # Tab 2
    file_tree: list                # Nested structure for D3
    flat_files: list               # Flat list with metadata
    # Tab 3
    modules: list                  # Module groups with descriptions
    dependency_graph: str          # Mermaid diagram string
    # Tab 4
    definitions: list              # All functions with AI descriptions
    # Tab 5
    execution_flow: str            # Markdown numbered steps
    # Shared
    repo_map: str                  # Keep for chat context
    entry_points: list
```

**Verify:** POST to `/api/analyze` with FastAPI URL → all fields populated in JSON response.

---

## Phase 8 — Frontend

**Build in this order within this phase.**

### 8a. `api.js`
```javascript
export const analyzeRepo = async (url) => { /* POST /api/analyze */ }
export const analyzeZip = async (file) => { /* POST /api/analyze with FormData */ }
export const sendChat = async (question, repoMap, history) => { /* POST /api/chat */ }
```

### 8b. `App.jsx`
State machine with 3 states: `landing` → `loading` → `dashboard`
- `landing`: show LandingPage
- `loading`: show LoadingScreen, call analyzeRepo/analyzeZip
- `dashboard`: show Dashboard with result data

### 8c. `LandingPage.jsx`
- Dark background `#0D1117`
- Logo + tagline: "Understand any codebase — module by module, function by function"
- Tab toggle: `GitHub URL | Upload ZIP`
- Input field + Analyze button
- Language support badges: Python | JavaScript | TypeScript | Java | Go

### 8d. `LoadingScreen.jsx`
- Sequential status steps with animated checkmarks
- Messages: "Cloning repository..." → "Scanning files..." → "Extracting modules and functions..." → "Building dependency graph..." → "AI generating insights..."

### 8e. `Dashboard.jsx`
- 5 tabs: Summary | File Tree | Modules | Functions | Execution Flow
- Active tab state management
- Right-side `CodePreviewSidebar` (hidden until user clicks a file/function)
- Bottom `ChatBox` always visible

### 8f. `SummaryTab.jsx` (Tab 1)
- Render `result.summary` using react-markdown
- Styled markdown: headings in accent blue, bullet points clean
- "Copy" button to copy full summary to clipboard

### 8g. `FileTreeTab.jsx` (Tab 2)
- Render `result.file_tree` as interactive tree
- Color-code by language (blue=.py, yellow=.js, green=.ts, orange=.java)
- Show file size and ⭐ badge for entry points
- Click any file → open `CodePreviewSidebar` with that file
- Filter bar: All | Source | Tests | Config | Docs
- Search input to filter by filename

### 8h. `ModulesTab.jsx` (Tab 3)
- For each module in `result.modules`:
  - Module name + color badge
  - Purpose sentence
  - Files list
  - "Depends on" and "Used by" tags
  - Click to expand → shows all functions in that module
- Render `result.dependency_graph` (Mermaid string) as a diagram below the list

### 8i. `FunctionsTab.jsx` (Tab 4)
- Group `result.definitions` by file
- For each file: show filename as section header
- For each definition: show signature + AI-generated one-line description
- Click any function → CodePreviewSidebar opens at exact line
- Filter dropdown by module
- Search input to find any function by name

### 8j. `ExecutionFlowTab.jsx` (Tab 5)
- Render `result.execution_flow` using react-markdown
- Style numbered steps with large step numbers and file references in monospace
- Show alternate flows as clickable buttons at the bottom

### 8k. `CodePreviewSidebar.jsx`
- Slide in from right when triggered
- Load file content from `result.flat_files`
- Syntax highlight with Prism.js
- Scroll to and highlight the specific function line
- Copy button, close (X) button

### 8l. `ChatBox.jsx`
- Always visible at bottom of Dashboard
- Input: "Ask anything about this codebase..."
- On send: call `sendChat(question, result.repo_map, chatHistory)`
- Show chat bubbles above the input
- User messages right-aligned, AI answers left-aligned with monospace for code

---

## Phase 9 — Polish & Demo Prep

1. Add loading animation between tab switches
2. Pre-cache the FastAPI repo analysis (run once, save to `demo_cache.json`, serve instantly)
3. Add a "Copy" button to all text-heavy panels
4. Handle all error states from DESIGN.md with friendly UI messages
5. Confirm `start.sh` works with a single command on a fresh terminal
6. Final end-to-end test with 3 repos: Python, JavaScript, Java

---

## LLM Prompts Summary

| Function | Model | Parallel? | Output |
|---|---|---|---|
| `generate_summary` | gemini-2.0-flash | ✅ Yes | Markdown (4 sections) |
| `generate_module_descriptions` | gemini-2.0-flash | ✅ Yes | JSON dict |
| `generate_function_descriptions` | gemini-2.0-flash | ✅ Yes (batched) | JSON dict |
| `generate_execution_flow` | gemini-2.0-flash | ✅ Yes | Markdown (numbered) |
| `chat` | gemini-2.0-flash | On demand | Plain text |

---

## Performance Budget

| Step | Target |
|---|---|
| GitHub clone (depth=1) | < 20s |
| tree-sitter parsing | < 10s |
| Repo map generation | < 5s |
| Dependency graph | < 3s |
| All LLM calls (parallel) | < 35s |
| Frontend render | < 2s |
| **Total end-to-end** | **< 75 seconds** |
