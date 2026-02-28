"""
CodeLens — Repo Map Generator
Adapted from aider's repomap algorithm.
Scores and ranks files by importance, formats a compact text summary
for use as LLM context. Stays within a token budget.
"""

from collections import defaultdict
from typing import Dict, List, Any


def build_repo_map(parsed: dict, max_tokens: int = 8000) -> str:
    """
    Build a compact, ranked text summary of the codebase.
    Priority: entry points first, then most-imported files,
    then files with most definitions, then the rest.
    Truncate to max_tokens if needed, keeping highest-priority files.
    """
    flat_files = parsed.get("flat_files", [])
    definitions = parsed.get("definitions", [])
    imports = parsed.get("imports", [])
    entry_points = parsed.get("entry_points", [])
    stats = parsed.get("stats", {})

    if not flat_files:
        return "Empty repository — no source files found."

    # ── Step 1: Score every file ──────────────────────────────────────────

    file_scores = {}
    for f in flat_files:
        path = f["path"]
        score = 0

        # Entry points: highest priority
        if path in entry_points:
            score += 100

        # Count definitions in this file
        file_defs = [d for d in definitions if d.get("file") == path]
        score += len(file_defs) * 5

        # Deprioritize test files
        if _is_test_file(path):
            score -= 20

        # Deprioritize config/lock/doc files
        if _is_config_file(path):
            score = 0

        file_scores[path] = max(score, 0)

    # ── Step 2: Score based on import relationships ───────────────────────

    # Build import graph: which files import which other files
    import_targets = defaultdict(int)
    file_import_edges = []

    for imp in imports:
        source_file = imp.get("file", "")
        statement = imp.get("statement", "")

        # Try to resolve import target to a file in the repo
        targets = _resolve_import(statement, flat_files)
        for target in targets:
            import_targets[target] += 1
            file_import_edges.append((source_file, target))

    # Files imported by many others get bonus score
    for target, count in import_targets.items():
        if target in file_scores:
            file_scores[target] += count * 10

    # ── Step 3: Rank and select files ─────────────────────────────────────

    ranked_files = sorted(file_scores.items(), key=lambda x: x[1], reverse=True)

    # Group definitions by file
    defs_by_file = defaultdict(list)
    for d in definitions:
        defs_by_file[d["file"]].append(d)

    # ── Step 4: Build the text output ─────────────────────────────────────

    sections = []

    # Entry Points section
    if entry_points:
        sections.append("Entry Points:")
        for ep in entry_points:
            sections.append(f"  {ep}")
        sections.append("")

    # File sections — each ranked file with its definitions
    for path, score in ranked_files:
        if score == 0:
            continue

        file_defs = defs_by_file.get(path, [])
        if not file_defs and path not in entry_points:
            continue

        # Build purpose hint from module name
        purpose = _infer_purpose(path)
        header = f"{path}"
        if purpose:
            header += f" ({purpose})"
        header += ":"
        sections.append(header)

        # Group by class
        classes = [d for d in file_defs if d["type"] == "class"]
        standalone_funcs = [d for d in file_defs if d["type"] == "function"]
        methods_by_class = defaultdict(list)
        for d in file_defs:
            if d["type"] == "method" and d.get("parent_class"):
                methods_by_class[d["parent_class"]].append(d)

        for cls in classes:
            superclass = f"({cls['params']})" if cls.get("params") else ""
            sections.append(f"  class {cls['name']}{superclass}")
            for method in methods_by_class.get(cls["name"], []):
                params = method.get("params", "()")
                sections.append(f"    def {method['name']}{params}")

        for func in standalone_funcs:
            params = func.get("params", "()")
            sections.append(f"  def {func['name']}{params}")

        sections.append("")

    # Dependencies section
    if file_import_edges:
        seen_edges = set()
        dep_lines = []
        for source, target in file_import_edges:
            edge = (source, target)
            if edge not in seen_edges and source != target:
                seen_edges.add(edge)
                dep_lines.append(f"  {source} → {target}")

        if dep_lines:
            sections.append("Dependencies:")
            # Limit to top 20 most relevant dependency edges
            for line in dep_lines[:20]:
                sections.append(line)
            sections.append("")

    # Stats section
    total_files = stats.get("total_files", len(flat_files))
    total_lines = stats.get("total_lines", 0)
    primary_lang = stats.get("primary_language", "unknown")
    sections.append(f"Stats: {total_files} files | {total_lines:,} lines | Primary: {primary_lang}")

    # ── Step 5: Token budget truncation ───────────────────────────────────

    output = "\n".join(sections)
    estimated_tokens = len(output) // 4

    if estimated_tokens > max_tokens:
        # Truncate by removing lowest-scored file sections
        output = _truncate_to_budget(sections, max_tokens)

    return output


def _truncate_to_budget(sections: list, max_tokens: int) -> str:
    """Truncate output to fit within token budget, keeping entry points and stats."""
    # Always keep first section (entry points) and last section (stats)
    result = "\n".join(sections)
    estimated = len(result) // 4

    if estimated <= max_tokens:
        return result

    # Progressively remove sections from the end (before stats)
    while estimated > max_tokens and len(sections) > 3:
        # Find last file section (before stats/dependencies) and remove it
        # Remove from near the end but before the very last item
        remove_idx = len(sections) - 2
        # Find end of file block
        while remove_idx > 1 and sections[remove_idx] == "":
            remove_idx -= 1
        # Find start of file block
        start_idx = remove_idx
        while start_idx > 1 and sections[start_idx - 1] != "":
            start_idx -= 1

        if start_idx >= remove_idx:
            break

        sections = sections[:start_idx] + sections[remove_idx + 1:]
        result = "\n".join(sections)
        estimated = len(result) // 4

    return result


def _is_test_file(path: str) -> bool:
    """Check if a file is a test file."""
    name = path.split("/")[-1].lower()
    return (
        name.startswith("test_") or
        name.endswith("_test.py") or
        name.endswith(".test.js") or
        name.endswith(".test.ts") or
        name.endswith(".test.tsx") or
        name.endswith(".spec.js") or
        name.endswith(".spec.ts") or
        "/test/" in path.lower() or
        "/tests/" in path.lower() or
        "/__tests__/" in path.lower()
    )


def _is_config_file(path: str) -> bool:
    """Check if a file is a config/lock/doc file (exclude from repo map)."""
    name = path.split("/")[-1].lower()
    config_names = {
        "package.json", "package-lock.json", "tsconfig.json",
        "eslint.config.js", ".eslintrc.js", ".eslintrc.json",
        "prettier.config.js", ".prettierrc",
        "jest.config.js", "jest.config.ts",
        "webpack.config.js", "rollup.config.js",
        "babel.config.js", ".babelrc",
        "dockerfile", "docker-compose.yml",
        ".gitignore", ".gitattributes",
        "license", "license.md", "license.txt",
        "changelog.md", "changelog.txt",
        "contributing.md", "code_of_conduct.md",
        "makefile", "setup.py", "setup.cfg",
        "pyproject.toml", "tox.ini",
    }
    config_extensions = {".md", ".txt", ".rst", ".yml", ".yaml", ".toml", ".cfg", ".ini"}
    return name in config_names or path.split(".")[-1].lower() in {"md", "txt", "rst", "yml", "yaml", "toml", "cfg", "ini", "json"}


def _resolve_import(statement: str, flat_files: list) -> list:
    """Try to resolve an import statement to file paths in the repo."""
    targets = []
    all_paths = {f["path"] for f in flat_files}

    # Python: from X.Y import Z → X/Y.py or X/Y/__init__.py
    if statement.startswith("from ") or statement.startswith("import "):
        parts = statement.replace("from ", "").replace("import ", "").split()
        if parts:
            module_path = parts[0].replace(".", "/")
            candidates = [
                f"{module_path}.py",
                f"{module_path}/__init__.py",
                f"{module_path}.js",
                f"{module_path}.ts",
                f"{module_path}/index.js",
                f"{module_path}/index.ts",
            ]
            for candidate in candidates:
                # Check if any file path ends with this candidate
                for fp in all_paths:
                    if fp.endswith(candidate) or fp == candidate:
                        targets.append(fp)
                        break

    # JS: import X from './Y' → find Y.js or Y/index.js
    elif "require(" in statement or "from " in statement:
        # Extract the module path from quotes
        for quote in ['"', "'", '`']:
            if quote in statement:
                parts = statement.split(quote)
                if len(parts) >= 2:
                    module_path = parts[1].lstrip("./")
                    candidates = [
                        f"{module_path}",
                        f"{module_path}.js",
                        f"{module_path}.ts",
                        f"{module_path}/index.js",
                        f"{module_path}/index.ts",
                    ]
                    for candidate in candidates:
                        for fp in all_paths:
                            if fp.endswith(candidate) or fp == candidate:
                                targets.append(fp)
                                break
                break

    return targets[:3]  # Limit to avoid explosion


def _infer_purpose(path: str) -> str:
    """Infer a short purpose description from the file path."""
    name = path.split("/")[-1].lower().replace("_", " ").replace("-", " ")
    name = name.rsplit(".", 1)[0]  # Remove extension

    purpose_hints = {
        "main": "application entry",
        "app": "application setup",
        "server": "server configuration",
        "index": "module entry",
        "router": "URL routing",
        "routing": "URL routing",
        "routes": "route definitions",
        "models": "data models",
        "schema": "data schemas",
        "config": "configuration",
        "settings": "settings",
        "utils": "utility functions",
        "helpers": "helper functions",
        "middleware": "middleware",
        "auth": "authentication",
        "database": "database layer",
        "db": "database layer",
        "api": "API layer",
        "views": "view handlers",
        "controllers": "request handlers",
        "services": "business logic",
        "tests": "test suite",
    }

    for keyword, purpose in purpose_hints.items():
        if keyword in name:
            return purpose

    return ""
