# CodeLens — System Architecture

## High-Level Flow

GitHub URL / ZIP
      ↓
[FastAPI Backend]
      ↓
[Ingestion Module] — clones repo or extracts ZIP into /tmp
      ↓
[Parser Module] — uses tree-sitter to extract:
  - file structure tree
  - function/class definitions
  - import/dependency graph
  - entry points (main files, index files, app files)
      ↓
[Repo Map Generator] — inspired by aider's repomap.py
  Creates a compact text representation of the entire codebase
      ↓
[LLM Analysis Module] — sends repo map to Claude/Gemini API with prompts:
  Prompt 1: "Generate a Mermaid architecture diagram"
  Prompt 2: "Write an onboarding guide for a new developer"
  Prompt 3: "List core components and their responsibilities"
      ↓
[Response Aggregator] — combines diagram + guide + component list
      ↓
[React Frontend] — renders 3-panel dashboard
  Panel A: Mermaid.js diagram renderer
  Panel B: D3.js file map
  Panel C: Formatted onboarding guide markdown
  Bottom: Chat interface

## Component Responsibilities

| Component | Responsibility |
|---|---|
| Ingestion | Clone GitHub URL or unzip uploaded file |
| Parser | Extract structure using tree-sitter |
| Repo Map | Summarize codebase into token-efficient text |
| LLM Module | Generate human-readable insights via API |
| Frontend | Display 3-panel dashboard + chat |
| Chat API | Answer follow-up questions using codebase context |