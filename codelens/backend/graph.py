"""
CodeLens — Dependency Graph Builder
Uses networkx to build a directed graph of file dependencies.
Outputs a Mermaid.js flowchart string for frontend rendering.
"""

import networkx as nx
from collections import defaultdict
from typing import Dict, List, Any


def build_dependency_graph(imports: list, flat_files: list, max_nodes: int = 20) -> str:
    """
    Build a directed graph of file dependencies and output as Mermaid flowchart.
    Limits to max_nodes most connected files for readability.
    """
    if not imports:
        return "graph TD\n    A[No dependencies detected]"

    G = nx.DiGraph()
    all_paths = {f["path"] for f in flat_files}

    # Add edges from import relationships
    for imp in imports:
        source = imp.get("file", "")
        statement = imp.get("statement", "")

        if not source:
            continue

        targets = _resolve_import_target(statement, all_paths)
        for target in targets:
            if source != target:
                G.add_edge(source, target)

    if not G.edges():
        return "graph TD\n    A[No file-level dependencies detected]"

    # If too many nodes, keep only the most connected
    if len(G.nodes()) > max_nodes:
        # Score nodes by degree (in + out)
        node_scores = {n: G.degree(n) for n in G.nodes()}
        top_nodes = sorted(node_scores, key=node_scores.get, reverse=True)[:max_nodes]
        G = G.subgraph(top_nodes).copy()

    # Generate Mermaid flowchart
    mermaid_lines = ["graph TD"]

    # Assign short IDs to nodes
    node_ids = {}
    for i, node in enumerate(sorted(G.nodes())):
        node_id = f"N{i}"
        node_ids[node] = node_id
        # Use just filename for readability
        label = node.split("/")[-1]
        mermaid_lines.append(f'    {node_id}["{label}"]')

    # Add edges
    for source, target in G.edges():
        if source in node_ids and target in node_ids:
            mermaid_lines.append(f"    {node_ids[source]} --> {node_ids[target]}")

    # Add styling for entry points or important nodes
    # Nodes with high in-degree get a different style
    high_degree = [n for n in G.nodes() if G.in_degree(n) >= 3]
    if high_degree:
        # Mermaid's style statement takes one node, so write one per node
        for n in high_degree:
            mermaid_lines.append(f"    style {node_ids[n]} fill:#58A6FF,stroke:#333,stroke-width:2px,color:#fff")

    return "\n".join(mermaid_lines)


def _find_path(candidate: str, all_paths: set) -> str | None:
    """Shortest repo path that equals the candidate or ends with it as whole segments."""
    if not candidate.strip("/"):
        return None
    matches = [p for p in all_paths if p == candidate or p.endswith("/" + candidate)]
    return min(matches, key=lambda p: (len(p), p)) if matches else None


def _resolve_import_target(statement: str, all_paths: set) -> list:
    """Resolve an import statement to file paths in the repo."""
    targets = []

    # Python imports
    if statement.startswith("from ") or statement.startswith("import "):
        parts = statement.replace("from ", "").replace("import ", "").split()
        if parts:
            module_path = parts[0].replace(".", "/")
            candidates = [
                f"{module_path}.py",
                f"{module_path}/__init__.py",
            ]
            for c in candidates:
                found = _find_path(c, all_paths)
                if found:
                    targets.append(found)

    # JS/TS imports
    for quote in ['"', "'", '`']:
        if quote in statement:
            parts = statement.split(quote)
            if len(parts) >= 2:
                module_path = parts[1].lstrip("./")
                candidates = [
                    module_path,
                    f"{module_path}.js",
                    f"{module_path}.ts",
                    f"{module_path}.jsx",
                    f"{module_path}.tsx",
                    f"{module_path}/index.js",
                    f"{module_path}/index.ts",
                ]
                for c in candidates:
                    found = _find_path(c, all_paths)
                    if found:
                        targets.append(found)
            break

    return targets[:3]
