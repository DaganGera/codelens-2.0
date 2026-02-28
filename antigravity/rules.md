# Agent Rules for CodeLens Project

## Project Context
You are building a web application called CodeLens. 
The PRD is in PRD.md. The architecture is in ARCHITECTURE.md.
Reference implementations are in the reference-repos/ folder.

## How to Use Reference Repos
- reference-repos/aider/ — Study repomap.py in aider/repomap.py. 
  Adapt its logic for building a compact codebase summary. Do NOT copy the whole aider app.
- reference-repos/tree-sitter/ — Use tree-sitter Python bindings for parsing source code
- reference-repos/repo-visualizer/ — Use its D3.js approach for the file circle map
- reference-repos/plantuml/ and Mermaid.js — Use Mermaid.js (browser-native, no install needed)
- reference-repos/bloop/ — Reference only for how they handle NL search queries

## Code Style Rules
- All backend code in Python (FastAPI)
- All frontend in React with Tailwind CSS
- Keep everything in one project folder, not separate repos
- Use Mermaid.js CDN — no need to install separately
- Use D3.js CDN for file visualization

## File Structure to Create
codelens/
  backend/
    main.py          (FastAPI app)
    ingestion.py     (GitHub clone + ZIP extract)
    parser.py        (tree-sitter parsing)
    repomap.py       (adapted from aider)
    llm.py           (Claude/Gemini API calls)
  frontend/
    src/
      App.jsx
      components/
        ArchitectureDiagram.jsx
        FileMap.jsx
        OnboardingGuide.jsx
        ChatBox.jsx
  requirements.txt
  README.md

## Priority Order
Build in this exact order:
1. Backend skeleton (FastAPI with /analyze endpoint)
2. Ingestion module (GitHub URL cloning)
3. Parser module (tree-sitter file tree)
4. Repo map generator (adapted from aider)
5. LLM module (send repo map, get diagram + guide)
6. Frontend 3-panel layout
7. Wire frontend to backend
8. Chat feature last
```

---

## PHASE 3: Launch in Antigravity (The Magic Moment)

### Step 1 — Open the Workspace
1. Open Antigravity
2. **File → Open Folder** → select your `codelens-workspace/` folder
3. Antigravity will auto-load the `.antigravity/rules.md`

### Step 2 — Open Agent Manager
Launch the Agent Manager and click "New Task" 

### Step 3 — Paste This as Your First Task Prompt
```
Read PRD.md, ARCHITECTURE.md, and .antigravity/rules.md carefully.

Then build the CodeLens web application as described.

Start by studying reference-repos/aider/aider/repomap.py to understand 
how they build a compact codebase representation. Adapt that logic.

Use tree-sitter for parsing. Use Mermaid.js for diagrams. 
Use D3.js for the file map. Use FastAPI for the backend.

Build it step by step following the priority order in rules.md.
After each major component is done, test it before moving to the next.
```

### Step 4 — Use the Implementation Plan Feature

Before writing code, Antigravity generates an Implementation Plan. You can highlight text in the plan and leave comments, just like Google Docs — allowing you to iterate on the approach before a single line of code is written. 

When the plan appears:
- Read it carefully
- Highlight anything that looks wrong and comment: "Use Mermaid.js not PlantUML" or "Make the UI 3 columns side by side"
- Once you're happy, approve it

### Step 5 — Let It Build, Then Verify in Browser

Antigravity gives agents three command surfaces: the editor, the terminal, and a browser.  The agent will automatically run the app and open it in the built-in browser for you to see.

---

## PHASE 4: Iteration Prompts (Use These During Build)

If something looks off, paste these into Agent Manager as new tasks:

| Problem | Prompt to Use |
|---|---|
| Diagram not showing | "The Mermaid diagram isn't rendering. Debug the ArchitectureDiagram component and fix it." |
| File map is blank | "The D3 file map is empty. Check the data being passed to FileMap.jsx and fix the rendering." |
| Takes too long | "Analysis is slow. Add parallel processing — run the LLM prompts for diagram and onboarding guide simultaneously." |
| UI looks bad | "Make the UI look professional and modern. Use a dark sidebar, clean card panels, monospace fonts for code elements." |
| Chat not working | "The chat feature isn't sending the codebase context to the LLM. Fix ChatBox.jsx and the /chat API endpoint." |

---

## PHASE 5: Demo Preparation Prompt

30 minutes before demo, paste this:
```
Prepare the app for demo:
1. Add a loading spinner with status messages ("Cloning repo...", "Parsing files...", "Generating diagram...")
2. Pre-load a sample analysis of https://github.com/fastapi/fastapi so judges see output instantly
3. Make the UI full-screen with no scrollbars
4. Add a "CodeLens" logo and tagline at the top: "Understand any codebase in 2 minutes"
5. Make sure the app starts with a single command: python backend/main.py
```

---

## Summary Cheatsheet
```
YOU DO:              Antigravity DOES:
─────────────────    ──────────────────────────────
Write PRD.md    →    Reads and understands the product
Write ARCH.md   →    Uses as blueprint
Write rules.md  →    Follows as standing instructions
Paste task      →    Plans, codes, tests, iterates
Review plan     →    Waits for your comments, then builds
Watch browser   →    Auto-runs and shows you the result
Paste fix prompt →   Debugs and fixes autonomously