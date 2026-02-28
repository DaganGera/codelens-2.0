"""
CodeLens — LLM Module (Multi-Provider)
Supports: Gemini 2.0 Flash, Groq, OpenAI, or any OpenAI-compatible API.
Set LLM_PROVIDER in .env to switch between providers.
"""

import os
import json
import asyncio
import re
import httpx
from typing import Dict, List, Any, Optional

from dotenv import load_dotenv

# Global semaphore to prevent extreme 429 Rate Limits from parallel tasks
# Ensures only 1 request fires off to the provider at a time
LLM_SEMAPHORE = asyncio.Semaphore(1)

# Load environment
load_dotenv()

# ── Provider Configuration ───────────────────────────────────────────────

LLM_PROVIDER = os.getenv("LLM_PROVIDER", "gemini").lower()  # gemini | groq | openai
LLM_AVAILABLE = False

# Gemini setup
if LLM_PROVIDER == "gemini":
    api_key = os.getenv("GEMINI_API_KEY", "")
    if api_key and api_key != "your_free_gemini_api_key_here":
        try:
            import google.generativeai as genai
            genai.configure(api_key=api_key)
            gemini_model = genai.GenerativeModel("gemini-2.0-flash")
            LLM_AVAILABLE = True
            print(f"[LLM] Using Gemini 2.0 Flash")
        except Exception as e:
            print(f"[LLM] Gemini init failed: {e}")
    else:
        print("[LLM] No GEMINI_API_KEY set")

# Groq / OpenAI-compatible setup
elif LLM_PROVIDER in ("groq", "openai"):
    if LLM_PROVIDER == "groq":
        api_key = os.getenv("GROQ_API_KEY", "")
        base_url = "https://api.groq.com/openai/v1/chat/completions"
        default_model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    else:
        api_key = os.getenv("OPENAI_API_KEY", "")
        base_url = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1/chat/completions")
        default_model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

    if api_key:
        LLM_AVAILABLE = True
        print(f"[LLM] Using {LLM_PROVIDER.title()} — model: {default_model}")
    else:
        print(f"[LLM] No {LLM_PROVIDER.upper()}_API_KEY set")
else:
    print(f"[LLM] Unknown provider '{LLM_PROVIDER}'. Use: gemini, groq, or openai")


# ── Core LLM Call ────────────────────────────────────────────────────────

async def _call_llm(prompt: str, max_retries: int = 3) -> str:
    """Call the configured LLM provider with retry logic."""
    if not LLM_AVAILABLE:
        return _fallback_response(prompt)

    if LLM_PROVIDER == "gemini":
        return await _call_gemini(prompt, max_retries)
    else:
        return await _call_openai_compatible(prompt, max_retries)


async def _call_gemini(prompt: str, max_retries: int = 3) -> str:
    """Call Google Gemini API."""
    import google.generativeai as genai

    for attempt in range(max_retries):
        try:
            async with LLM_SEMAPHORE:
                await asyncio.sleep(1.5)
                response = await asyncio.to_thread(
                    gemini_model.generate_content,
                    prompt,
                    generation_config=genai.GenerationConfig(
                        temperature=0.3,
                        max_output_tokens=4096,
                    ),
                )
            return response.text
        except Exception as e:
            if attempt < max_retries - 1:
                await asyncio.sleep(2 ** attempt)
            else:
                return f"Error generating response: {str(e)[:200]}"

    return "Unable to generate response after retries."


async def _call_openai_compatible(prompt: str, max_retries: int = 3) -> str:
    """Call Groq/OpenAI/any OpenAI-compatible API via HTTP."""
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": default_model,
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.3,
        "max_tokens": 4096,
    }

    for attempt in range(max_retries):
        try:
            async with LLM_SEMAPHORE:
                await asyncio.sleep(1.0)
                async with httpx.AsyncClient(timeout=60.0) as client:
                    response = await client.post(base_url, headers=headers, json=payload)

            if response.status_code == 200:
                data = response.json()
                return data["choices"][0]["message"]["content"]
            elif response.status_code == 429:
                error_body = response.text.lower()
                if "insufficient" in error_body or "quota" in error_body or "limit reached" in error_body or "billing" in error_body:
                    # Fast fail for hard quota errors so the UI doesn't hang
                    return f"API error (429): Rate Limit or Quota Exceeded. Please check your API limits."
                
                # Rate limited — wait and retry without holding the semaphore
                wait = min(2 ** attempt * 2, 10)
                print(f"[LLM] Rate limited, waiting {wait}s...")
                await asyncio.sleep(wait)
            else:
                error_text = response.text[:200]
                if attempt < max_retries - 1:
                    await asyncio.sleep(2 ** attempt)
                else:
                    return f"API error ({response.status_code}): {error_text}"
        except Exception as e:
            if attempt < max_retries - 1:
                await asyncio.sleep(2 ** attempt)
            else:
                return f"Error: {str(e)[:200]}"

    return "Unable to generate response after retries."


def _fallback_response(prompt: str) -> str:
    """Generate a basic fallback when no LLM is configured."""
    if "summary" in prompt.lower() and "## 🎯" in prompt:
        return """## 🎯 What This Project Does
This project's purpose will be described once an API key is configured.

## 🏗️ How It Is Structured
Please set an API key in .env (GEMINI_API_KEY, GROQ_API_KEY, or OPENAI_API_KEY).

## 🚪 Entry Points
- Check the repo map for detected entry points.

## 📍 Start Here (New Developer Guide)
1. Set an API key in .env — see the supported providers below
2. Re-run the analysis to get full AI-powered insights
3. Use the chat feature to ask questions about the codebase

Supported providers: Gemini (free), Groq (free), OpenAI"""

    elif "JSON" in prompt or "json" in prompt:
        return "{}"

    elif "step-by-step" in prompt.lower() or "execution" in prompt.lower():
        return """## Execution Flow
1. The application starts from the detected entry point
2. Configure an API key for detailed execution flow analysis

## Alternate Flows
- Error handling flow
- Background processing flow"""

    return "Configure an API key in .env for AI-powered analysis."


# ── Function 1: Generate Summary (Tab 1) ─────────────────────────────────

async def generate_summary(repo_map: str, repo_name: str, stats: dict) -> str:
    """Generate structured markdown summary with 4 sections."""
    prompt = f"""You are a senior developer helping a new team member understand a codebase.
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
{repo_map}"""

    return await _call_llm(prompt)


# ── Function 2: Generate Module Descriptions (Tab 3) ─────────────────────

async def generate_module_descriptions(repo_map: str, modules: list) -> dict:
    """Generate plain-English descriptions for each module group."""
    module_names = [m.get("name", "unknown") for m in modules if m.get("name") != "(root)"]

    if not module_names:
        return {}

    module_list = ", ".join(module_names[:20])

    prompt = f"""Given this codebase repo map, describe each logical module group.
For each module, return a JSON object.

Respond ONLY with a valid JSON object in this exact format:
{{
  "module_name": {{
    "purpose": "one sentence — what this module does",
    "key_responsibility": "the single most important thing this module handles",
    "depends_on": ["list", "of", "other", "modules", "it", "imports"],
    "used_by": ["list", "of", "modules", "that", "import", "this", "one"]
  }}
}}

No markdown. No explanation. Only the JSON object.

Modules to describe: {module_list}

Repo Map:
{repo_map}"""

    response = await _call_llm(prompt)
    return _parse_json_response(response)


# ── Function 3: Generate Function Descriptions (Tab 4) ───────────────────

async def generate_function_descriptions(repo_map: str, definitions: list) -> dict:
    """Generate one-line descriptions for each function/class. Processes in batches."""
    if not definitions:
        return {}

    all_descriptions = {}

    batch_size = 25
    batches = []
    for i in range(0, len(definitions), batch_size):
        batch = definitions[i:i + batch_size]
        batch_text = "\n".join(
            f"  {d.get('file', '')}::{d.get('name', '')} ({d.get('type', 'function')})"
            for d in batch
        )
        batches.append((batch, batch_text))

    for batch, batch_text in batches:
        prompt = f"""For each function and class listed below, write a single plain-English sentence
describing what it does. Be specific to this codebase — not generic.

Respond ONLY with a valid JSON object:
{{ "filename::FunctionName": "one plain-English sentence describing what it does" }}

No markdown. No extra text. Only the JSON object.

Functions:
{batch_text}

Context — Repo Map:
{repo_map}"""

        response = await _call_llm(prompt)
        parsed = _parse_json_response(response)
        all_descriptions.update(parsed)

        if len(batches) > 1:
            await asyncio.sleep(1)

    return all_descriptions


# ── Function 4: Generate Execution Flow (Tab 5) ──────────────────────────

async def generate_execution_flow(repo_map: str, entry_points: list) -> str:
    """Generate step-by-step execution trace as markdown."""
    ep_list = ", ".join(entry_points) if entry_points else "No specific entry points detected"

    prompt = f"""Given this codebase, describe step-by-step exactly how the system executes —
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

Entry Points: {ep_list}

Repo Map:
{repo_map}"""

    return await _call_llm(prompt)


# ── Function 5: Generate README ──────────────────────────────────────────

async def generate_readme(repo_map: str, repo_name: str, language: str) -> str:
    """Generate a complete README.md file."""
    prompt = f"""You are a senior developer creating documentation for a project.
Given the repo map below for "{repo_name}" (Primary language: {language}), write a complete, professional README.md file.

Include the following sections (use standard markdown):
1. Project Title & Badges (make up a few relevant badges)
2. Description (What the project does and why it exists)
3. Key Features (Bullet points)
4. Architecture / Project Structure (Briefly explain the main folders/modules)
5. Prerequisites & Installation (Guess the standard steps based on the language, e.g. npm install, pip install requirements.txt)
6. Getting Started / Usage (How to run it)

Rules:
- Output ONLY valid markdown.
- Do NOT wrap the entire response in ```markdown tags. Just output the raw markdown text.
- Be specific to THIS codebase using actual names from the repo map.

Repo Map:
{repo_map}"""

    response = await _call_llm(prompt)
    
    # Clean up if the LLM still wrapped it in markdown code blocks
    if response.startswith("```markdown"):
        response = response[11:]
    if response.startswith("```md"):
        response = response[5:]
    if response.endswith("```"):
        response = response[:-3]
        
    return response.strip()


# ── Function 6: Chat ─────────────────────────────────────────────────────

async def chat(question: str, repo_map: str, history: list) -> str:
    """Answer a developer's question about the codebase with multi-turn context."""
    system_context = f"""You are a helpful expert on this specific codebase. Answer questions using
the repo map as your source of truth. Be concise and specific.
Always reference actual file names and function names when relevant.

Repo Map:
{repo_map}"""

    if LLM_PROVIDER == "gemini" and LLM_AVAILABLE:
        try:
            import google.generativeai as genai
            chat_session = gemini_model.start_chat(history=[])
            await asyncio.to_thread(chat_session.send_message, system_context)

            for msg in history:
                content = msg.get("content", "")
                if content:
                    await asyncio.to_thread(chat_session.send_message, content)

            response = await asyncio.to_thread(chat_session.send_message, question)
            return response.text
        except Exception as e:
            return f"Error: {str(e)[:200]}"

    elif LLM_PROVIDER in ("groq", "openai") and LLM_AVAILABLE:
        # Build messages array for OpenAI-compatible API
        messages = [{"role": "system", "content": system_context}]
        for msg in history:
            messages.append({
                "role": msg.get("role", "user"),
                "content": msg.get("content", ""),
            })
        messages.append({"role": "user", "content": question})

        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": default_model,
            "messages": messages,
            "temperature": 0.3,
            "max_tokens": 2048,
        }

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(base_url, headers=headers, json=payload)
                if response.status_code == 200:
                    data = response.json()
                    return data["choices"][0]["message"]["content"]
                else:
                    return f"API error ({response.status_code}): {response.text[:200]}"
        except Exception as e:
            return f"Error: {str(e)[:200]}"
    else:
        return _fallback_response(question)


# ── Function 7: Explain Security Vulnerabilities ─────────────────────────

async def explain_vulnerabilities(findings: list, repo_name: str) -> str:
    """Explain the security vulnerabilities found in the codebase and suggest remediations."""
    if not findings:
        return ""

    vuln_summary = "\n".join([f"- {f['file']}:{f['line']} ({f['vuln_type']}): {f['code_snippet']}" for f in findings])
    
    prompt = f"""
You are an expert Security Engineer reviewing the {repo_name} repository.
Static analysis has flagged the following potential security vulnerabilities:

{vuln_summary}

Please provide a concise but professional markdown summary of these findings.
For each unique vulnerability type found:
1. Briefly explain why it is dangerous in this context.
2. Provide a generic, safe code example of how to fix or mitigate the issue.

Keep the tone urgent but constructive.
    """.strip()

    try:
        response = await _call_llm(prompt)
        return response
    except Exception as e:
        print(f"Error generating security explanations: {e}")
        return ""


# ── Function 8: Analyze All (Parallel) ───────────────────────────────────

async def analyze_all(repo_map: str, parsed: dict, repo_name: str, security_findings: list = None) -> dict:
    """Run all LLM calls in parallel using asyncio.gather()."""
    language = parsed.get("primary_language", "unknown")
    
    tasks = [
        generate_summary(repo_map, repo_name, parsed.get("stats", {})),
        generate_module_descriptions(repo_map, parsed.get("modules", [])),
        generate_function_descriptions(repo_map, parsed.get("definitions", [])),
        generate_execution_flow(repo_map, parsed.get("entry_points", [])),
        generate_readme(repo_map, repo_name, language),
    ]

    if security_findings:
        tasks.append(explain_vulnerabilities(security_findings, repo_name))

    results = await asyncio.gather(*tasks, return_exceptions=True)

    # Convert exceptions to empty strings
    results = [r if not isinstance(r, Exception) else "" for r in results]

    return {
        "summary": results[0],
        "module_descriptions": results[1] if isinstance(results[1], dict) else {},
        "function_descriptions": results[2] if isinstance(results[2], dict) else {},
        "execution_flow": results[3],
        "readme": results[4],
        "security_explanations": results[5] if len(results) > 5 else "",
    }


# ── Helpers ──────────────────────────────────────────────────────────────

def _parse_json_response(text: str) -> dict:
    """Parse JSON from LLM response, handling markdown code blocks."""
    if not text:
        return {}

    text = text.strip()
    if text.startswith("```json"):
        text = text[7:]
    elif text.startswith("```"):
        text = text[3:]
    if text.endswith("```"):
        text = text[:-3]
    text = text.strip()

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r'\{[\s\S]*\}', text)
        if match:
            try:
                return json.loads(match.group())
            except json.JSONDecodeError:
                pass
        return {}
