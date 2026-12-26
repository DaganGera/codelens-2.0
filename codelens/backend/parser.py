"""
CodeLens — Parser Module
Uses tree-sitter to extract classes, functions, and imports from source files.
Builds file tree, flat files, modules, definitions, and stats.
"""

import os
from pathlib import Path
from typing import Dict, List, Any, Optional, Tuple
from collections import Counter, defaultdict
import warnings

warnings.filterwarnings("ignore", category=DeprecationWarning)

# tree-sitter imports
from tree_sitter import Language, Parser

# Language grammars
import tree_sitter_python
import tree_sitter_javascript
import tree_sitter_typescript
import tree_sitter_java

# ── Language Setup ──────────────────────────────────────────────────────────

LANGUAGE_MAP = {
    ".py": "python",
    ".js": "javascript",
    ".jsx": "javascript",
    ".ts": "typescript",
    ".tsx": "tsx",
    ".java": "java",
    ".go": "go",
}

LANGUAGE_GRAMMARS = {}

def _init_grammars():
    """Initialize tree-sitter language grammars."""
    global LANGUAGE_GRAMMARS
    try:
        LANGUAGE_GRAMMARS["python"] = Language(tree_sitter_python.language())
    except Exception:
        pass
    try:
        LANGUAGE_GRAMMARS["javascript"] = Language(tree_sitter_javascript.language())
    except Exception:
        pass
    try:
        LANGUAGE_GRAMMARS["typescript"] = Language(tree_sitter_typescript.language_typescript())
    except Exception:
        pass
    try:
        LANGUAGE_GRAMMARS["tsx"] = Language(tree_sitter_typescript.language_tsx())
    except Exception:
        pass
    try:
        LANGUAGE_GRAMMARS["java"] = Language(tree_sitter_java.language())
    except Exception:
        pass

_init_grammars()


# ── Skip Patterns ───────────────────────────────────────────────────────────

SKIP_DIRS = {
    ".git", "node_modules", "__pycache__", "dist", "build", ".venv",
    "venv", "vendor", ".idea", ".vscode", ".next", ".nuxt", "coverage",
    ".tox", ".mypy_cache", ".pytest_cache", "egg-info", ".eggs",
    ".gradle", "target", "bin", "obj", ".svn", ".hg",
}

SKIP_EXTENSIONS = {
    ".min.js", ".min.css", ".lock", ".sum", ".map",
    ".png", ".jpg", ".jpeg", ".gif", ".svg", ".ico", ".webp",
    ".woff", ".woff2", ".ttf", ".eot", ".otf",
    ".pdf", ".doc", ".docx", ".xls", ".xlsx",
    ".zip", ".tar", ".gz", ".bz2", ".7z", ".rar",
    ".exe", ".dll", ".so", ".dylib", ".o", ".a",
    ".pyc", ".pyo", ".class", ".jar",
    ".mp3", ".mp4", ".avi", ".mov", ".wav",
    ".db", ".sqlite", ".sqlite3",
}

SKIP_FILES = {
    "package-lock.json", "yarn.lock", "pnpm-lock.yaml",
    "Cargo.lock", "poetry.lock", "go.sum", "composer.lock",
    "Gemfile.lock", "Pipfile.lock",
}

# ── Entry Point Detection ───────────────────────────────────────────────────

ENTRY_POINT_NAMES = {
    "main.py", "app.py", "server.py", "index.js", "index.ts",
    "manage.py", "__main__.py", "Application.java", "main.go",
    "app.js", "server.js", "index.jsx", "index.tsx", "app.ts",
    "wsgi.py", "asgi.py", "cli.py", "run.py",
}


# ── AST Extraction ──────────────────────────────────────────────────────────

def _extract_definitions_python(root_node, source_code: bytes) -> Tuple[List[Dict], List[Dict]]:
    """Extract class and function definitions from Python AST."""
    definitions = []
    imports = []

    def walk(node, parent_class=None):
        if node.type == "class_definition":
            name_node = node.child_by_field_name("name")
            if name_node:
                name = name_node.text.decode("utf-8")
                # Try to get docstring
                docstring = _get_python_docstring(node, source_code)
                # Get superclasses
                superclasses = _get_python_superclasses(node, source_code)
                definitions.append({
                    "type": "class",
                    "name": name,
                    "line": node.start_point[0] + 1,
                    "end_line": node.end_point[0] + 1,
                    "params": superclasses,
                    "docstring": docstring,
                    "parent_class": parent_class,
                })
                # Walk children for methods
                body = node.child_by_field_name("body")
                if body:
                    for child in body.children:
                        walk(child, parent_class=name)

        elif node.type == "function_definition":
            name_node = node.child_by_field_name("name")
            if name_node:
                name = name_node.text.decode("utf-8")
                params = _get_python_params(node, source_code)
                docstring = _get_python_docstring(node, source_code)
                definitions.append({
                    "type": "method" if parent_class else "function",
                    "name": name,
                    "line": node.start_point[0] + 1,
                    "end_line": node.end_point[0] + 1,
                    "params": params,
                    "docstring": docstring,
                    "parent_class": parent_class,
                })

        elif node.type in ("import_statement", "import_from_statement"):
            import_text = node.text.decode("utf-8").strip()
            imports.append({"statement": import_text, "line": node.start_point[0] + 1})

        else:
            for child in node.children:
                walk(child, parent_class)

    for child in root_node.children:
        walk(child)

    return definitions, imports


def _extract_definitions_js(root_node, source_code: bytes) -> Tuple[List[Dict], List[Dict]]:
    """Extract class and function definitions from JavaScript/TypeScript AST."""
    definitions = []
    imports = []

    def walk(node, parent_class=None):
        if node.type == "class_declaration":
            name_node = node.child_by_field_name("name")
            if name_node:
                name = name_node.text.decode("utf-8")
                definitions.append({
                    "type": "class",
                    "name": name,
                    "line": node.start_point[0] + 1,
                    "end_line": node.end_point[0] + 1,
                    "params": "",
                    "docstring": "",
                    "parent_class": parent_class,
                })
                body = node.child_by_field_name("body")
                if body:
                    for child in body.children:
                        walk(child, parent_class=name)

        elif node.type in ("function_declaration", "method_definition"):
            name_node = node.child_by_field_name("name")
            if name_node:
                name = name_node.text.decode("utf-8")
                params = _get_js_params(node, source_code)
                definitions.append({
                    "type": "method" if parent_class else "function",
                    "name": name,
                    "line": node.start_point[0] + 1,
                    "end_line": node.end_point[0] + 1,
                    "params": params,
                    "docstring": "",
                    "parent_class": parent_class,
                })

        elif node.type == "variable_declarator":
            # Handle: const foo = function() {} or const foo = () => {}
            name_node = node.child_by_field_name("name")
            value_node = node.child_by_field_name("value")
            if name_node and value_node and value_node.type in ("arrow_function", "function_expression", "function"):
                name = name_node.text.decode("utf-8")
                params = _get_js_params(value_node, source_code)
                definitions.append({
                    "type": "function",
                    "name": name,
                    "line": node.start_point[0] + 1,
                    "end_line": node.end_point[0] + 1,
                    "params": params,
                    "docstring": "",
                    "parent_class": parent_class,
                })

        elif node.type in ("import_statement", "import_declaration"):
            import_text = node.text.decode("utf-8").strip()
            imports.append({"statement": import_text, "line": node.start_point[0] + 1})

        # Recurse
        if node.type not in ("class_declaration",):
            for child in node.children:
                walk(child, parent_class)

    for child in root_node.children:
        walk(child)

    return definitions, imports


def _extract_definitions_java(root_node, source_code: bytes) -> Tuple[List[Dict], List[Dict]]:
    """Extract class and method definitions from Java AST."""
    definitions = []
    imports = []

    def walk(node, parent_class=None):
        if node.type == "class_declaration":
            name_node = node.child_by_field_name("name")
            if name_node:
                name = name_node.text.decode("utf-8")
                definitions.append({
                    "type": "class",
                    "name": name,
                    "line": node.start_point[0] + 1,
                    "end_line": node.end_point[0] + 1,
                    "params": "",
                    "docstring": "",
                    "parent_class": parent_class,
                })
                body = node.child_by_field_name("body")
                if body:
                    for child in body.children:
                        walk(child, parent_class=name)

        elif node.type == "method_declaration":
            name_node = node.child_by_field_name("name")
            if name_node:
                name = name_node.text.decode("utf-8")
                params_node = node.child_by_field_name("parameters")
                params = params_node.text.decode("utf-8") if params_node else "()"
                definitions.append({
                    "type": "method",
                    "name": name,
                    "line": node.start_point[0] + 1,
                    "end_line": node.end_point[0] + 1,
                    "params": params,
                    "docstring": "",
                    "parent_class": parent_class,
                })

        elif node.type == "import_declaration":
            import_text = node.text.decode("utf-8").strip()
            imports.append({"statement": import_text, "line": node.start_point[0] + 1})

        else:
            for child in node.children:
                walk(child, parent_class)

    for child in root_node.children:
        walk(child)

    return definitions, imports


# ── Helper Functions ────────────────────────────────────────────────────────

def _get_python_docstring(node, source_code: bytes) -> str:
    """Extract docstring from a Python function/class node."""
    body = node.child_by_field_name("body")
    if body and body.children:
        first_stmt = body.children[0]
        if first_stmt.type == "expression_statement":
            expr = first_stmt.children[0] if first_stmt.children else None
            if expr and expr.type == "string":
                docstring = expr.text.decode("utf-8").strip("\"'").strip()
                return docstring[:200]  # Truncate long docstrings
    return ""


def _get_python_superclasses(node, source_code: bytes) -> str:
    """Get superclass names from a Python class definition."""
    for child in node.children:
        if child.type == "argument_list":
            return child.text.decode("utf-8")
    return ""


def _get_python_params(node, source_code: bytes) -> str:
    """Get parameters from a Python function definition."""
    params_node = node.child_by_field_name("parameters")
    if params_node:
        return params_node.text.decode("utf-8")
    return "()"


def _get_js_params(node, source_code: bytes) -> str:
    """Get parameters from a JS function/arrow function."""
    params_node = node.child_by_field_name("parameters")
    if params_node:
        return params_node.text.decode("utf-8")
    # Arrow functions might have a single param without parens
    for child in node.children:
        if child.type == "formal_parameters":
            return child.text.decode("utf-8")
    return "()"


def _should_skip(path: Path, root: Path) -> bool:
    """Check if a file/directory should be skipped."""
    # Check directory names
    for part in path.relative_to(root).parts:
        if part in SKIP_DIRS:
            return True
        if part.startswith(".") and part not in (".", ".."):
            return True

    if path.is_file():
        # Check skip files
        if path.name in SKIP_FILES:
            return True
        # Check skip extensions
        suffix = path.suffix.lower()
        if suffix in SKIP_EXTENSIONS:
            return True
        # Check compound extensions like .min.js
        name_lower = path.name.lower()
        for skip_ext in SKIP_EXTENSIONS:
            if name_lower.endswith(skip_ext):
                return True

    return False


def _detect_language(path: Path) -> Optional[str]:
    """Detect programming language from file extension."""
    suffix = path.suffix.lower()
    return LANGUAGE_MAP.get(suffix)


def _read_file_safe(path: Path, max_size: int = 1_000_000) -> Optional[str]:
    """Read a file safely, returning None if too large or binary."""
    try:
        size = path.stat().st_size
        if size > max_size:
            return None
        with open(path, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()
    except Exception:
        return None


# ── Main Parse Function ─────────────────────────────────────────────────────

def parse_codebase(root_path: str) -> dict:
    """
    Walk the codebase and extract full structural data.
    Returns a dict matching the ParsedRepo schema.
    """
    root = Path(root_path)
    if not root.exists():
        return _empty_result()

    # Collect all files
    all_files = []
    language_counter = Counter()
    total_lines = 0
    all_definitions = []
    all_imports = []
    entry_points = []
    module_files = defaultdict(list)  # module_name -> list of files

    # Walk directory
    real_root = root.resolve()
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        # A repo can contain symlinks to files outside it. Never read those.
        if not path.resolve().is_relative_to(real_root):
            continue
        if _should_skip(path, root):
            continue

        rel_path = str(path.relative_to(root)).replace("\\", "/")
        language = _detect_language(path)
        content = _read_file_safe(path)

        if content is None:
            continue

        line_count = content.count("\n") + 1
        total_lines += line_count
        size_bytes = path.stat().st_size

        # Check if entry point
        is_entry = path.name in ENTRY_POINT_NAMES
        if is_entry:
            entry_points.append(rel_path)

        # Determine module from directory
        rel_parts = Path(rel_path).parts
        if len(rel_parts) > 1:
            module_name = rel_parts[0]
        else:
            module_name = "(root)"
        module_files[module_name].append(rel_path)

        # Count languages
        if language:
            language_counter[language] += 1

        # Build flat file entry
        file_info = {
            "path": rel_path,
            "language": language or "other",
            "size_bytes": size_bytes,
            "line_count": line_count,
            "is_entry_point": is_entry,
            "content": content,
        }
        all_files.append(file_info)

        # Parse with tree-sitter if supported
        if language and language in LANGUAGE_GRAMMARS:
            try:
                parser = Parser(LANGUAGE_GRAMMARS[language])
                tree = parser.parse(bytes(content, "utf-8"))

                if language == "python":
                    defs, imps = _extract_definitions_python(tree.root_node, bytes(content, "utf-8"))
                elif language in ("javascript", "typescript", "tsx"):
                    defs, imps = _extract_definitions_js(tree.root_node, bytes(content, "utf-8"))
                elif language == "java":
                    defs, imps = _extract_definitions_java(tree.root_node, bytes(content, "utf-8"))
                else:
                    defs, imps = [], []

                # Add file path to each definition
                for d in defs:
                    d["file"] = rel_path
                    d["module"] = module_name
                all_definitions.extend(defs)

                # Add file path to each import
                for imp in imps:
                    imp["file"] = rel_path
                all_imports.extend(imps)

            except Exception:
                pass  # Skip files that fail to parse

    # Build file tree (nested structure)
    file_tree = _build_file_tree(root, all_files)

    # Build modules
    modules = _build_modules(module_files, all_definitions, all_imports)

    # Determine primary language
    primary_language = language_counter.most_common(1)[0][0] if language_counter else "unknown"

    # Build stats
    stats = {
        "total_files": len(all_files),
        "total_lines": total_lines,
        "primary_language": primary_language,
        "language_breakdown": dict(language_counter),
    }

    return {
        "file_tree": file_tree,
        "flat_files": [
            {k: v for k, v in f.items() if k != "content"}
            for f in all_files
        ],
        "flat_files_with_content": all_files,  # Internal use for code preview
        "modules": modules,
        "definitions": all_definitions,
        "imports": all_imports,
        "entry_points": entry_points,
        "primary_language": primary_language,
        "stats": stats,
    }


def _build_file_tree(root: Path, all_files: list) -> list:
    """Build nested file tree structure for D3 visualization."""
    tree = {}

    for f in all_files:
        parts = f["path"].split("/")
        current = tree
        for i, part in enumerate(parts):
            if i == len(parts) - 1:
                # File node
                current.setdefault("_files", []).append({
                    "name": part,
                    "type": "file",
                    "language": f["language"],
                    "size": f["size_bytes"],
                    "line_count": f["line_count"],
                    "is_entry": f["is_entry_point"],
                    "path": f["path"],
                })
            else:
                # Directory node
                current.setdefault("_dirs", {})
                if part not in current["_dirs"]:
                    current["_dirs"][part] = {}
                current = current["_dirs"][part]

    def _dict_to_list(d, name="root"):
        children = []
        # Add subdirectories
        for dir_name, dir_content in sorted(d.get("_dirs", {}).items()):
            children.append(_dict_to_list(dir_content, dir_name))
        # Add files
        for f in sorted(d.get("_files", []), key=lambda x: x["name"]):
            children.append(f)

        file_count = sum(1 for c in children if c.get("type") == "file")
        dir_count = sum(1 for c in children if c.get("type") == "directory")

        return {
            "name": name,
            "type": "directory",
            "children": children,
            "file_count": file_count + sum(
                c.get("file_count", 0) for c in children if c.get("type") == "directory"
            ),
        }

    result = _dict_to_list(tree)
    return result.get("children", [])


def _build_modules(module_files: dict, definitions: list, imports: list) -> list:
    """Build logical module groups from directory structure."""
    modules = []
    for module_name, files in sorted(module_files.items()):
        mod_defs = [d for d in definitions if d.get("module") == module_name]
        mod_imports = [i for i in imports if i.get("file", "").startswith(module_name + "/") or
                       (module_name == "(root)" and "/" not in i.get("file", ""))]

        modules.append({
            "name": module_name,
            "files": files,
            "file_count": len(files),
            "definition_count": len(mod_defs),
            "classes": [d["name"] for d in mod_defs if d["type"] == "class"],
            "functions": [d["name"] for d in mod_defs if d["type"] in ("function", "method")],
        })

    return modules


def _empty_result() -> dict:
    """Return an empty ParsedRepo-compatible dict."""
    return {
        "file_tree": [],
        "flat_files": [],
        "flat_files_with_content": [],
        "modules": [],
        "definitions": [],
        "imports": [],
        "entry_points": [],
        "primary_language": "unknown",
        "stats": {"total_files": 0, "total_lines": 0, "primary_language": "unknown", "language_breakdown": {}},
    }
