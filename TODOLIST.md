# TODOLIST.md — CodeLens Hackathon Execution Tracker

> Hour-by-hour checklist. Paste each section into Antigravity's Agent Manager as a task.
> Check off items in real time. If something blocks you, jump to the Emergency Fallbacks at the bottom.

---

## 📋 PRE-HACKATHON — Setup (Do This Before the Clock Starts)

### Get Your Free Gemini API Key (5 mins — do this first)
- [ ] Go to **https://aistudio.google.com**
- [ ] Sign in with Google account
- [ ] Click **Get API Key → Create API key**
- [ ] Copy the key somewhere safe
- [ ] This key gives you: **1,500 free requests/day** on Gemini 2.0 Flash — plenty for the hackathon

### Create Workspace
- [ ] Create `codelens-workspace/` folder on your machine
- [ ] Create `reference-repos/` subfolder inside it

### Clone Reference Repos
```bash
cd codelens-workspace/reference-repos
git clone https://github.com/aider-ai/aider
git clone https://github.com/tree-sitter/tree-sitter
git clone https://github.com/wirelessr/codebase-analyzer-agent
git clone https://github.com/githubocto/repo-visualizer
git clone https://github.com/SpillwaveSolutions/plantuml
git clone https://github.com/BloopAI/bloop
git clone https://github.com/continuedev/continue
```
- [ ] All 7 repos cloned ✅

### Place Documents in Workspace Root
- [ ] `PRD.md` — from previous session
- [ ] `ARCHITECTURE.md` — from previous session
- [ ] `DESIGN.md` — this file set
- [ ] `TECHSTACK.md` — this file set
- [ ] `IMPLEMENTATION.md` — this file set
- [ ] `TODOLIST.md` — this file
- [ ] `problem_statement.pdf` — the hackathon brief ← **ATTACH THIS**
- [ ] `.antigravity/rules.md` — agent rules

### `.env` File
- [ ] Create `codelens/.env`:
  ```
  GEMINI_API_KEY=your_key_here
  MAX_REPO_SIZE_MB=500
  TEMP_DIR=/tmp/codelens
  CLEANUP_AFTER_MINUTES=10
  ```

### Open in Antigravity
- [ ] Open Antigravity → File → Open Folder → `codelens-workspace/`
- [ ] Confirm Antigravity reads `.antigravity/rules.md`

---

## 🕐 Hour 1 (0:00–1:00) — Scaffold + Ingestion

### Antigravity Task to Paste:
> "Read problem_statement.pdf, PRD.md, ARCHITECTURE.md, DESIGN.md, TECHSTACK.md, and IMPLEMENTATION.md. Then build Phase 1 (scaffold) and Phase 2 (ingestion) as described in IMPLEMENTATION.md. Use Gemini 2.0 Flash as the LLM (free tier). Reference repos are in reference-repos/."

### Phase 1 Checklist — Scaffold
- [ ] Full folder structure created
- [ ] `requirements.txt` written with all backend deps
- [ ] `package.json` written with all frontend deps
- [ ] `vite.config.js` proxying `/api` to port 8000
- [ ] `tailwind.config.js` configured
- [ ] Minimal `main.py` with `/api/health` endpoint
- [ ] Minimal `App.jsx` rendering placeholder text
- [ ] `pip install -r requirements.txt` — no errors
- [ ] `npm install` in frontend/ — no errors
- [ ] `start.sh` written and executable
- [ ] ✅ Backend runs: `localhost:8000/api/health` returns 200
- [ ] ✅ Frontend runs: `localhost:5173` shows content

### Phase 2 Checklist — Ingestion
- [ ] `ingestion.py` built with `ingest_github()` and `ingest_zip()`
- [ ] GitHub URL validation works (rejects bad URLs)
- [ ] Shallow clone (`depth=1`) working — faster than full clone
- [ ] ZIP file extraction working
- [ ] Cleanup function schedules deletion after 10 mins
- [ ] ✅ Test: clone `https://github.com/fastapi/fastapi` → appears in `/tmp/codelens/`

---

## 🕑 Hour 2 (1:00–2:00) — Parser + Repo Map

### Antigravity Task to Paste:
> "Build Phase 3 (parser) and Phase 4 (repo map generator) from IMPLEMENTATION.md. For the parser, use tree-sitter and study reference-repos/aider/aider/grep_ast.py first. For the repo map, study reference-repos/aider/aider/repomap.py and adapt its ranking algorithm."

### Phase 3 Checklist — Parser
- [ ] `parser.py` walks directory tree
- [ ] Skips: `.git`, `node_modules`, `__pycache__`, `dist`, `build`, `.venv`, `*.lock`
- [ ] Detects language by file extension
- [ ] tree-sitter extracts: class names, function names, line numbers, docstrings
- [ ] Import relationships extracted per file
- [ ] Entry points detected (`main.py`, `app.py`, `index.js`, etc.)
- [ ] Logical module grouping by folder/naming patterns
- [ ] `file_tree` built as nested dict for D3
- [ ] `flat_files` built as flat list with metadata
- [ ] Stats calculated (total files, lines, language breakdown)
- [ ] ✅ Test: parse FastAPI repo → 30+ definitions, entry point detected

### Phase 4 Checklist — Repo Map
- [ ] `repomap.py` built with file ranking algorithm
- [ ] Entry points ranked highest priority
- [ ] Most-imported files ranked higher
- [ ] Test files deprioritized
- [ ] Config/lock files excluded
- [ ] Output stays under 8000 tokens
- [ ] Output is human-readable text
- [ ] ✅ Test: run on FastAPI → compact readable output showing key modules

---

## 🕒 Hour 3 (2:00–3:00) — LLM Module + Graph + API Wiring

### Antigravity Task to Paste:
> "Build Phase 5 (LLM module with Gemini 2.0 Flash), Phase 6 (dependency graph), and Phase 7 (FastAPI wiring) from IMPLEMENTATION.md. The LLM key is in .env as GEMINI_API_KEY. Run all 4 LLM calls in parallel using asyncio.gather()."

### Phase 5 Checklist — LLM Module
- [ ] `llm.py` using `google-generativeai` SDK with `gemini-2.0-flash`
- [ ] API key loaded from `.env`
- [ ] `generate_summary()` → returns 4-section markdown
- [ ] `generate_module_descriptions()` → returns JSON dict
- [ ] `generate_function_descriptions()` → returns JSON dict (batched)
- [ ] `generate_execution_flow()` → returns numbered markdown
- [ ] `chat()` → multi-turn with history
- [ ] `analyze_all()` runs all 4 in parallel with `asyncio.gather()`
- [ ] ✅ Test: run on FastAPI repo map → all 4 outputs populated, <35 seconds

### Phase 6 Checklist — Dependency Graph
- [ ] `graph.py` builds directed graph with networkx
- [ ] Nodes = files, edges = import relationships
- [ ] Outputs valid Mermaid `graph TD` string
- [ ] ✅ Test: FastAPI graph shows routing.py → dependencies/utils.py relationship

### Phase 7 Checklist — API Wiring
- [ ] `main.py` imports and wires all modules
- [ ] `POST /api/analyze` endpoint: ingest → parse → repomap → graph → llm → return
- [ ] `POST /api/chat` endpoint working
- [ ] CORS configured for `localhost:5173`
- [ ] All response fields match `AnalysisResult` schema
- [ ] Error handling: returns clean JSON error not Python stack traces
- [ ] ✅ Full test: POST `/api/analyze` with FastAPI URL → all fields in response JSON

---

## 🕓 Hour 4 (3:00–4:00) — Frontend (All 5 Tabs)

### Antigravity Task to Paste:
> "Build Phase 8 (all frontend components) from IMPLEMENTATION.md. Build in the order listed: api.js → App.jsx → LandingPage → LoadingScreen → Dashboard → SummaryTab → FileTreeTab → ModulesTab → FunctionsTab → ExecutionFlowTab → CodePreviewSidebar → ChatBox. Dark theme: background #0D1117, surface #161B22, accent blue #58A6FF."

### Core Components
- [ ] `api.js` — analyzeRepo, analyzeZip, sendChat functions
- [ ] `App.jsx` — state machine: landing → loading → dashboard
- [ ] `LandingPage.jsx` — URL input + ZIP toggle + Analyze button
- [ ] `LoadingScreen.jsx` — sequential animated status steps

### Dashboard + Tabs
- [ ] `Dashboard.jsx` — 5-tab layout + sidebar slot + chat slot
- [ ] **Tab 1** `SummaryTab.jsx` — react-markdown renders 4 sections + Copy button
- [ ] **Tab 2** `FileTreeTab.jsx` — interactive tree, color-coded, filter bar, click to preview
- [ ] **Tab 3** `ModulesTab.jsx` — module cards with purpose/deps + Mermaid dependency diagram
- [ ] **Tab 4** `FunctionsTab.jsx` — grouped by file, signature + description, click to preview
- [ ] **Tab 5** `ExecutionFlowTab.jsx` — numbered steps, monospace file refs, alternate flows

### Supporting Components
- [ ] `CodePreviewSidebar.jsx` — slide-in right panel, syntax highlighted, scroll to function
- [ ] `ChatBox.jsx` — always at bottom, chat bubbles, calls /api/chat

### UI Polish
- [ ] Dark theme consistent across all tabs
- [ ] JetBrains Mono for all code/file names/function signatures
- [ ] Inter for all headings and descriptions
- [ ] Active tab visually distinct from inactive tabs

---

## 🕔 Hour 5 (4:00–5:00) — Integration Testing + Bug Fixes

### Antigravity Task to Paste (when bugs found):
> "Run end-to-end tests with these 3 repos: (1) https://github.com/fastapi/fastapi (Python), (2) https://github.com/expressjs/express (JavaScript), (3) upload a sample Java ZIP. Fix any bugs found. Check performance — total analysis must complete under 90 seconds."

### Test 1 — Python Repo (FastAPI)
- [ ] Clones successfully
- [ ] Tab 1: Summary has all 4 sections, mentions actual FastAPI files
- [ ] Tab 2: File tree shows correct structure, entry point has ⭐
- [ ] Tab 3: Modules grouped correctly, Mermaid diagram renders
- [ ] Tab 4: Functions show signatures + one-line descriptions
- [ ] Tab 5: Execution flow traces a real request
- [ ] Chat: "Where is routing handled?" → accurate answer mentioning routing.py
- [ ] Total time: < 90 seconds

### Test 2 — JavaScript Repo (Express)
- [ ] Parser detects `.js` files, language = JavaScript
- [ ] Entry point: `index.js` or `app.js` detected with ⭐
- [ ] Functions show JS function signatures correctly

### Test 3 — ZIP Upload
- [ ] File picker opens in browser
- [ ] ZIP extracts correctly
- [ ] Analysis completes same as GitHub URL flow

### Common Bugs to Fix
- [ ] If Mermaid diagram doesn't render → check `mermaid.initialize()` is called after mount
- [ ] If D3 file tree is blank → log `result.file_tree` and check data format
- [ ] If LLM returns invalid JSON for module/function descriptions → add try/catch + fallback
- [ ] If chat loses context → confirm `repo_map` is being sent in every chat request
- [ ] If CORS error → confirm `allow_origins=["*"]` in FastAPI middleware
- [ ] If clone takes >30s → check if shallow clone (`depth=1`) is actually set

### Performance Check
- [ ] Clone: < 20 seconds
- [ ] Parsing: < 10 seconds
- [ ] Repo map: < 5 seconds
- [ ] LLM parallel calls: < 35 seconds
- [ ] Total: < 75 seconds ✅

---

## 🕕 Hour 6 (5:00–6:00) — Polish + Demo Prep

### Antigravity Task to Paste:
> "Final demo preparation: (1) Pre-cache the FastAPI repo analysis to demo_cache.json and serve it instantly on request. (2) Add proper error states for all error cases in DESIGN.md. (3) Add loading animations between tab switches. (4) Add 'CodeLens' logo to the top bar with tagline. (5) Ensure app starts with a single command: bash start.sh."

### Demo Polish
- [ ] Pre-cached FastAPI analysis loads in < 2 seconds for demo
- [ ] Logo and tagline in top bar
- [ ] All error states show friendly messages (not stack traces)
- [ ] Tab transitions smooth (not jarring)
- [ ] Copy buttons work on Summary + Functions panels
- [ ] No console errors in browser dev tools
- [ ] No Python errors in terminal

### Final Checks
- [ ] `bash start.sh` starts both servers from scratch cleanly
- [ ] Test on demo machine (not just dev machine) if different
- [ ] Confirm `GEMINI_API_KEY` is in `.env` on demo machine
- [ ] Have backup: screenshot or screen recording of working demo

### Rehearse This Demo Script (5 minutes)
```
1. Open browser → localhost:5173 (clean landing page)
2. Paste: https://github.com/fastapi/fastapi → click Analyze
3. Show loading screen (real-time status steps)
4. Tab 1 (Summary): "Here's what the project does in plain English"
5. Tab 2 (File Tree): "Here's the complete structure — click to preview any file"
6. Tab 3 (Modules): "These are the logical modules — click to see the dependency graph"
7. Tab 4 (Functions): "Every function, with a one-line explanation of what it does"
8. Tab 5 (Execution Flow): "Here's exactly how a request flows through the system"
9. Chat: type "Where is authentication handled?" → show instant answer
10. Say: "A developer joining this project cold can understand it in 2 minutes 
          instead of spending days reading through files."
```

---

## 🆘 Emergency Fallbacks

Use these if something breaks during the hackathon:

| Problem | Fallback |
|---|---|
| tree-sitter won't install | Use regex: `grep -rn "^def \|^class "` to extract function/class names |
| Gemini API key not working | Create a new key at aistudio.google.com (takes 30 seconds) |
| Gemini rate limit hit | Add `asyncio.sleep(2)` between requests; use `gemini-2.5-flash-lite` as backup |
| LLM returns bad JSON | Wrap all JSON.parse in try/catch; fall back to showing raw text |
| Mermaid won't render | Show the raw Mermaid code in a `<pre>` block instead |
| D3 file map broken | Replace with a simple styled `<ul>` tree built from file_tree data |
| Clone takes too long | Use GitHub REST API (`/repos/{owner}/{repo}/contents`) instead of cloning |
| Whole backend crashes | Serve pre-generated `demo_cache.json` for the 3 demo repos statically |
| Frontend won't build | Serve a single static `index.html` with hardcoded demo output for judging |

---

## 📊 Judging Criteria Checklist

Before walking up to demo, confirm all 5:

- [ ] **Speed** — Analysis under 2 minutes for FastAPI repo ✅
- [ ] **Architecture Clarity** — Tab 3 (Modules) + Tab 5 (Flow) clearly show system structure ✅
- [ ] **Helpfulness for First-Time Devs** — Tab 1 (Summary) "Start Here" section is actionable ✅
- [ ] **Technical Correctness** — Function names, file names, and module descriptions are accurate ✅
- [ ] **Usability & Innovation** — 5 views + AI chat is more powerful than any existing tool ✅
