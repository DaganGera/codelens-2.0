# ANTIGRAVITY BUILD PROMPT — CodeLens
# Copy and paste this entire prompt into Antigravity's Agent Manager to start the build.

---

## MASTER PROMPT (Paste This First — One Time Only)

```
You are building a web application called CodeLens for a hackathon.

FIRST — read ALL of these files before writing a single line of code:
1. problem_statement.pdf       ← The hackathon brief. This is your north star.
2. PRD.md                      ← What to build and why
3. DESIGN.md                   ← All 5 tabs, UI layout, color system
4. TECHSTACK.md                ← Every tool, library, and free API to use
5. IMPLEMENTATION.md           ← Exact phase-by-phase build instructions

KEY DECISIONS (do not deviate from these):
- Backend: Python FastAPI
- Frontend: React 18 + Vite + Tailwind CSS
- Parser: tree-sitter (study reference-repos/aider/aider/grep_ast.py first)
- Repo Map: Adapted from reference-repos/aider/aider/repomap.py (study it carefully)
- LLM / AI Brain: Google Gemini 2.0 Flash — FREE API (key is in .env as GEMINI_API_KEY)
- Diagrams: Mermaid.js via CDN
- File Visualization: D3.js via CDN
- NO paid APIs. NO Claude API. NO OpenAI API.

THE OUTPUT (what CodeLens must produce for any GitHub repo or ZIP):
5 tabs that together explain any codebase to a developer with zero prior context:
  Tab 1 — Summary      : Structured paragraphs (what it does, how structured, entry points, start here)
  Tab 2 — File Tree    : Interactive annotated file tree (color-coded, filterable, click to preview)
  Tab 3 — Modules      : Logical module groups with purpose, dependencies, and Mermaid dependency graph
  Tab 4 — Functions    : Every function/class with plain-English one-line description, click to view code
  Tab 5 — Execution Flow: Step-by-step numbered trace of how the system actually runs
  Bottom — AI Chat     : Ask anything about the codebase (uses Gemini + full repo map as context)

APPROACH:
- Build milestone by milestone. Do NOT build everything at once.
- After each milestone, STOP and wait for my verification signal ("✅ PROCEED" or "🔧 FIX: [issue]")
- If I say "🔧 FIX:", fix only what I describe, then show me the result again
- If I say "✅ PROCEED", move to the next milestone immediately

WORKING DIRECTORY: codelens/ (create this folder if it doesn't exist)

You may now confirm you have read all 5 documents, then wait for me to say "START MILESTONE 1".
```

---
---

## MILESTONE 1 — Project Scaffold

### Paste This When Ready to Start:

```
START MILESTONE 1 — Project Scaffold

Create the complete folder structure and empty files for the project.
Then install all dependencies. Then start both servers.

Folder structure to create (from IMPLEMENTATION.md):

codelens/
├── backend/
│   ├── main.py
│   ├── ingestion.py
│   ├── parser.py
│   ├── repomap.py
│   ├── llm.py
│   ├── graph.py
│   ├── models.py
│   └── utils.py
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── api.js
│       └── components/
│           ├── LandingPage.jsx
│           ├── LoadingScreen.jsx
│           ├── Dashboard.jsx
│           ├── tabs/
│           │   ├── SummaryTab.jsx
│           │   ├── FileTreeTab.jsx
│           │   ├── ModulesTab.jsx
│           │   ├── FunctionsTab.jsx
│           │   └── ExecutionFlowTab.jsx
│           ├── CodePreviewSidebar.jsx
│           └── ChatBox.jsx
├── .env
├── requirements.txt
└── start.sh

Steps:
1. Create all folders and placeholder files
2. Write requirements.txt with ALL dependencies from TECHSTACK.md
3. Write package.json with ALL dependencies from TECHSTACK.md
4. Write vite.config.js — proxy /api requests to http://localhost:8000
5. Write tailwind.config.js and postcss.config.js
6. Write a minimal main.py with one endpoint: GET /api/health → returns {"status": "ok", "version": "1.0"}
7. Write a minimal App.jsx that renders: <h1>CodeLens is running</h1> with background color #0D1117 and text color #E6EDF3
8. Write start.sh to start both backend and frontend with one command
9. Run: pip install -r requirements.txt (in backend/)
10. Run: npm install (in frontend/)
11. Start both servers

STOP after both servers are running. Show me:
- The terminal output confirming both servers started
- The browser preview showing "CodeLens is running"
- Confirm localhost:8000/api/health returns {"status":"ok"}

Wait for my verification before proceeding.
```

### ✅ Verification Gate 1 — What to Check:
- Browser shows "CodeLens is running" on dark background
- `/api/health` returns 200 with `{"status":"ok"}`
- No errors in backend or frontend terminals
- All folders and files exist

### Signal to Continue: Type `✅ PROCEED` in Antigravity chat

---
---

## MILESTONE 2 — Ingestion Module

### Paste This After Milestone 1 is Verified:

```
START MILESTONE 2 — Ingestion Module

Build backend/ingestion.py and wire it into main.py.

Requirements:
1. ingest_github(url: str) → dict
   - Validate the URL matches github.com/{org}/{repo} pattern
   - Shallow clone using GitPython with depth=1 (fastest — not a full clone)
   - Clone into /tmp/codelens/{8-char-uuid}/
   - Timeout: 60 seconds max
   - Return: { "job_id": str, "local_path": str, "repo_name": str, "error": None }
   - On failure: return { "error": "description of what went wrong" }

2. ingest_zip(file_bytes: bytes, filename: str) → dict
   - Write bytes to a temp file
   - Extract with zipfile.ZipFile into /tmp/codelens/{8-char-uuid}/
   - Handle single-folder ZIPs (unwrap the outer folder)
   - Return: { "job_id": str, "local_path": str, "repo_name": str, "error": None }

3. schedule_cleanup(path: str, minutes: int = 10)
   - Delete the temp folder after N minutes using threading.Timer

4. Add to main.py:
   POST /api/analyze/url   body: { "url": "https://github.com/..." }
   POST /api/analyze/zip   body: multipart file upload
   Both currently return: { "status": "ingested", "job_id": "...", "repo_name": "..." }
   (Full analysis will be added in later milestones)

STOP after building. Test it by:
- Calling POST /api/analyze/url with { "url": "https://github.com/fastapi/fastapi" }
- Show me the response and confirm the repo cloned into /tmp/codelens/

Wait for my verification before proceeding.
```

### ✅ Verification Gate 2 — What to Check:
- POST to `/api/analyze/url` with FastAPI GitHub URL returns `{"status":"ingested","repo_name":"fastapi"}`
- No timeout errors
- Repo appears cloned in `/tmp/codelens/`
- Bad URL returns a clean error message (not a Python stack trace)

### Signal to Continue: Type `✅ PROCEED`

---
---

## MILESTONE 3 — Parser Module

### Paste This After Milestone 2 is Verified:

```
START MILESTONE 3 — Parser Module

Build backend/parser.py using tree-sitter.

IMPORTANT: Before writing any code, read:
  reference-repos/aider/aider/grep_ast.py
  Study how aider uses tree-sitter to walk ASTs and extract definitions.

Requirements for parse_codebase(root_path: str) → ParsedRepo:

1. Walk the directory tree using pathlib.Path.rglob
   ALWAYS skip: .git, node_modules, __pycache__, dist, build, .venv, vendor, *.min.js, *.lock, *.sum

2. Language detection by extension:
   .py → python | .js → javascript | .ts/.tsx → typescript | .java → java | .go → go
   Ignore: images, fonts, binaries, lock files

3. For each source file, use tree-sitter to extract:
   - All class definitions: name, line number, docstring (first comment if any)
   - All function/method definitions: name, parameters, line number
   - All import statements (what is imported from where)

4. Entry point detection — flag any file named:
   main.py, app.py, server.py, index.js, index.ts, manage.py,
   __main__.py, Application.java, main.go, app.js, server.js

5. Build file_tree as nested dict:
   { "name": "src", "type": "directory", "children": [
     { "name": "main.py", "type": "file", "language": "python", "size": 2048, "is_entry": true }
   ]}

6. Build flat_files as list:
   [{ "path": "src/main.py", "language": "python", "size_bytes": 2048,
      "line_count": 120, "is_entry_point": true, "content": "...full file content..." }]

7. Group files into logical modules by folder name

8. Build stats: { total_files, total_lines, primary_language, language_breakdown }

9. Define ParsedRepo in models.py with all these fields as Pydantic model

STOP after building. Test by:
- Parsing the already-cloned FastAPI repo from Milestone 2
- Print a summary: how many files found, how many definitions extracted, which entry points detected
- Show me the output

Wait for my verification before proceeding.
```

### ✅ Verification Gate 3 — What to Check:
- 25+ files detected in FastAPI repo
- Entry point detected (`fastapi/applications.py` or `fastapi/__init__.py`)
- 50+ function/class definitions extracted
- `file_tree` is a valid nested structure
- No crashes on `.py` files with complex syntax

### Signal to Continue: Type `✅ PROCEED`

---
---

## MILESTONE 4 — Repo Map Generator

### Paste This After Milestone 3 is Verified:

```
START MILESTONE 4 — Repo Map Generator

Build backend/repomap.py adapted from aider's implementation.

IMPORTANT: Before writing any code, read:
  reference-repos/aider/aider/repomap.py
  Understand: how it ranks files, how it formats the compact text output,
  how it stays within a token budget. We adapt the ALGORITHM, not the full app.

Requirements for build_repo_map(parsed: ParsedRepo, max_tokens: int = 8000) → str:

1. Score and rank every file:
   - Entry points: score = 100 (always include first)
   - Files imported by N other files: score += N * 10
   - Files with many definitions: score += definition_count * 5
   - Test files (test_*.py, *.test.js): score -= 20
   - Config/lock/doc files: score = 0 (exclude entirely)

2. Format the output as readable text (not JSON):

   Entry Points:
     fastapi/applications.py

   fastapi/applications.py (app initialization):
     class FastAPI(Starlette)
       def __init__(self, *, debug, routes, title, description)
       def openapi(self) -> dict
       def setup(self) -> None

   fastapi/routing.py (URL routing):
     class APIRouter
       def add_api_route(path, endpoint, *, methods)
       def include_router(router, *, prefix, tags)

   Dependencies:
     fastapi/applications.py → fastapi/routing.py
     fastapi/routing.py → fastapi/dependencies/utils.py

   Stats: 31 files | 8,420 lines | Primary: Python

3. Count tokens (approx: 1 token = 4 characters)
   If output exceeds max_tokens, drop lowest-scored files until it fits

4. The repo map is the MOST IMPORTANT input to the LLM.
   It must be compact enough to stay in the Gemini context window
   but detailed enough to capture the full system structure.

STOP after building. Test by:
- Generating the repo map for the FastAPI repo
- Print the full output
- Print the token count estimate
- Confirm it's under 8000 tokens

Wait for my verification before proceeding.
```

### ✅ Verification Gate 4 — What to Check:
- Output is readable plain text (not JSON, not raw Python objects)
- Entry points listed first
- Classes and functions shown with signatures
- Dependencies section shows actual import relationships
- Total token estimate < 8000
- The output actually makes sense — a human should understand the system from reading it

### Signal to Continue: Type `✅ PROCEED`

---
---

## MILESTONE 5 — LLM Module (Gemini 2.0 Flash — Free)

### Paste This After Milestone 4 is Verified:

```
START MILESTONE 5 — LLM Module (Gemini 2.0 Flash)

Build backend/llm.py using the Google Gemini 2.0 Flash API (FREE tier).

Setup:
  import google.generativeai as genai
  genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
  model = genai.GenerativeModel("gemini-2.0-flash")

Build these 5 async functions:

---

FUNCTION 1: generate_summary(repo_map, repo_name, stats) → str
Returns structured markdown for Tab 1.

Use this exact prompt:
"""
You are a senior developer helping a new team member understand a codebase.
Given the repo map below for "{repo_name}", write a concise structured summary in markdown.

Use EXACTLY these 4 sections with these exact headers:
## 🎯 What This Project Does
(2-3 sentences — what problem it solves, in plain English)

## 🏗️ How It Is Structured
(2-3 sentences about the main layers and how they are organized)

## 🚪 Entry Points
(Bullet list — each entry point file with one sentence explaining why it is the front door)

## 📍 Start Here (New Developer Guide)
(Numbered list — top 3 files to read first with one sentence explaining WHY each one matters)

Rules: Be specific to THIS codebase. Use actual file names from the repo map. Do not be generic.

Repo Map:
{repo_map}
"""

---

FUNCTION 2: generate_module_descriptions(repo_map, modules) → dict
Returns JSON for Tab 3.

Use this exact prompt:
"""
Given this codebase repo map, describe each logical module group.
For each module, return a JSON object.

Respond ONLY with a valid JSON object in this exact format:
{
  "module_name": {
    "purpose": "one sentence — what this module does",
    "key_responsibility": "the single most important thing this module handles",
    "depends_on": ["list", "of", "other", "modules", "it", "imports"],
    "used_by": ["list", "of", "modules", "that", "import", "this", "one"]
  }
}

No markdown. No explanation. Only the JSON object.

Modules to describe: {module_list}

Repo Map:
{repo_map}
"""

---

FUNCTION 3: generate_function_descriptions(repo_map, definitions) → dict
Returns JSON for Tab 4. Process in batches of 25 functions per call.

Use this exact prompt:
"""
For each function and class listed below, write a single plain-English sentence
describing what it does. Be specific to this codebase — not generic.

Respond ONLY with a valid JSON object:
{ "filename::FunctionName": "one plain-English sentence describing what it does" }

No markdown. No extra text. Only the JSON object.

Functions:
{batch_of_definitions}

Context — Repo Map:
{repo_map}
"""

---

FUNCTION 4: generate_execution_flow(repo_map, entry_points) → str
Returns markdown for Tab 5.

Use this exact prompt:
"""
Given this codebase, describe step-by-step exactly how the system executes —
trace what happens from the moment it starts or receives its first request.

Format as a numbered list. For each step:
- Line 1: plain English description of what happens
- Line 2: the specific file and function in backticks like `filename.py → function_name()`
- Keep each step focused and under 2 lines

After the main flow, add a section:
## Alternate Flows
List 2-3 other important flows in the system (e.g. error handling, background jobs, auth)
with a one-sentence description of each.

Do not be generic. Use actual file names and function names from the repo map.

Entry Points: {entry_points}

Repo Map:
{repo_map}
"""

---

FUNCTION 5: chat(question, repo_map, history) → str
Multi-turn Q&A about the codebase.

Use this exact prompt structure:
System: "You are a helpful expert on this specific codebase. Answer questions using
         the repo map as your source of truth. Be concise and specific.
         Always reference actual file names and function names when relevant.
         Repo Map: {repo_map}"
History: {chat_history as alternating user/model turns}
User: {question}

---

FUNCTION 6: analyze_all(repo_map, parsed, repo_name) → AnalysisResult
Run functions 1, 2, 3, and 4 IN PARALLEL using asyncio.gather():

  summary, module_descs, func_descs, exec_flow = await asyncio.gather(
      generate_summary(repo_map, repo_name, parsed.stats),
      generate_module_descriptions(repo_map, parsed.modules),
      generate_function_descriptions(repo_map, parsed.definitions),
      generate_execution_flow(repo_map, parsed.entry_points)
  )

---

STOP after building. Test by:
- Running analyze_all() on the FastAPI repo map from Milestone 4
- Print all 4 outputs
- Print total time taken
- Confirm all outputs are populated and sensible

Wait for my verification before proceeding.
```

### ✅ Verification Gate 5 — What to Check:
- Summary has all 4 sections with actual FastAPI file names (not generic placeholders)
- Module descriptions JSON is valid and parseable
- Function descriptions mention real function names from FastAPI
- Execution flow has numbered steps with actual file references
- All 4 ran in parallel — total time < 35 seconds
- No API errors (if rate limited, add `asyncio.sleep(1)` between batch calls)

### Signal to Continue: Type `✅ PROCEED`

---
---

## MILESTONE 6 — Dependency Graph + Full API Wiring

### Paste This After Milestone 5 is Verified:

```
START MILESTONE 6 — Dependency Graph + Full API Wiring

PART A — Build backend/graph.py:

Build build_dependency_graph(imports: list) → str
- Use networkx to create a directed graph
- Nodes = files, edges = import relationships
- Output a valid Mermaid flowchart string in this format:
    graph TD
        A[applications.py] --> B[routing.py]
        B --> C[dependencies/utils.py]
        B --> D[params.py]
- Node labels: use just the filename (not full path) for readability
- Limit to 20 nodes max — if more, keep only the most connected files
- Return the Mermaid string

---

PART B — Update backend/main.py with the FULL analyze endpoint:

POST /api/analyze
Body: { "url": "https://github.com/..." }  OR  multipart ZIP file

Pipeline inside the endpoint:
  Step 1: ingest (clone or unzip) → get local_path
  Step 2: parse with parser.py → get ParsedRepo
  Step 3: build_repo_map() → get repo_map string
  Step 4: build_dependency_graph() → get mermaid_graph string
  Step 5: analyze_all() with LLM → get AnalysisResult
  Step 6: Return the complete response

Full response schema (define in models.py as AnalysisResult):
{
  "repo_name": str,
  "primary_language": str,
  "stats": { "total_files": int, "total_lines": int, "language_breakdown": dict },
  "summary": str,              // Tab 1 — markdown
  "file_tree": list,           // Tab 2 — nested dict for D3/tree rendering
  "flat_files": list,          // Tab 2 — flat list with content for code preview
  "modules": list,             // Tab 3 — module groups
  "module_descriptions": dict, // Tab 3 — AI descriptions per module
  "dependency_graph": str,     // Tab 3 — Mermaid string
  "definitions": list,         // Tab 4 — all functions/classes
  "function_descriptions": dict, // Tab 4 — AI one-liners per function
  "execution_flow": str,       // Tab 5 — markdown
  "entry_points": list,        // Used by multiple tabs
  "repo_map": str              // Kept for chat context
}

Also update POST /api/chat:
Body: { "question": str, "repo_map": str, "history": list }
Response: { "answer": str }

STOP after building. Full end-to-end test:
- POST /api/analyze with https://github.com/fastapi/fastapi
- Print the full JSON response (all fields)
- Confirm every field is populated (not null, not empty)
- Print total time taken for the full analysis

Wait for my verification before proceeding.
```

### ✅ Verification Gate 6 — What to Check:
- All 12 fields in the response are populated
- `dependency_graph` is a valid Mermaid string starting with `graph TD`
- `flat_files` includes actual file content (needed for code preview)
- `function_descriptions` has entries for at least 20+ functions
- Total end-to-end time < 75 seconds
- POST `/api/chat` with a question returns a sensible answer

### Signal to Continue: Type `✅ PROCEED`

---
---

## MILESTONE 7 — Frontend: Landing Page + Loading Screen

### Paste This After Milestone 6 is Verified:

```
START MILESTONE 7 — Frontend: Landing Page + Loading Screen

Build the first two screens of the frontend.

DESIGN RULES (from DESIGN.md):
- Background: #0D1117
- Surface (cards/panels): #161B22
- Borders: #30363D
- Accent Blue: #58A6FF (buttons, links)
- Accent Green: #3FB950 (success, checkmarks)
- Text Primary: #E6EDF3
- Text Secondary: #8B949E
- Monospace font: JetBrains Mono (Google Fonts CDN)
- UI font: Inter (Google Fonts CDN)
Add both fonts to index.html via Google Fonts CDN links.

---

COMPONENT 1 — LandingPage.jsx:
- Full viewport height, dark background #0D1117, centered content
- Logo: "🔭 CodeLens" — JetBrains Mono, large, color #E6EDF3
- Tagline below: "Understand any codebase — module by module, function by function"
  Text secondary color, slightly smaller
- Toggle bar: two buttons — "GitHub URL" and "Upload ZIP"
  Active tab: background #58A6FF, text white
  Inactive: background #161B22, border #30363D
- When "GitHub URL" selected: show text input with placeholder
  "https://github.com/org/repo"
  Width: 500px, background #161B22, border #30363D, text #E6EDF3, rounded corners
- When "Upload ZIP" selected: show file drop zone
  Dashed border #30363D, text "Drop ZIP file here or click to browse"
- Analyze button below input:
  Background #58A6FF, text white, full width of input, bold text "Analyze Codebase →"
  Hover: slightly brighter blue
- Language support row below button (small badges):
  Python | JavaScript | TypeScript | Java | Go
  Each badge: background #161B22, border #30363D, text #8B949E, rounded

---

COMPONENT 2 — LoadingScreen.jsx:
- Same dark background, centered content
- "🔭 CodeLens" logo at top
- Repo name shown below logo (e.g. "fastapi/fastapi")
- 5 status steps shown sequentially (each step appears with animation as it completes):
  Step 1: "Cloning repository..."
  Step 2: "Scanning files and folders..."
  Step 3: "Extracting modules and functions..."
  Step 4: "Building dependency graph..."
  Step 5: "AI generating insights..."
- Each step starts with ⏳ spinner while active, changes to ✅ when done
- Thin progress bar at bottom that fills as steps complete
- Steps should animate in one at a time with a 500ms delay between each

---

COMPONENT 3 — App.jsx (state machine):
Three states: 'landing', 'loading', 'dashboard'
- 'landing': render <LandingPage />
  On submit (URL or ZIP): call api.js → switch to 'loading'
- 'loading': render <LoadingScreen />
  When API returns: switch to 'dashboard' with result data
- 'dashboard': render <Dashboard result={result} /> (placeholder for now)

---

COMPONENT 4 — api.js:
export async function analyzeRepo(url) {
  // POST /api/analyze with body { url }
  // Return the full AnalysisResult JSON
}
export async function analyzeZip(file) {
  // POST /api/analyze with FormData (file upload)
  // Return the full AnalysisResult JSON
}
export async function sendChat(question, repoMap, history) {
  // POST /api/chat
  // Return { answer: string }
}

STOP after building. Show me:
- Landing page screenshot with both GitHub URL and ZIP upload states
- Confirm the Analyze button triggers the loading screen
- Confirm the loading screen shows animated steps
- Confirm App.jsx state transitions work (landing → loading → shows "dashboard placeholder")

Wait for my verification before proceeding.
```

### ✅ Verification Gate 7 — What to Check:
- Landing page looks professional and dark-themed
- Both toggle states (URL / ZIP) render correctly
- Clicking Analyze actually calls the backend and shows loading screen
- Loading steps animate one by one with checkmarks
- No layout breaks or styling issues
- Fonts loaded (Inter for text, JetBrains Mono for logo)

### Signal to Continue: Type `✅ PROCEED`

---
---

## MILESTONE 8 — Frontend: Dashboard Shell + Tab 1 (Summary)

### Paste This After Milestone 7 is Verified:

```
START MILESTONE 8 — Dashboard Shell + Summary Tab

Build the Dashboard layout and the first tab.

---

COMPONENT: Dashboard.jsx
- Full viewport layout (no scrolling on the outer shell)
- TOP BAR (height: 52px, background #161B22, border-bottom #30363D):
  Left: "🔭 CodeLens" logo (monospace, small)
  Center: repo name + language badge (e.g. "fastapi/fastapi" + "Python" pill in blue)
         + stats (e.g. "45 files · 8.2k lines")
  Right: "Analyze New Repo" button → resets App state to 'landing'

- TAB BAR (below top bar, background #161B22, border-bottom #30363D):
  5 tabs: "Summary" | "File Tree" | "Modules" | "Functions" | "Execution Flow"
  Active tab: bottom border in #58A6FF, text white
  Inactive: text #8B949E, hover brightens text

- MAIN CONTENT AREA (fills remaining viewport height, overflow-y: auto per tab):
  Render the active tab component

- RIGHT SIDEBAR (CodePreviewSidebar): hidden by default, slides in from right when triggered
  Width: 40% of viewport, background #0D1117, border-left #30363D

- BOTTOM CHAT BAR (fixed at bottom, always visible):
  Height: 56px, background #161B22, border-top #30363D
  Input: full width minus padding, placeholder "Ask anything about this codebase..."
  Send button: #58A6FF
  Clicking send opens a chat panel above the bar (collapsible)

---

COMPONENT: SummaryTab.jsx (Tab 1)
Receives: result.summary (markdown string)

- Render the markdown using react-markdown
- Styled markdown:
  h2 headings: color #58A6FF, font Inter bold, border-bottom #30363D, padding-bottom 8px
  Bullet lists: clean, no default browser styling, indent 16px
  Bold text: color #E6EDF3
  All text: color #E6EDF3, Inter font, line-height 1.7
- Padding: 32px on all sides
- Max width: 800px, centered
- "Copy Summary" button (top right of panel): copies result.summary to clipboard
  Button style: small, background #161B22, border #30363D, text #8B949E
  On copy: button text changes to "✅ Copied!" for 2 seconds

STOP after building. Full end-to-end test:
- Run analysis on https://github.com/fastapi/fastapi
- Show me the full dashboard with the Summary tab open
- Confirm: top bar shows repo name and stats
- Confirm: 5 tabs are visible and clickable
- Confirm: Summary tab renders the markdown with 4 sections styled correctly
- Confirm: Copy button works
- Confirm: Chat bar is visible at the bottom

Wait for my verification before proceeding.
```

### ✅ Verification Gate 8 — What to Check:
- Dashboard top bar shows repo name, language badge, and stats
- All 5 tabs visible and tab switching works
- Summary tab renders styled markdown (NOT raw markdown text)
- The 4 sections (🎯 🏗️ 🚪 📍) are visible with real FastAPI content
- Copy button works
- Chat bar fixed at bottom, doesn't overlap content

### Signal to Continue: Type `✅ PROCEED`

---
---

## MILESTONE 9 — Frontend: File Tree Tab + Modules Tab

### Paste This After Milestone 8 is Verified:

```
START MILESTONE 9 — File Tree Tab + Modules Tab

---

COMPONENT: FileTreeTab.jsx (Tab 2)
Receives: result.file_tree (nested), result.flat_files, result.entry_points

Layout: two-column
- Left (30%): filter + search bar
  Filter buttons: All | Source | Tests | Config | Docs
  Search input: "Search files..." filters the tree in real-time
- Right (70%): the file tree

File tree rendering:
- Render as an expandable tree (folders start expanded one level, deeper levels collapsed)
- Folder row: folder icon + name + file count badge, clickable to expand/collapse
- File row: indented, colored icon by language:
    .py → blue circle  .js → yellow circle  .ts → green circle  .java → orange circle
    other → gray circle
  Show: filename | file size (e.g. "8.4kb") | line count
  Entry point files: show ⭐ badge before the filename
- Click any file → trigger CodePreviewSidebar to open with that file's content
- Hover state: background #1c2128

---

COMPONENT: ModulesTab.jsx (Tab 3)
Receives: result.modules, result.module_descriptions, result.dependency_graph

Layout: two sections stacked vertically

TOP SECTION — Module Cards:
For each module in result.modules:
  Card (background #161B22, border #30363D, rounded, padding 16px, margin-bottom 12px):
  - Header row: colored dot (assign a color per module) + module name (bold, #E6EDF3)
  - Purpose line: result.module_descriptions[module_name].purpose (text #8B949E)
  - Files row: small file badges (background #0D1117, border #30363D) for each file in module
  - Tags row: 
      "Depends on: auth, database" (orange badges)
      "Used by: routes, app" (blue badges)
  - Click card → expand it to show a list of all functions in that module
    (function name in monospace + its one-line description from result.function_descriptions)

BOTTOM SECTION — Dependency Graph:
- Section header: "Dependency Graph" in #8B949E
- Render result.dependency_graph as a Mermaid.js diagram
- Initialize Mermaid after component mounts:
    import mermaid from 'mermaid'
    mermaid.initialize({ theme: 'dark', background: 'transparent' })
    then call mermaid.render() with the diagram string
- If Mermaid fails to render: show the raw graph string in a <pre> block as fallback

STOP after building. Show me:
- File Tree tab: correct colors, entry point badge, click opens code preview
- Modules tab: module cards rendered, dependency graph rendered as visual diagram
- Confirm clicking a file opens CodePreviewSidebar (even if sidebar content is basic for now)

Wait for my verification before proceeding.
```

### ✅ Verification Gate 9 — What to Check:
- File tree is color-coded by language
- Entry point files have ⭐ badge
- Clicking a file triggers the sidebar (even if basic)
- Module cards show with purpose description from AI output
- Mermaid dependency diagram renders visually (not as raw text)
- Filter buttons (All/Source/Tests/etc.) actually filter the tree

### Signal to Continue: Type `✅ PROCEED`

---
---

## MILESTONE 10 — Frontend: Functions Tab + Execution Flow Tab + Code Preview Sidebar

### Paste This After Milestone 9 is Verified:

```
START MILESTONE 10 — Functions Tab + Execution Flow Tab + Code Preview Sidebar

---

COMPONENT: FunctionsTab.jsx (Tab 4)
Receives: result.definitions, result.function_descriptions, result.flat_files

Layout:
- Top bar: module filter dropdown (All Modules + each module name) + search input
- Main content: grouped by file

For each file that has definitions:
  File header (sticky): filename in monospace (#58A6FF) + full path in small text (#8B949E)
  
  For each definition in that file:
    Row (padding 12px, border-bottom #30363D, hover background #1c2128):
    - Left: function/class signature in JetBrains Mono (#3FB950 for functions, #D29922 for classes)
      Format: functionName(param1, param2) for functions
              class ClassName for classes
    - Right: one-line description from result.function_descriptions[file::name]
      If no AI description available: show "(no description)" in #8B949E
    - Click anywhere on the row → open CodePreviewSidebar at that exact file + line number

---

COMPONENT: ExecutionFlowTab.jsx (Tab 5)
Receives: result.execution_flow (markdown string)

- Render using react-markdown
- Style numbered list items specially:
    Step number: large (24px), bold, color #58A6FF, monospace
    Step text (line 1): white, normal weight
    Code references in backticks: background #161B22, color #3FB950, monospace, rounded 4px, padding 2px 6px
- "Alternate Flows" section: render as clickable buttons
    Each button: sends a new chat message like "Explain the {flow_name} flow"
- Padding: 32px, max-width 800px centered

---

COMPONENT: CodePreviewSidebar.jsx
Triggered by: clicking any file (Tab 2) or any function (Tab 4)
Props: { file: flat_file_object, highlight_line: number, onClose: fn }

- Slides in from right (CSS transform transition, 300ms)
- Width: 42% of viewport, full height, background #0D1117, border-left #30363D
- Header: filename (monospace) + close button (X) top right
- Sub-header: file path + language badge + line count
- Code display:
    Use <pre> with JetBrains Mono font
    Line numbers shown on left in #8B949E
    Syntax: apply basic color rules without a library if Prism CDN fails:
      Keywords (def, class, import, function, const, let, var): color #FF7B72
      Strings: color #A5D6FF
      Comments: color #8B949E
    If highlight_line is set: scroll that line into view + yellow background highlight on that line
- "Copy file path" button in header

STOP after building. Full end-to-end walkthrough test:
1. Run analysis on https://github.com/fastapi/fastapi
2. Open Functions tab → show me the grouped function list with AI descriptions
3. Click any function → confirm sidebar opens at the right file and line
4. Open Execution Flow tab → show me the styled numbered steps
5. Confirm code references in the flow are monospace and colored

Wait for my verification before proceeding.
```

### ✅ Verification Gate 10 — What to Check:
- Functions tab shows every function grouped by file with AI descriptions
- Clicking a function opens the code preview at the right line
- Code preview shows syntax-highlighted code with line numbers
- Execution flow has large numbered steps with styled file references
- Sidebar animates in smoothly and closes cleanly

### Signal to Continue: Type `✅ PROCEED`

---
---

## MILESTONE 11 — Chat Box + Full Integration

### Paste This After Milestone 10 is Verified:

```
START MILESTONE 11 — Chat Box + Full Integration Test

---

COMPONENT: ChatBox.jsx (builds on the bar already in Dashboard.jsx)

The chat bar at the bottom opens a full chat panel when the user types and sends.

Chat panel behavior:
- Initially hidden (only the input bar visible at the bottom)
- When user sends first message: panel slides up from the bar (height: 40% of viewport)
  Background: #161B22, border-top: #30363D
- Panel shows chat history as message bubbles:
    User messages: right-aligned, background #1f3451, text #E6EDF3, rounded, max-width 70%
    AI answers: left-aligned, background #161B22, border #30363D, text #E6EDF3, max-width 80%
    AI answers render with react-markdown (for code blocks, bold, etc.)
    Code blocks inside AI answers: background #0D1117, monospace, padding 8px, rounded
- Loading state: while waiting for Gemini response, show animated "..." bubble on left
- Panel has a collapse button (▼) to hide it back to just the bar
- Pass result.repo_map to every chat request (not the full codebase, just the map)
- Maintain chat history array in state for multi-turn context

---

FULL INTEGRATION CHECK:
After building ChatBox, run a complete end-to-end test:

Test Repo: https://github.com/fastapi/fastapi

Check every tab:
✅ Tab 1 Summary: 4 sections present, mentions actual FastAPI files, Copy works
✅ Tab 2 File Tree: color-coded, ⭐ entry points, filter works, click opens sidebar
✅ Tab 3 Modules: module cards with AI descriptions, Mermaid diagram renders
✅ Tab 4 Functions: grouped by file, AI descriptions on all functions, click opens sidebar at right line
✅ Tab 5 Execution Flow: numbered steps with file references, alternate flows shown
✅ Chat: ask "What does the routing module do?" → accurate answer mentioning routing.py
✅ Chat: ask "Where should I start if I want to add a new endpoint?" → actionable answer
✅ Code sidebar: syntax highlighted, scrolled to correct line, closes properly
✅ "Analyze New Repo" button: resets everything and shows landing page

Print total analysis time. Confirm under 90 seconds.

Wait for my verification before proceeding.
```

### ✅ Verification Gate 11 — What to Check:
- Chat sends messages and receives AI answers
- Chat maintains multi-turn context (follow-up questions work)
- AI answers use markdown formatting (code blocks render correctly)
- Every tab works end-to-end
- No console errors anywhere
- Total analysis time < 90 seconds

### Signal to Continue: Type `✅ PROCEED`

---
---

## MILESTONE 12 — Polish + Demo Prep (Final)

### Paste This After Milestone 11 is Verified:

```
START MILESTONE 12 — Final Polish + Demo Preparation

This is the last milestone. Make the app demo-ready.

1. PRE-CACHE DEMO DATA:
   - Run the full analysis on https://github.com/fastapi/fastapi
   - Save the complete JSON response to backend/demo_cache.json
   - In main.py, add a check: if the URL is exactly "https://github.com/fastapi/fastapi",
     return the cached result immediately (< 1 second) instead of re-analyzing
   - This ensures the demo loads instantly

2. LOADING SCREEN — REAL STATUS UPDATES:
   - In the backend /api/analyze endpoint, the status steps should match what's actually happening
   - In the frontend, poll GET /api/status/{job_id} every second during analysis
   - Add GET /api/status/{job_id} endpoint that returns the current step
   - LoadingScreen polls this and updates which step shows ✅

3. ERROR HANDLING — friendly UI for all cases:
   Private repo → "This repo is private. Please download and upload a ZIP file instead."
   Invalid URL → "Please enter a valid public GitHub URL (e.g. https://github.com/org/repo)"
   Repo too large → "Repository is too large (>500MB). Try a smaller repo."
   LLM timeout → "AI analysis timed out. Showing structure only — use chat to ask questions."
   All errors: show a centered card in the main area (not a browser alert, not a crash)

4. MICRO-POLISH:
   - Add a subtle fade-in animation when the dashboard first appears
   - Tab content should fade in when switching tabs (150ms opacity transition)
   - All buttons have hover states (brightness increase or background shift)
   - Scrollbars in panels: styled dark (webkit-scrollbar: background #0D1117, thumb #30363D)
   - Window title: update to "CodeLens — {repo_name}" after analysis

5. start.sh — FINAL VERSION:
   #!/bin/bash
   echo "🔭 Starting CodeLens..."
   echo "Backend → http://localhost:8000"
   echo "Frontend → http://localhost:5173"
   cd "$(dirname "$0")/codelens/backend" && uvicorn main:app --host 0.0.0.0 --port 8000 &
   cd "$(dirname "$0")/codelens/frontend" && npm run dev
   Make it executable: chmod +x start.sh

6. README.md:
   Write a clean README with:
   - What CodeLens does (2 sentences)
   - Quick start: how to get free Gemini API key + run start.sh
   - The 5 views explained in one line each
   - Screenshots/description of each tab

FINAL DEMO TEST — run this exact sequence:
1. Fresh terminal → bash start.sh
2. Open localhost:5173
3. Paste https://github.com/fastapi/fastapi → Analyze (should use cache → instant result)
4. Walk through all 5 tabs
5. Ask in chat: "Where is the main application class defined?"
6. Paste https://github.com/expressjs/express → Analyze (live analysis, confirm < 90 seconds)
7. Confirm all 5 tabs work for Express repo too

Show me the final result. The project is complete.
```

### ✅ Final Verification Gate — What to Check:
- Demo cache loads FastAPI result in < 2 seconds
- Live analysis of Express repo completes in < 90 seconds
- All 5 tabs work for both repos
- All error states show friendly messages
- `bash start.sh` works from a fresh terminal
- README.md is written and clear
- No console errors, no Python tracebacks visible to user
- The app looks professional and demo-ready

---
---

## QUICK REFERENCE — All Verification Signals

| Signal | Meaning |
|---|---|
| `✅ PROCEED` | Milestone passed — move to next |
| `🔧 FIX: [description]` | Fix this specific issue, show result again, wait |
| `🔁 REDO MILESTONE [N]` | Scrap and redo that milestone completely |
| `💬 EXPLAIN: [question]` | Explain what was built before proceeding |

## QUICK REFERENCE — All Milestone Summary

| # | Milestone | Deliverable |
|---|---|---|
| 1 | Scaffold | Both servers running, health endpoint live |
| 2 | Ingestion | GitHub clone + ZIP upload working |
| 3 | Parser | tree-sitter extracting all files, classes, functions |
| 4 | Repo Map | Compact ranked codebase summary for LLM |
| 5 | LLM Module | Gemini generating Summary, Modules, Functions, Flow |
| 6 | Full API | Single /api/analyze returning all 12 fields |
| 7 | Landing + Loading | Beautiful entry screens with animations |
| 8 | Dashboard + Tab 1 | Shell + Summary tab with styled markdown |
| 9 | Tab 2 + Tab 3 | File Tree + Modules with Mermaid diagram |
| 10 | Tab 4 + Tab 5 + Sidebar | Functions + Execution Flow + Code Preview |
| 11 | Chat + Integration | Full end-to-end working app |
| 12 | Polish + Demo | Cached demo, error handling, production-ready |
