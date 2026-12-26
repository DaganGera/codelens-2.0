# CodeLens 2.0

Give it a GitHub URL or a ZIP file and it shows how the code fits together: summary, file tree, modules with a dependency graph, functions, execution flow, code smells, a security scan and a chat about the code.

The app is in [`codelens/`](codelens/), and its [README](codelens/README.md) covers setup, use and structure. The documents beside it are the planning notes from the hackathon it was built for: [requirements](PRD.md), [architecture](ARCHITECTURE.md), [design](DESIGN.md) and [tech stack](TECHSTACK.md).

## Good to know

- Without an LLM key the parsing, graph, code smells and security scan still work. Only the written explanations are missing.
- With a key, parts of the analyzed code are sent to that provider (Gemini, Groq or OpenAI). Keep that in mind for private code.
- The security scan matches patterns line by line. It is a prompt for review, not an audit.
- `start.sh` opens the API to your whole network (`--host 0.0.0.0`) and the API has no login. Use `127.0.0.1` on a network you do not trust.

## Tests

```sh
cd codelens
pip install -r requirements.txt pytest
cd backend
python -m pytest tests
```
