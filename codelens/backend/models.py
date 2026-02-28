"""
CodeLens — Pydantic Models
Request/response schemas for all API endpoints.
"""

from pydantic import BaseModel
from typing import Optional, List, Dict, Any


class ParsedRepo(BaseModel):
    """Full structural data extracted from a codebase."""
    file_tree: List[Dict[str, Any]] = []        # Nested folder/file structure
    flat_files: List[Dict[str, Any]] = []        # Flat list with metadata per file
    modules: List[Dict[str, Any]] = []           # Logically grouped modules
    definitions: List[Dict[str, Any]] = []       # All classes and functions
    imports: List[Dict[str, Any]] = []           # Import relationships per file
    entry_points: List[str] = []                 # Detected entry point files
    primary_language: str = "unknown"            # Most common language detected
    stats: Dict[str, Any] = {}                   # total_files, total_lines, language_breakdown


class AnalysisResult(BaseModel):
    """Complete analysis result returned by /api/analyze."""
    repo_name: str
    primary_language: str
    stats: Dict[str, Any] = {}
    # Tab 1 — Summary
    summary: str = ""
    # Tab 2 — File Tree
    file_tree: List[Dict[str, Any]] = []
    flat_files: List[Dict[str, Any]] = []
    # Tab 3 — Modules
    modules: List[Dict[str, Any]] = []
    module_descriptions: Dict[str, Any] = {}
    dependency_graph: str = ""                   # Mermaid diagram string
    # Tab 4 — Functions
    definitions: List[Dict[str, Any]] = []
    function_descriptions: Dict[str, str] = {}
    # Tab 5 — Execution Flow
    execution_flow: str = ""
    # Shared
    repo_map: str = ""                           # Kept for chat context
    entry_points: List[str] = []


class UrlRequest(BaseModel):
    url: str


class ChatRequest(BaseModel):
    question: str
    repo_map: str = ""
    history: List[Dict[str, str]] = []
