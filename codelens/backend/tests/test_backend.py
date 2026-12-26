import asyncio
import io
import os
import sys
import zipfile

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import ingestion  # noqa: E402
from graph import _resolve_import_target, build_dependency_graph  # noqa: E402
from parser import parse_codebase  # noqa: E402
from security_scan import scan_files_for_vulnerabilities  # noqa: E402


def make_zip(files):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        for name, data in files.items():
            zf.writestr(name, data)
    return buf.getvalue()


@pytest.fixture
def temp_dir(tmp_path, monkeypatch):
    monkeypatch.setattr(ingestion, "TEMP_DIR", tmp_path / "repos")
    monkeypatch.setattr(ingestion, "schedule_cleanup", lambda *a, **k: None)
    return tmp_path / "repos"


def test_symlink_out_of_the_repo_is_not_read(tmp_path):
    secret = tmp_path / "secret.py"
    secret.write_text("TOKEN = 'do-not-leak'\n")
    repo = tmp_path / "repo"
    repo.mkdir()
    (repo / "main.py").write_text("print('hi')\n")
    (repo / "config.py").symlink_to(secret)
    assert "do-not-leak" not in str(parse_codebase(str(repo)))


def test_zip_with_one_folder_is_unwrapped(temp_dir):
    result = asyncio.run(ingestion.ingest_zip(make_zip({"proj/main.py": "x = 1\n"}), "a.zip"))
    assert result["error"] is None and result["repo_name"] == "proj"
    assert os.path.exists(os.path.join(result["local_path"], "main.py"))


def test_zip_that_unpacks_too_large_is_refused(temp_dir, monkeypatch):
    monkeypatch.setattr(ingestion, "MAX_UNPACKED_BYTES", 1000, raising=False)
    result = asyncio.run(ingestion.ingest_zip(make_zip({"big.py": "a" * 5000}), "a.zip"))
    assert "too large" in (result["error"] or "")
    assert not any(temp_dir.iterdir())


def test_import_matches_whole_path_segments():
    assert _resolve_import_target("import os", {"src/macos.py"}) == []
    assert _resolve_import_target("import utils", {"src/utils.py"}) == ["src/utils.py"]
    assert _resolve_import_target("import x from './'", {"a.js", "b.js"}) == []


def test_graph_styles_each_node_separately():
    files = [{"path": p} for p in ("a.py", "b.py", "c.py", "d.py", "e.py")]
    imports = [{"file": s, "statement": f"import {t}"} for s in ("c.py", "d.py", "e.py") for t in ("a", "b")]
    styles = [l for l in build_dependency_graph(imports, files).splitlines() if l.strip().startswith("style")]
    assert len(styles) == 2 and all("," not in l.split()[1] for l in styles)


def test_regex_exec_is_not_reported_as_code_execution():
    scan = lambda path, code: [f["vuln_type"] for f in scan_files_for_vulnerabilities([{"path": path, "content": code}])]
    assert scan("a.js", "const m = pattern.exec(text)") == []
    assert scan("a.py", "exec(user_code)") == ["unsafe_exec"]


def test_eval_method_is_not_reported_but_eval_is():
    scan = lambda code: [f["vuln_type"] for f in scan_files_for_vulnerabilities([{"path": "a", "content": code}])]
    assert scan("model.eval()") == []
    assert scan("eval(x)") == scan("window.eval(x)") == ["unsafe_eval"]
