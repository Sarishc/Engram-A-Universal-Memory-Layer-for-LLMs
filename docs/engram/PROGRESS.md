# Engram progress

Next up: **S-001** — verify the optional video/local extras and resolve the red core test gate.

## Daily log

### YYYY-MM-DD
- Steps completed:
- Verification and evidence:
- Blockers and decisions:
- Next up:

### 2026-12-07
- Started S-001: moved Whisper and local model dependencies to optional extras, with lazy local provider import.
- `make install`: passed on Python 3.11.18. `pip install --dry-run ".[video]"`: resolved a prebuilt PyAV wheel.
- `make test`: 86 passed, 58 failed. S-001 remains unchecked while the test gate is red.
- Blocker: existing auth, graph, memory and Pinecone tests fail; local embeddings need the `local` extra.
- Next up: triage the test failures, then rerun install and the full suite.
