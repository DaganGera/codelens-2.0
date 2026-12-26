"""
CodeLens — Ingestion Module
GitHub clone (shallow) + ZIP file extraction + cleanup scheduling.
"""

import git
import uuid
import shutil
import os
import re
import zipfile
import tempfile
import threading
from pathlib import Path

# CRITICAL: Always use system temp directory (outside the project tree) so that
# uvicorn's --reload watcher doesn't see Python files in cloned repos and
# restart the server mid-analysis.
TEMP_DIR = Path(tempfile.gettempdir()) / "codelens_repos"

# Refuse ZIP files that unpack to more than this
MAX_UNPACKED_BYTES = 500 * 1024 * 1024

# Regex for validating GitHub URLs
GITHUB_URL_PATTERN = re.compile(
    r"^https?://github\.com/([a-zA-Z0-9\-_.]+)/([a-zA-Z0-9\-_.]+?)(?:\.git)?/?$"
)


async def ingest_github(url: str) -> dict:
    """
    Shallow-clone a public GitHub repo.
    Returns: { job_id, local_path, repo_name, error }
    """
    # Validate URL format
    match = GITHUB_URL_PATTERN.match(url.strip())
    if not match:
        return {
            "job_id": None,
            "local_path": None,
            "repo_name": None,
            "error": "Invalid GitHub URL. Expected format: https://github.com/org/repo",
        }

    org, repo = match.group(1), match.group(2)
    repo_name = f"{org}/{repo}"
    job_id = str(uuid.uuid4())[:8]
    local_path = TEMP_DIR / job_id

    try:
        local_path.mkdir(parents=True, exist_ok=True)

        # Shallow clone with depth=1 for speed — only gets latest commit
        git.Repo.clone_from(
            url.strip(),
            str(local_path),
            depth=1,
            single_branch=True,
            no_checkout=False,
        )

        # Schedule cleanup after 10 minutes
        schedule_cleanup(str(local_path), minutes=10)

        return {
            "job_id": job_id,
            "local_path": str(local_path),
            "repo_name": repo_name,
            "error": None,
        }

    except git.exc.GitCommandError as e:
        # Clean up on failure
        if local_path.exists():
            shutil.rmtree(str(local_path), ignore_errors=True)

        error_msg = str(e).lower()
        if "not found" in error_msg or "404" in error_msg:
            return {
                "job_id": job_id,
                "local_path": None,
                "repo_name": repo_name,
                "error": "Repository not found. Check the URL or ensure the repo is public.",
            }
        elif "authentication" in error_msg or "403" in error_msg:
            return {
                "job_id": job_id,
                "local_path": None,
                "repo_name": repo_name,
                "error": "This repo is private. Please download and upload a ZIP file instead.",
            }
        else:
            return {
                "job_id": job_id,
                "local_path": None,
                "repo_name": repo_name,
                "error": f"Failed to clone repository: {str(e)[:200]}",
            }
    except Exception as e:
        if local_path.exists():
            shutil.rmtree(str(local_path), ignore_errors=True)
        return {
            "job_id": job_id,
            "local_path": None,
            "repo_name": repo_name,
            "error": f"Unexpected error: {str(e)[:200]}",
        }


async def ingest_zip(file_bytes: bytes, filename: str) -> dict:
    """
    Extract a ZIP file to temp directory.
    Returns: { job_id, local_path, repo_name, error }
    """
    job_id = str(uuid.uuid4())[:8]
    local_path = TEMP_DIR / job_id
    repo_name = filename.rsplit(".", 1)[0] if "." in filename else filename

    try:
        local_path.mkdir(parents=True, exist_ok=True)

        # Write bytes to a temp ZIP file
        zip_path = local_path / "upload.zip"
        with open(zip_path, "wb") as f:
            f.write(file_bytes)

        # Extract
        with zipfile.ZipFile(str(zip_path), "r") as zf:
            if sum(i.file_size for i in zf.infolist()) > MAX_UNPACKED_BYTES:
                raise ValueError("the archive is too large when unpacked")
            zf.extractall(str(local_path))

        # Remove the temp zip file
        zip_path.unlink()

        # Handle single-folder ZIPs: if the extracted content is a single folder,
        # use that folder as the root instead
        items = [p for p in local_path.iterdir() if p.name != "__MACOSX"]
        if len(items) == 1 and items[0].is_dir():
            actual_root = items[0]
            repo_name = actual_root.name
            # Move contents up one level
            temp_move = local_path / f"_temp_{job_id}"
            actual_root.rename(temp_move)
            for item in temp_move.iterdir():
                item.rename(local_path / item.name)
            temp_move.rmdir()

        # Schedule cleanup after 10 minutes
        schedule_cleanup(str(local_path), minutes=10)

        return {
            "job_id": job_id,
            "local_path": str(local_path),
            "repo_name": repo_name,
            "error": None,
        }

    except zipfile.BadZipFile:
        if local_path.exists():
            shutil.rmtree(str(local_path), ignore_errors=True)
        return {
            "job_id": job_id,
            "local_path": None,
            "repo_name": repo_name,
            "error": "The uploaded file is not a valid ZIP archive.",
        }
    except Exception as e:
        if local_path.exists():
            shutil.rmtree(str(local_path), ignore_errors=True)
        return {
            "job_id": job_id,
            "local_path": None,
            "repo_name": repo_name,
            "error": f"Failed to extract ZIP: {str(e)[:200]}",
        }


def schedule_cleanup(path: str, minutes: int = 10):
    """Delete temp folder after N minutes using threading.Timer."""

    def _cleanup():
        try:
            if os.path.exists(path):
                shutil.rmtree(path, ignore_errors=True)
        except Exception:
            pass  # Silently handle cleanup failures

    timer = threading.Timer(minutes * 60, _cleanup)
    timer.daemon = True  # Don't prevent program exit
    timer.start()
