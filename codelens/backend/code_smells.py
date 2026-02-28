"""
CodeLens — Code Smell Detector
Static analysis to detect common anti-patterns:
- Long functions (>50 lines)
- Too many parameters (>5)
- Deep nesting (>4 levels)
- God classes (>10 methods)
- Duplicate function names
- Long files (>500 lines)
"""

from typing import List, Dict, Any
from collections import Counter


SEVERITY = {"high": "🔴", "medium": "🟡", "low": "🟢"}


def detect_code_smells(parsed: dict) -> List[Dict[str, Any]]:
    """Run all smell detectors and return a sorted list of findings."""
    smells = []

    definitions = parsed.get("definitions", [])
    flat_files = parsed.get("flat_files", [])

    smells.extend(_detect_long_functions(definitions))
    smells.extend(_detect_too_many_params(definitions))
    smells.extend(_detect_god_classes(definitions))
    smells.extend(_detect_duplicate_names(definitions))
    smells.extend(_detect_long_files(flat_files))
    smells.extend(_detect_deep_nesting(flat_files))

    # Sort by severity: high first, then medium, then low
    severity_order = {"high": 0, "medium": 1, "low": 2}
    smells.sort(key=lambda s: severity_order.get(s["severity"], 3))

    return smells


def _detect_long_functions(definitions: list) -> list:
    """Functions > 50 lines are hard to maintain."""
    smells = []
    for d in definitions:
        if d.get("type") in ("function", "method"):
            line_count = d.get("end_line", 0) - d.get("line", 0)
            if line_count > 100:
                smells.append({
                    "type": "Long Function",
                    "severity": "high",
                    "file": d.get("file", ""),
                    "line": d.get("line", 0),
                    "name": d.get("name", ""),
                    "detail": f"{line_count} lines — functions over 50 lines are hard to test and maintain",
                    "suggestion": "Break into smaller functions with clear single responsibilities",
                })
            elif line_count > 50:
                smells.append({
                    "type": "Long Function",
                    "severity": "medium",
                    "file": d.get("file", ""),
                    "line": d.get("line", 0),
                    "name": d.get("name", ""),
                    "detail": f"{line_count} lines — consider breaking into smaller pieces",
                    "suggestion": "Extract helper functions for distinct logical blocks",
                })
    return smells


def _detect_too_many_params(definitions: list) -> list:
    """Functions with > 5 parameters suggest poor abstraction."""
    smells = []
    for d in definitions:
        params = d.get("params", "")
        if params:
            # Count commas + 1, minus 'self'
            param_list = [p.strip() for p in params.strip("()").split(",") if p.strip()]
            param_list = [p for p in param_list if p not in ("self", "cls")]
            count = len(param_list)

            if count > 7:
                smells.append({
                    "type": "Too Many Parameters",
                    "severity": "high",
                    "file": d.get("file", ""),
                    "line": d.get("line", 0),
                    "name": d.get("name", ""),
                    "detail": f"{count} parameters — hard to call correctly and test",
                    "suggestion": "Group related params into a config object or dataclass",
                })
            elif count > 5:
                smells.append({
                    "type": "Too Many Parameters",
                    "severity": "medium",
                    "file": d.get("file", ""),
                    "line": d.get("line", 0),
                    "name": d.get("name", ""),
                    "detail": f"{count} parameters — consider grouping related parameters",
                    "suggestion": "Use a configuration object or builder pattern",
                })
    return smells


def _detect_god_classes(definitions: list) -> list:
    """Classes with > 10 methods may be doing too much."""
    smells = []
    class_methods = Counter()
    class_info = {}

    for d in definitions:
        if d.get("type") == "class":
            class_info[d["name"]] = d
        elif d.get("type") == "method" and d.get("parent_class"):
            class_methods[d["parent_class"]] += 1

    for cls_name, count in class_methods.items():
        if count > 15:
            info = class_info.get(cls_name, {})
            smells.append({
                "type": "God Class",
                "severity": "high",
                "file": info.get("file", ""),
                "line": info.get("line", 0),
                "name": cls_name,
                "detail": f"{count} methods — this class likely has too many responsibilities",
                "suggestion": "Split into smaller, focused classes using composition",
            })
        elif count > 10:
            info = class_info.get(cls_name, {})
            smells.append({
                "type": "God Class",
                "severity": "medium",
                "file": info.get("file", ""),
                "line": info.get("line", 0),
                "name": cls_name,
                "detail": f"{count} methods — consider if this class does too much",
                "suggestion": "Extract related methods into separate helper classes",
            })
    return smells


def _detect_duplicate_names(definitions: list) -> list:
    """Same function name in multiple files can cause confusion."""
    smells = []
    name_files = {}

    for d in definitions:
        if d.get("type") in ("function", "method"):
            name = d.get("name", "")
            if name.startswith("_") or name in ("__init__", "__str__", "__repr__",
                                                   "setUp", "tearDown", "render",
                                                   "get", "post", "put", "delete",
                                                   "toString", "equals", "hashCode"):
                continue
            if name not in name_files:
                name_files[name] = []
            name_files[name].append(d.get("file", ""))

    for name, files in name_files.items():
        unique_files = list(set(files))
        if len(unique_files) >= 3:
            smells.append({
                "type": "Duplicate Function Name",
                "severity": "low",
                "file": unique_files[0],
                "line": 0,
                "name": name,
                "detail": f"'{name}' appears in {len(unique_files)} files — may cause confusion",
                "suggestion": "Use more specific names or namespace via classes/modules",
            })
    return smells


def _detect_long_files(flat_files: list) -> list:
    """Files > 500 lines often need splitting."""
    smells = []
    for f in flat_files:
        lines = f.get("line_count", 0)
        if lines > 800:
            smells.append({
                "type": "Long File",
                "severity": "high",
                "file": f.get("path", ""),
                "line": 0,
                "name": f.get("path", "").split("/")[-1],
                "detail": f"{lines} lines — large files are hard to navigate and maintain",
                "suggestion": "Split into multiple files by logical responsibility",
            })
        elif lines > 500:
            smells.append({
                "type": "Long File",
                "severity": "medium",
                "file": f.get("path", ""),
                "line": 0,
                "name": f.get("path", "").split("/")[-1],
                "detail": f"{lines} lines — consider splitting for readability",
                "suggestion": "Extract related functions into separate modules",
            })
    return smells


def _detect_deep_nesting(flat_files: list) -> list:
    """Files with deeply nested code (>4 indent levels) are hard to follow."""
    smells = []
    for f in flat_files:
        content = f.get("content", "")
        if not content:
            continue

        max_indent = 0
        for line in content.split("\n"):
            stripped = line.lstrip()
            if stripped and not stripped.startswith("#") and not stripped.startswith("//"):
                indent = len(line) - len(stripped)
                spaces = indent if line[0:1] == " " else indent * 4  # tabs → 4 spaces
                level = spaces // 4
                max_indent = max(max_indent, level)

        if max_indent > 6:
            smells.append({
                "type": "Deep Nesting",
                "severity": "high",
                "file": f.get("path", ""),
                "line": 0,
                "name": f.get("path", "").split("/")[-1],
                "detail": f"Max indent depth: {max_indent} levels — very hard to follow",
                "suggestion": "Use early returns, guard clauses, or extract helper functions",
            })
        elif max_indent > 4:
            smells.append({
                "type": "Deep Nesting",
                "severity": "medium",
                "file": f.get("path", ""),
                "line": 0,
                "name": f.get("path", "").split("/")[-1],
                "detail": f"Max indent depth: {max_indent} levels — consider simplifying",
                "suggestion": "Flatten with early returns or decompose into smaller functions",
            })
    return smells


def summarize_smells(smells: list) -> dict:
    """Generate summary statistics for code smells."""
    if not smells:
        return {"total": 0, "high": 0, "medium": 0, "low": 0, "types": {}}

    by_severity = Counter(s["severity"] for s in smells)
    by_type = Counter(s["type"] for s in smells)

    return {
        "total": len(smells),
        "high": by_severity.get("high", 0),
        "medium": by_severity.get("medium", 0),
        "low": by_severity.get("low", 0),
        "types": dict(by_type),
    }
