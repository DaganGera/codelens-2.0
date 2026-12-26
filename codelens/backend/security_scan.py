import re
from typing import List, Dict

# Define regex patterns for common security vulnerabilities
VULNERABILITY_PATTERNS = {
    "hardcoded_secret": {
        "severity": "🔴",
        "name": "Hardcoded Secret",
        "regex": re.compile(
            r"(?i)(api[_-]?key|secret[_-]?key|access[_-]?token|password|passwd)[\s]*[:=][\s]*[\"'][^\"']+[\"']"
        ),
        "description": "A hardcoded secret (API key, token, or password) was found in the source code. This can lead to unauthorized access if the codebase is exposed."
    },
    "sql_injection": {
        "severity": "🔴",
        "name": "Potential SQL Injection",
        "regex": re.compile(
            r"(?i)(SELECT|INSERT|UPDATE|DELETE).+(FROM|INTO).+[\"']\s*\+\s*[a-zA-Z_][a-zA-Z0-9_]*"
        ),
        "description": "String concatenation is used to construct a SQL query. This pattern is highly susceptible to SQL injection attacks. Use parameterized queries instead."
    },
    "unsafe_eval": {
        "severity": "🔴",
        "name": "Unsafe Eval Usage",
        "regex": re.compile(r"(?:(?<![\w.])|\b(?:window|globalThis)\.)eval\s*\("),
        "description": "The `eval()` function is used, which can execute arbitrary code depending on user input. This is a severe security risk."
    },
    "unsafe_exec": {
        "severity": "🔴",
        "name": "Unsafe Exec Usage",
        "regex": re.compile(r"(?<![\w.])exec\s*\("),
        "description": "The `exec()` function is used to execute strings as Python code dynamically. Similar to `eval`, this is highly dangerous if user input is involved."
    },
    "xss_vulnerability": {
        "severity": "🟡",
        "name": "Potential Cross-Site Scripting (XSS)",
        "regex": re.compile(r"innerHTML\s*=\s*(?!['\"])[^;]+"),
        "description": "Assigning unescaped data to `innerHTML` can allow attackers to inject malicious scripts into the web page (XSS)."
    }
}

def scan_files_for_vulnerabilities(flat_files: List[Dict]) -> List[Dict]:
    """
    Scans a list of flat file dictionaries containing 'path' and 'content' 
    for common security vulnerabilities using regex patterns.
    """
    findings = []

    for file in flat_files:
        path = file.get("path", "")
        content = file.get("content", "")
        
        # Only scan source code, ignore generated/build artifacts
        if not content or path.startswith("node_modules/") or path.startswith("."):
            continue

        lines = content.split("\n")
        
        for line_num, line in enumerate(lines, 1):
            for vuln_key, vuln_info in VULNERABILITY_PATTERNS.items():
                if vuln_info["regex"].search(line):
                    findings.append({
                        "file": path,
                        "line": line_num,
                        "code_snippet": line.strip(),
                        "vuln_type": vuln_key,
                        "severity_badge": vuln_info["severity"],
                        "name": vuln_info["name"],
                        "description": vuln_info["description"]
                    })

    return findings
