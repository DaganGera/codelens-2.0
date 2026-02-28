# DESIGN.md — CodeLens: Developer Codebase Understanding Tool

---

## 1. Product Vision

CodeLens takes a GitHub URL or ZIP file and gives any developer a **layered, multi-format understanding** of the codebase within 2 minutes — combining a human-readable summary, a full file tree, a modular breakdown, function-level details, and an execution flow trace. Every view serves a different mental model. Developers pick the one that clicks for them.

---

## 2. Design Philosophy

- **Multiple views, one truth** — Some developers think in trees, some in paragraphs, some in modules. Show all formats.
- **Layered depth** — Start high (summary), go deeper on demand (modules → functions)
- **Interactive, not static** — Every element is clickable, expandable, filterable
- **Built for real developers** — Dark theme, monospace where it matters, no bloat

---

## 3. User Flow

```
[Landing Page]
      │
      ▼
Paste GitHub URL  ──OR──  Upload ZIP
      │
      ▼
Click "Analyze Codebase"
      │
      ▼
[Loading Screen — real-time status updates]
  ✅ Repository cloned
  ✅ Files scanned (X files, Y folders)
  ✅ Modules and functions extracted
  ✅ Dependency graph built
  ⏳ AI generating insights...
      │
      ▼
[Dashboard — 5 Views via Tabs]
```

---

## 4. Dashboard Layout

### Top Bar (always visible)
```
┌──────────────────────────────────────────────────────────────────────┐
│  🔭 CodeLens    │  fastapi/fastapi  [Python] [45 files] [3.2k lines] │  [New Repo]  │
├────────┬─────────┬────────────┬──────────────┬────────────────────────┤
│ Summary│ File Tree│  Modules  │  Functions   │  Execution Flow        │
└────────┴─────────┴────────────┴──────────────┴────────────────────────┘
```

Tabs give the developer **5 different lenses** to look at the same codebase.

---

## 5. Tab 1 — Summary (Plain English Overview)

**What it is:** A structured paragraph-based explanation. Not a giant wall of text — broken into digestible named sections.

```
┌─────────────────────────────────────────────────────────────┐
│  📋 SUMMARY                              [Copy] [Export]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  🎯 What This Project Does                                  │
│  ─────────────────────────                                  │
│  FastAPI is a modern, high-performance web framework for    │
│  building REST APIs with Python. It is designed around      │
│  async-first architecture and uses type annotations to      │
│  auto-generate request validation and API documentation.    │
│                                                             │
│  🏗️ How It Is Structured                                    │
│  ──────────────────────────                                 │
│  The codebase is organized into 4 main layers: the routing  │
│  layer (fastapi/routing.py), the dependency injection       │
│  system (fastapi/dependencies/), the request/response       │
│  models (fastapi/params.py, fastapi/datastructures.py),     │
│  and the application core (fastapi/applications.py).        │
│                                                             │
│  🚪 Entry Points                                            │
│  ──────────────                                             │
│  • fastapi/applications.py — FastAPI class, the root        │
│    object every app instantiates                            │
│  • fastapi/__init__.py — public API surface exported to     │
│    library users                                            │
│                                                             │
│  📍 Start Here (New Developer Guide)                        │
│  ───────────────────────────────────                        │
│  1. Read fastapi/applications.py — understand the app class │
│  2. Read fastapi/routing.py — see how routes are registered │
│  3. Read fastapi/dependencies/ — grasp the DI system        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 6. Tab 2 — File Tree (Full Structural View)

**What it is:** The complete file and folder tree, interactive. Not overwhelming — filtered and color-coded by default.

```
┌─────────────────────────────────────────────────────────────┐
│  🗂️ FILE TREE                [Filter: All ▼] [Search...]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📁 fastapi/                          (core library)        │
│  ├── 📄 __init__.py          🐍  1.2kb  Public API exports  │
│  ├── 📄 applications.py      🐍  8.4kb  ⭐ Entry Point      │
│  ├── 📄 routing.py           🐍 22.1kb  Core router logic   │
│  ├── 📄 params.py            🐍  6.8kb  Request params      │
│  ├── 📄 datastructures.py    🐍  2.1kb  Custom types        │
│  ├── 📁 dependencies/                                       │
│  │   ├── 📄 __init__.py      🐍  0.1kb                      │
│  │   └── 📄 utils.py         🐍  9.3kb  DI resolution       │
│  ├── 📁 security/                                           │
│  │   ├── 📄 oauth2.py        🐍  5.6kb  OAuth2 flows        │
│  │   └── 📄 http.py          🐍  3.2kb  HTTP auth schemes   │
│  └── 📁 middleware/                                         │
│      └── 📄 cors.py          🐍  1.8kb  CORS middleware      │
│                                                             │
│  📁 tests/                            (test suite)          │
│  ├── 📄 test_application.py  🐍 14.2kb                      │
│  └── 📄 test_routing.py      🐍 11.4kb                      │
│                                                             │
│  📄 pyproject.toml           ⚙️  Config & dependencies      │
│  📄 README.md                📖  Project overview           │
│                                                             │
│  Legend:  ⭐ Entry Point   🐍 Python   ⚙️ Config   📖 Docs  │
└─────────────────────────────────────────────────────────────┘
```

User interactions:
- Click any file → opens code preview panel on the right
- Filter by type: All | Source | Tests | Config | Docs
- Search by filename
- Toggle: show file sizes, show line counts

---

## 7. Tab 3 — Modules (Modular Tree View)

**What it is:** The codebase grouped by **logical modules** — not by folder, but by what each group of files actually does together.

```
┌─────────────────────────────────────────────────────────────┐
│  🧩 MODULES                           [Expand All]          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ▼ 🟢 Application Core                                      │
│    Purpose: Root app object, lifecycle, config              │
│    Files:   applications.py, __init__.py                    │
│    Depends on: Routing, Middleware                          │
│    Used by:  Everything (it's the root)                     │
│                                                             │
│  ▼ 🔵 Routing Engine                                        │
│    Purpose: URL matching, HTTP method dispatch              │
│    Files:   routing.py                                      │
│    Depends on: Dependencies, Params                        │
│    Used by:  Application Core                               │
│                                                             │
│  ▼ 🟡 Dependency Injection                                  │
│    Purpose: Resolve function dependencies before calling    │
│    Files:   dependencies/utils.py, dependencies/__init__.py │
│    Depends on: Params                                       │
│    Used by:  Routing Engine                                 │
│                                                             │
│  ▼ 🟠 Request/Response Models                               │
│    Purpose: Define, validate and parse HTTP params          │
│    Files:   params.py, datastructures.py                    │
│    Depends on: (none — foundational)                        │
│    Used by:  Routing, Dependencies                          │
│                                                             │
│  ▼ 🔴 Security                                              │
│    Purpose: OAuth2 flows, HTTP auth schemes                 │
│    Files:   security/oauth2.py, security/http.py            │
│    Depends on: Params                                       │
│    Used by:  Application Core (as middleware)               │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

Clicking any module expands it to show **all functions inside** it (→ transitions to Tab 4 filtered to that module).

---

## 8. Tab 4 — Functions (Deepest Level)

**What it is:** Every function and class in the codebase, with a one-line plain-English description, its signature, and which module it belongs to.

```
┌──────────────────────────────────────────────────────────────────┐
│  ⚙️ FUNCTIONS          [Module: All ▼]   [Search functions...]   │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  📦 applications.py — Application Core Module                   │
│  ─────────────────────────────────────────────                  │
│  class FastAPI(Starlette)                                        │
│    The root application class. Inherits from Starlette.          │
│    Extends it with OpenAPI, dependency injection & routing.      │
│    │                                                             │
│    ├── __init__(self, *, debug, routes, title, ...)              │
│    │     Initializes the app. Sets up OpenAPI schema,            │
│    │     mounts routers, and configures exception handlers.      │
│    │                                                             │
│    ├── openapi(self) → dict                                      │
│    │     Generates and caches the OpenAPI JSON schema.           │
│    │     Called on first request to /openapi.json                │
│    │                                                             │
│    └── setup(self) → None                                        │
│          Registers the OpenAPI and docs endpoints.               │
│          Called automatically during __init__.                   │
│                                                                  │
│  📦 routing.py — Routing Engine Module                           │
│  ─────────────────────────────────────                          │
│  class APIRouter                                                 │
│    Groups related routes together. Can be included              │
│    into the main FastAPI app or other routers.                  │
│    │                                                             │
│    ├── add_api_route(path, endpoint, *, methods, ...)            │
│    │     Registers a route with full OpenAPI metadata.           │
│    │                                                             │
│    ├── include_router(router, *, prefix, tags, ...)              │
│    │     Mounts a sub-router with optional prefix.               │
│    │                                                             │
│    └── get / post / put / delete / patch (decorators)            │
│          Shorthand decorators that call add_api_route.           │
│                                                                  │
│  [Load more...]                                                  │
└──────────────────────────────────────────────────────────────────┘
```

User interactions:
- Click any function → opens file at exact line number in code preview
- Filter by module
- Search across all function names
- Toggle: show parameters | show return types | show line numbers

---

## 9. Tab 5 — Execution Flow (How It Actually Runs)

**What it is:** A step-by-step, numbered trace of how the system processes a real request — generated by AI using the function-level data.

```
┌──────────────────────────────────────────────────────────────────┐
│  🔄 EXECUTION FLOW                  [Flow: Incoming Request ▼]  │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  How a request flows through FastAPI:                            │
│                                                                  │
│  1  HTTP request arrives at the ASGI server (Uvicorn)            │
│     └─ Uvicorn calls FastAPI.__call__(scope, receive, send)      │
│                                                                  │
│  2  Starlette middleware stack runs first                        │
│     └─ CORS, GZip, and any custom middleware execute             │
│                                                                  │
│  3  Router matches the URL path + HTTP method                    │
│     └─ APIRouter.route_class matches to an APIRoute              │
│                                                                  │
│  4  Dependency injection resolves all declared deps              │
│     └─ dependencies/utils.py → solve_dependencies()             │
│     └─ Each Depends() is evaluated, yielding values             │
│                                                                  │
│  5  Request parameters are parsed and validated                  │
│     └─ params.py → Query, Path, Header, Body extracted          │
│     └─ Pydantic validates types and raises 422 if invalid        │
│                                                                  │
│  6  Your endpoint function is called with resolved args          │
│     └─ Result is returned (dict, Pydantic model, Response)       │
│                                                                  │
│  7  Response is serialized using jsonable_encoder()              │
│     └─ Sent back to client with correct Content-Type header      │
│                                                                  │
│  Other flows: [Error Handling] [Startup Events] [WebSockets]    │
└──────────────────────────────────────────────────────────────────┘
```

---

## 10. Right Sidebar — Code Preview

When a user clicks any file, function, or module, a right-side panel slides in showing:
- File contents with syntax highlighting
- The clicked function highlighted and scrolled to
- Line numbers
- A "Copy path" button

---

## 11. Bottom — AI Chat Bar (Always Visible)

```
┌──────────────────────────────────────────────────────────────────┐
│  💬 Ask anything: "Where is authentication handled?"   [Send]   │
└──────────────────────────────────────────────────────────────────┘
```

Powered by Gemini 2.0 Flash (free tier). Chat history shown in a collapsible panel above the input. The full repo map is always attached as context.

---

## 12. Color System

| Token | Value | Usage |
|---|---|---|
| Background | `#0D1117` | Page background |
| Surface | `#161B22` | Panel/card background |
| Border | `#30363D` | All borders |
| Accent Blue | `#58A6FF` | Buttons, links, entry points |
| Accent Green | `#3FB950` | Functions, success states |
| Accent Yellow | `#D29922` | Warnings, JS/config files |
| Accent Orange | `#F78166` | External dependencies |
| Text Primary | `#E6EDF3` | Main readable text |
| Text Secondary | `#8B949E` | Labels, metadata |
| Monospace | JetBrains Mono | All code, file paths, function names |
| UI | Inter | All headings and descriptions |

---

## 13. Error States

| Scenario | UI Message |
|---|---|
| Invalid GitHub URL | "Please enter a valid public GitHub repository URL (e.g. https://github.com/org/repo)" |
| Private repo | "This repo is private. Please download and upload a ZIP file instead." |
| Repo too large (>500MB) | "Repository too large. We support up to 500MB." |
| Unsupported language | "Primary language not fully supported yet. Partial structural analysis shown." |
| AI timeout | "AI analysis timed out. Showing structural view only — try the chat to ask specific questions." |
| No internet / clone failed | "Could not reach GitHub. Check the URL or upload a ZIP file." |

---

## 14. What This Is NOT

- ❌ Not a code editor — use your IDE for that
- ❌ Not a line-by-line explainer — too granular, not actionable
- ❌ Not a single giant paragraph summary — too vague
- ❌ Not just a file tree — you already have GitHub for that
- ✅ It IS five complementary views that together give a complete picture of any codebase
