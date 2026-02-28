# PRD — CodeLens: Developer Codebase Understanding Tool

## What We're Building
A web application where a developer pastes a GitHub URL or uploads a ZIP file 
and within 2 minutes receives a complete understanding of that codebase:
architecture, components, data flow, and where to start.

## Target User
A developer joining a new project with zero prior context.

## Core Features (MVP)

### 1. Input
- Text box to paste a GitHub repo URL
- OR file upload for a ZIP file
- Single "Analyze" button

### 2. Output Dashboard (3 panels)
**Panel A — Architecture Diagram**
- Auto-generated PlantUML/Mermaid diagram showing system layers, 
  components, databases, and external services

**Panel B — Interactive File Map**
- Visual circle-packing map of all files colored by type
- Click a folder to zoom in

**Panel C — Onboarding Guide**
- Plain English explanation of:
  - What this project does (1 paragraph)
  - Entry points (where execution starts)
  - Core components and their responsibilities
  - Data/execution flow (step by step)
  - "Start here" recommendation for a new developer

### 3. Chat Box
- A chat input at the bottom: "Ask anything about this codebase"
- Powered by LLM with the analyzed codebase as context

## Tech Stack (Agent should use)
- Frontend: React + Tailwind CSS
- Backend: Python FastAPI
- Parsing: Use logic from aider-ai/aider's repomap.py and tree-sitter
- Diagrams: Mermaid.js rendered in browser
- File Map: D3.js circle packing (inspired by repo-visualizer)
- LLM calls: Anthropic Claude API or Gemini API

## Constraints
- Must complete analysis in under 2 minutes
- Must work for Python, JavaScript, TypeScript, Java codebases minimum
- Single page application
- No login required

## Out of Scope (for hackathon)
- User accounts
- Saving history
- Private repo authentication