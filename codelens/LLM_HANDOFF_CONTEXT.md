# CodeLens: LLM System Context & Handoff Document

> **NOTE FOR ATTACHED LLM:** This document contains the entire context of the CodeLens project. You are being handed this project midway through its development. Read this document carefully to understand the architecture, what has been built, the recent fixes applied, and the next milestones you need to execute.

---

## 🚀 1. Project Overview
**CodeLens** is an AI-powered Code Analysis Dashboard built for a hackathon. 
It takes any GitHub repository URL (or a local ZIP upload), parses its structure natively using `tree-sitter`, generates a compact "Repo Map" (a scored summary of the most important files, classes, and definitions), and sends it to a Large Language Model (LLM) to generate a human-readable analysis.

The analysis is presented in a sleek React/Vite dashboard with 5 main tabs:
1. **Summary**: Plain English explanation (What it does, How it's structured, Entry points, Start Here guide).
2. **File Tree**: Interactive folder structure.
3. **Modules**: Logical groupings of files with AI descriptions and a Mermaid.js dependency graph.
4. **Functions**: Searchable list of every function/class with one-line AI explanations.
5. **Execution Flow**: Step-by-step trace of how the app runs.
6. **Code Smells**: (Currently in progress) Static analysis of bad patterns.
7. **Chat Sidebar**: Multi-turn Q&A against the codebase context.

---

## 🏗️ 2. Tech Stack
- **Backend**: Python 3.10+, FastAPI, Uvicorn (runs on `localhost:8000`)
- **Parsers**: `tree-sitter`, `gitpython`, `networkx`
- **LLM Integration**: Multi-provider support using `httpx` (Groq, OpenAI) and `google.generativeai` (Gemini).
- **Frontend**: React 18, Vite, Tailwind CSS, `lucide-react`, `react-markdown` (runs on `localhost:5173`)

---

## 📁 3. Current Project Architecture

### Backend (`codelens/backend/`)
- `main.py`: FastAPI entry point. Orchestrates the `/api/analyze` pipeline.
- `ingestion.py`: Shallow clones GitHub repos to the system Temp directory (`tempfile.gettempdir()`) and handles ZIP uploads.
- `parser.py`: Uses tree-sitter to parse Python, JS, TS, and Java files. Extracts definitions (functions/classes) and imports.
- `repomap.py`: Uses PageRank-style logic to score files based on definitions and imports. Creates a compact string representation of the codebase to fit in LLM context windows.
- `graph.py`: Uses NetworkX to build a dependency graph and outputs it as Mermaid.js flowchart syntax.
- `llm.py`: Multi-provider LLM module. Uses `asyncio.gather` for parallel generation of Summary, Modules, Functions, and Execution Flow.
- `code_smells.py`: (Recently added) Static analysis for anti-patterns (Long Functions, Deep Nesting, Too Many Params, God Classes, Duplicate Names, Long Files).

### Frontend (`codelens/frontend/`)
- `src/App.jsx` / `main.jsx`: Main entry point and layout.
- `src/api.js`: Axios wrapper with a long timeout (300,000ms).
- `src/components/LandingPage.jsx`: Initial UI to input a URL or ZIP file.
- `src/components/LoadingScreen.jsx`: Animated stepper showing pipeline progress.
- `src/components/Dashboard.jsx`: The main view containing the 5 Tabs, Top Bar, and Code Preview Sidebar.
- `src/components/ChatBox.jsx`: Sliding sidebar for Q&A.
- `src/components/tabs/`: Contains `SummaryTab.jsx`, `FileTreeTab.jsx`, `ModulesTab.jsx`, `FunctionsTab.jsx`, `ExecutionFlowTab.jsx`, and `CodeSmellsTab.jsx`.

---

## 🛠️ 4. Recent Fixes & Critical Context
If you modify these areas, be extremely careful not to revert these fixes:

1. **Timeout Bug Fix:** The FastAPI server was crashing because cloned repositories were being saved to `backend/tmp/`. Uvicorn's `--reload` file watcher saw the cloned Python files, thought the app had changed, and restarted the server mid-analysis.
   - *Fix applied:* `ingestion.py` now hardcodes `tempfile.gettempdir()/codelens_repos` (outside the project tree). **Do not move repos back into the project directory.**
2. **Multi-Provider LLM Switch:** The user is using **Groq** (`llama-3.3-70b-versatile`). `llm.py` natively supports Groq, OpenAI, and Gemini via the `LLM_PROVIDER` environment variable. It uses `httpx` for Groq/OpenAI.
3. **Endpoint Separation:** `/api/analyze` (JSON body for URLs) and `/api/analyze/upload` (Multipart form data for ZIPs) are completely separate in `main.py` but share a `_run_pipeline()` helper function.

---

## 🎯 5. The Mission: Next Features to Implement

You are picking up work on a 24-milestone plan. Milestones 1-12 (the core app) are **complete**. Milestone 13 is **partially complete**. 

Your goal is to implement the remaining High and Medium impact features **one by one**. Make sure you write tests/verify each milestone before moving to the next.

### 🔥 High Impact (Implement these first)

#### Milestone 13 — Code Smell Detection (Partially Complete)
- **Done:** `backend/code_smells.py` is written and wired into `main.py`'s API response. `CodeSmellsTab.jsx` is built.
- **To Do:** The `CodeSmellsTab` needs to be added to the main navigation array (`TABS`) in `Dashboard.jsx`, and rendered within the main content area so users can view it. Add the `AlertTriangle` icon from lucide-react for the tab.

#### Milestone 14 — Auto-Generated README
- **To Do:** Add an LLM prompt in `llm.py` to generate a complete `README.md` (install steps, usage, API docs) based on the repo map. Create a new frontend component to preview and copy/download it.

#### Milestone 15 — Export to PDF/Markdown
- **To Do:** Add an `/api/export/markdown` endpoint in FastAPI that compiles the entire analysis (stats, summary, repomap, modules, functions, execution flow, code smells) into a single Markdown document. Add a "Download Full Report" button in the Dashboard top bar.

#### Milestone 16 — Multi-Language Expansion (Go, Rust, C++)
- **To Do:** Update `parser.py` language mapping and detection. You will need to write tree-sitter queries for `go`, `rust`, and `cpp` to extract classes, functions, and imports. Verify parsing against a public Go or Rust repo.

#### Milestone 17 — Animated Workflow Polish
- **To Do:** Polish the UI. Add staggered entrance animations (`framer-motion` or CSS keyframes) to all tab content. Create smooth loading skeleton placeholders for the LLM text. Add hover micro-animations to cards and badges.

### ⚡ Medium Impact (Implement these next)

#### Milestone 18 — Code Complexity Scoring
- **To Do:** Enhance `code_smells.py` or parser. Calculate a cyclomatic-like complexity score for functions. Add a health score (0-100) to the Dashboard top bar.

#### Milestone 19 — Security Vulnerability Scan
- **To Do:** Add `security_scan.py` using regex/AST to find hardcoded secrets, SQL injection vectors, or unsafe eval. Output into a Security Tab with LLM explanations for each vulnerability.

#### Milestone 20 — Test Coverage Mapping
- **To Do:** Enhance `parser.py` to identify test files. Cross-reference source files to see if tests exist. Add "Tested" / "Missing Tests" badges in `FunctionsTab.jsx`.

#### Milestone 21 — History/Bookmarks
- **To Do:** Use frontend `localStorage` to save previously analyzed repos and their JSON results. Create a "Recent Repos" history dropdown on the Landing Page for instant loading without re-analyzing.

#### Milestone 22 — Interactive Dependency Graph
- **To Do:** The current graph uses a static Mermaid.js SVG. Replace it with a D3.js or React Force Graph that supports panning, zooming, and clicking a node to see module details.

#### Milestone 23 — Dark/Light Theme Toggle
- **To Do:** The app is currently hardcoded dark mode (`bg-[#...]'`). Refactor Tailwind classes to use CSS variables and add a Theme context/toggle button in the top right.

#### Milestone 24 — Code Search
- **To Do:** Add a `Ctrl+K` or `/api/search` global search bar in the dashboard to full-text search the parsed codebase (Regex supported) and open matches in the Sidebar Code Preview.

---

> **Executing LLM Note:** 
> When you take over, use `view_file` to review `backend/main.py`, `backend/llm.py`, and `frontend/src/components/Dashboard.jsx`. 
> Then, execute these milestones **one at a time**. Do not write all the code at once. Write one feature, verify it builds, and then move to the next.
