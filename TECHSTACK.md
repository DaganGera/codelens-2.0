# TECHSTACK.md — CodeLens: Technology Stack

---

## ✅ Repo License Verification — All FREE & Open Source

| Repo | License | Cost | Safe to Use? |
|---|---|---|---|
| **aider-ai/aider** | Apache 2.0 | Free | ✅ Yes |
| **tree-sitter/tree-sitter** | MIT | Free | ✅ Yes |
| **wirelessr/codebase-analyzer-agent** | MIT | Free | ✅ Yes |
| **githubocto/repo-visualizer** | MIT | Free | ✅ Yes |
| **SpillwaveSolutions/plantuml** | MIT | Free | ✅ Yes |
| **BloopAI/bloop** | Apache 2.0 | Free (archived) | ✅ Reference only |
| **continuedev/continue** | Apache 2.0 | Free | ✅ Yes |
| **HKUDS/FastCode** | MIT | Free | ✅ Yes |
| **sourcegraph/sourcegraph** | Apache 2.0 | Free (OSS version) | ✅ Reference only |

**All repos are 100% free and open source. No paid licenses required.**

---

## 🧠 LLM / AI Brain — Gemini 2.0 Flash (FREE)

This is the AI brain of CodeLens. It reads the repo map and generates the Summary, Module descriptions, Function explanations, and Execution Flow.

### Why Gemini 2.0 Flash?

| Option | Cost | Why We Choose / Reject |
|---|---|---|
| **Gemini 2.0 Flash** | ✅ **FREE** — 15 RPM, 1,500 RPD | **CHOSEN** — Generous free tier, 1M token context window, fast |
| Gemini 2.5 Flash-Lite | ✅ Free — 15 RPM, 1,000 RPD | Backup option if 2.0 Flash is unavailable |
| Claude Sonnet | ❌ Paid | No free API tier |
| OpenAI GPT-4o | ❌ Paid | No free API tier |
| Ollama (local) | ✅ Free | Fallback for fully offline use |

### How to Get the Free API Key

1. Go to **https://aistudio.google.com**
2. Sign in with a Google account
3. Click **"Get API Key"** → **"Create API key"**
4. Copy it into `.env` as `GEMINI_API_KEY=your_key_here`
5. That's it. No credit card. No billing setup needed.

### Free Tier Limits (as of Feb 2026)

| Model | RPM | RPD | Context Window |
|---|---|---|---|
| gemini-2.0-flash | 15 req/min | 1,500 req/day | 1,000,000 tokens |
| gemini-2.5-flash-lite (backup) | 15 req/min | 1,000 req/day | 1,000,000 tokens |

For a hackathon: 1,500 requests per day is more than enough. Each analysis uses ~3 LLM calls.

---

## Stack Overview

```
┌─────────────────────────────────────────────────────┐
│              FRONTEND (React)                       │
│   React 18 + Vite + Tailwind CSS                   │
│   Mermaid.js · D3.js · React Markdown              │
└────────────────────┬────────────────────────────────┘
                     │ REST API (HTTP)
┌────────────────────▼────────────────────────────────┐
│              BACKEND (Python FastAPI)               │
│   Ingestion → Parser → RepoMap → LLM → Response    │
│   GitPython · tree-sitter · Gemini 2.0 Flash API   │
└─────────────────────────────────────────────────────┘
```

---

## Backend Stack

### Framework
| Tool | Version | Purpose |
|---|---|---|
| **FastAPI** | 0.111+ | REST API server — async, fast, auto-docs |
| **Uvicorn** | 0.30+ | ASGI server to run FastAPI |
| **Python** | 3.11+ | Runtime |

### Ingestion
| Tool | Source | Purpose |
|---|---|---|
| **GitPython** | pip | Clone GitHub repos (shallow, depth=1 for speed) |
| **zipfile** | stdlib | Extract uploaded ZIP files |
| **pathlib** | stdlib | Cross-platform file path handling |
| **shutil** | stdlib | Temp folder cleanup |
| **GitHub REST API** | HTTP | Fallback: fetch repo metadata (stars, language, description) without cloning |

### Parsing (from tree-sitter)
| Tool | Source | Purpose |
|---|---|---|
| **tree-sitter** | pip | AST-based source code parsing |
| **tree-sitter-python** | pip | Python grammar |
| **tree-sitter-javascript** | pip | JS grammar |
| **tree-sitter-typescript** | pip | TS grammar |
| **tree-sitter-java** | pip | Java grammar |

> Tree-sitter is MIT licensed and used by GitHub, Neovim, Zed. It's the gold standard for language-agnostic parsing.

### Repo Map (adapted from aider-ai/aider)
| Source File | What We Adapt |
|---|---|
| `aider/repomap.py` | Core algorithm: rank files by importance, build compact text summary with all class/function definitions |
| `aider/grep_ast.py` | AST-aware function/class extractor |

> aider is Apache 2.0. We borrow the **algorithm logic**, not the full application. This is CodeLens' core intelligence layer — the compact codebase summary that gets sent to Gemini.

### LLM (AI Brain)
| Tool | Version | Purpose |
|---|---|---|
| **google-generativeai** | pip (latest) | Official Gemini Python SDK |
| **gemini-2.0-flash** | Free tier | Generate: Summary, Module map, Function descriptions, Execution flow, Chat answers |
| **asyncio.gather()** | stdlib | Run multiple LLM prompts in parallel to stay under 2-min limit |

### Utilities
| Tool | Purpose |
|---|---|
| **networkx** | Build dependency/import graph between files |
| **python-multipart** | Handle ZIP file uploads in FastAPI |
| **aiofiles** | Async file I/O |
| **python-dotenv** | Load `.env` file for API keys |

---

## Frontend Stack

### Core
| Tool | Version | Purpose |
|---|---|---|
| **React** | 18+ | UI framework |
| **Vite** | 5+ | Build tool and dev server |
| **Tailwind CSS** | 3+ | Utility-first styling (dark theme) |

### Visualization
| Tool | Source Inspiration | Purpose |
|---|---|---|
| **Mermaid.js** (CDN) | SpillwaveSolutions/plantuml | Render architecture/flow diagrams |
| **D3.js** (CDN) | githubocto/repo-visualizer | Interactive file tree circle-packing visualization |
| **react-markdown** | npm | Render LLM-generated summary and guide text |
| **Prism.js** (CDN) | — | Syntax highlighting in code preview sidebar |

### UI
| Tool | Purpose |
|---|---|
| **Inter** (Google Fonts) | All UI text |
| **JetBrains Mono** (Google Fonts) | All code, file names, function signatures |
| **lucide-react** | Icon library |
| **axios** | HTTP client for API calls |

---

## Reference Repos — Exact Usage

| Repo | License | What We Borrow |
|---|---|---|
| **aider-ai/aider** | Apache 2.0 | `repomap.py` algorithm (most critical piece) |
| **tree-sitter/tree-sitter** | MIT | Python bindings for AST parsing |
| **wirelessr/codebase-analyzer-agent** | MIT | Pipeline structure reference |
| **githubocto/repo-visualizer** | MIT | D3.js circle-packing rendering logic |
| **SpillwaveSolutions/plantuml** | MIT | Diagram design inspiration (we use Mermaid.js) |
| **BloopAI/bloop** | Apache 2.0 | Chat UX patterns reference only |
| **continuedev/continue** | Apache 2.0 | Chat context management patterns |
| **HKUDS/FastCode** | MIT | Fast semantic chunking for large repos |
| **sourcegraph/sourcegraph** | Apache 2.0 | Dependency graph UI patterns reference |

---

## Dependencies Files

### requirements.txt (Backend)
```
fastapi==0.111.0
uvicorn==0.30.0
gitpython==3.1.43
tree-sitter==0.22.3
tree-sitter-python==0.21.0
tree-sitter-javascript==0.21.3
tree-sitter-typescript==0.21.2
tree-sitter-java==0.21.0
google-generativeai==0.8.0
python-multipart==0.0.9
aiofiles==23.2.1
networkx==3.3
python-dotenv==1.0.1
requests==2.32.3
```

### package.json (Frontend — key deps)
```json
{
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-markdown": "^9.0.1",
    "d3": "^7.9.0",
    "mermaid": "^10.9.0",
    "lucide-react": "^0.400.0",
    "axios": "^1.7.0"
  },
  "devDependencies": {
    "vite": "^5.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0"
  }
}
```

---

## Environment Variables (.env)
```
GEMINI_API_KEY=your_free_gemini_api_key_here
MAX_REPO_SIZE_MB=500
TEMP_DIR=/tmp/codelens
CLEANUP_AFTER_MINUTES=10
```

---

## Zero-Cost Stack Summary

| Layer | Tool | Cost |
|---|---|---|
| Backend framework | FastAPI | Free (open source) |
| Code parsing | tree-sitter | Free (MIT) |
| Repo map | aider algorithm | Free (Apache 2.0) |
| AI brain | Gemini 2.0 Flash API | **Free (1,500 req/day)** |
| Frontend | React + Vite + Tailwind | Free (open source) |
| Diagrams | Mermaid.js | Free (MIT, CDN) |
| File visualization | D3.js | Free (ISC, CDN) |
| **Total cost** | | **$0** |
