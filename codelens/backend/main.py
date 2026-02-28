"""
CodeLens — FastAPI Main Application
Full analysis pipeline: ingest → parse → repo map → graph → LLM → response.
"""

import os
import time
import json
from pathlib import Path

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, List

from dotenv import load_dotenv

load_dotenv()

from ingestion import ingest_github, ingest_zip
from parser import parse_codebase
from repomap import build_repo_map
from graph import build_dependency_graph
from llm import analyze_all, chat as llm_chat
from code_smells import detect_code_smells, summarize_smells
from security_scan import scan_files_for_vulnerabilities
from models import UrlRequest, ChatRequest, AnalysisResult

app = FastAPI(title="CodeLens API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Job status tracking ──────────────────────────────────────────────────

job_status: Dict[str, dict] = {}


def update_status(job_id: str, step: int, message: str):
    """Update the status of a running analysis job."""
    job_status[job_id] = {"step": step, "message": message, "total_steps": 5}


# ── Demo Cache ────────────────────────────────────────────────────────────

DEMO_CACHE_PATH = Path(__file__).parent / "demo_cache.json"


def load_demo_cache() -> Optional[dict]:
    """Load pre-cached demo analysis result."""
    if DEMO_CACHE_PATH.exists():
        try:
            with open(DEMO_CACHE_PATH, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return None


# ── Health Check ──────────────────────────────────────────────────────────

@app.get("/api/health")
def health():
    return {"status": "ok", "version": "1.0"}


# ── Status Polling ────────────────────────────────────────────────────────

@app.get("/api/status/{job_id}")
def get_status(job_id: str):
    """Get the current analysis status for a job."""
    if job_id in job_status:
        return job_status[job_id]
    return {"step": 0, "message": "Job not found", "total_steps": 5}


# ── Helper: Run full pipeline ────────────────────────────────────────────

async def _run_pipeline(ingest_result: dict) -> dict:
    """Run parse → repo map → graph → LLM pipeline on an ingested repo."""
    start_time = time.time()

    job_id = ingest_result["job_id"]
    local_path = ingest_result["local_path"]
    repo_name = ingest_result["repo_name"]

    try:
        # ── Step 2: Parse ─────────────────────────────────────────────
        update_status(job_id, 2, "Scanning files and folders...")
        parsed = parse_codebase(local_path)

        # ── Step 3: Build repo map ────────────────────────────────────
        update_status(job_id, 3, "Extracting modules and functions...")
        repo_map = build_repo_map(parsed)

        # ── Step 4: Build dependency graph ────────────────────────────
        update_status(job_id, 4, "Building dependency graph...")
        dep_graph = build_dependency_graph(
            parsed.get("imports", []),
            parsed.get("flat_files", [])
        )

        # ── Step 4b: Code smell detection ──────────────────────────────
        code_smells = detect_code_smells(parsed)
        smell_summary = summarize_smells(code_smells)

        # ── Step 4c: Security Scanning ──────────────────────────────
        security_findings = scan_files_for_vulnerabilities(parsed.get("flat_files_with_content", []))

        # ── Step 5: LLM Analysis ─────────────────────────────────────
        update_status(job_id, 5, "AI generating insights...")
        llm_result = await analyze_all(repo_map, parsed, repo_name, security_findings)

        # ── Build response ────────────────────────────────────────────
        elapsed = time.time() - start_time

        result = {
            "repo_name": repo_name,
            "primary_language": parsed.get("primary_language", "unknown"),
            "stats": parsed.get("stats", {}),
            "summary": llm_result.get("summary", ""),
            "file_tree": parsed.get("file_tree", []),
            "flat_files": parsed.get("flat_files_with_content", parsed.get("flat_files", [])),
            "modules": parsed.get("modules", []),
            "module_descriptions": llm_result.get("module_descriptions", {}),
            "dependency_graph": dep_graph,
            "definitions": parsed.get("definitions", []),
            "function_descriptions": llm_result.get("function_descriptions", {}),
            "execution_flow": llm_result.get("execution_flow", ""),
            "readme": llm_result.get("readme", ""),
            "entry_points": parsed.get("entry_points", []),
            "repo_map": repo_map,
            "code_smells": code_smells,
            "smell_summary": smell_summary,
            "security_findings": security_findings,
            "security_explanations": llm_result.get("security_explanations", ""),
            "analysis_time": round(elapsed, 1),
        }

        update_status(job_id, 5, "Analysis complete!")
        return result

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)[:300]}")


# ── Analyze URL Endpoint ─────────────────────────────────────────────────

class AnalyzeUrlRequest(BaseModel):
    url: str


@app.post("/api/analyze")
async def analyze_url(body: AnalyzeUrlRequest):
    """Analyze a GitHub repo by URL. Accepts JSON: { "url": "https://github.com/..." }"""

    # Check demo cache
    if "fastapi/fastapi" in body.url.lower():
        cached = load_demo_cache()
        if cached:
            return cached

    # Ingest
    update_status("analyzing", 1, "Cloning repository...")
    ingest_result = await ingest_github(body.url)

    if ingest_result.get("error"):
        raise HTTPException(status_code=400, detail=ingest_result["error"])

    return await _run_pipeline(ingest_result)


# ── ZIP Upload Endpoint (alternative form) ───────────────────────────────

@app.post("/api/analyze/upload")
async def analyze_upload(file: UploadFile = File(...)):
    """Analyze a codebase from a ZIP file upload."""
    file_bytes = await file.read()
    ingest_result = await ingest_zip(file_bytes, file.filename)

    if ingest_result.get("error"):
        raise HTTPException(status_code=400, detail=ingest_result["error"])

    update_status(ingest_result["job_id"], 1, "Extracting ZIP file...")
    return await _run_pipeline(ingest_result)


# ── Chat Endpoint ─────────────────────────────────────────────────────────

@app.post("/api/chat")
async def chat_endpoint(body: ChatRequest):
    """Chat about a codebase using the repo map as context."""
    try:
        answer = await llm_chat(body.question, body.repo_map, body.history)
        return {"answer": answer}
    except Exception as e:
        return {"answer": f"Error: {str(e)[:200]}"}
