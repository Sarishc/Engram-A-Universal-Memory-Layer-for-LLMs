# Engram working rules

- Read `docs/engram/AUDIT.md`, `ROADMAP.md`, and `PROGRESS.md`; advance the first unblocked step and update the daily log with commands and results.
- Use Python 3.11. `make install`, `make test`, `make test-cov`, `make lint`, and `make migrate` are the intended backend commands. Start services with `docker compose up -d --build`, check `curl -f http://localhost:8000/v1/health`, and start workers with `python -m engram.workers.worker`. The audit records current failures; do not claim success from a skipped command.
- For the canonical web app, use `cd apps/web && npm ci && npm run lint && npx tsc --noEmit && npm run test && npm run build`. Keep browser tests tied to a running API or explicit mocks. Treat `engram-ui/` as undecided until S-006.
- Follow existing Python typing/formatting (Ruff, Black, isort, mypy) and TypeScript strict checks. Add meaningful tests for changed behavior, especially tenant boundaries and route contracts. Do not change public API behavior without docs and SDK updates.
- Commit with Conventional Commits and one logical change per commit. Never create empty or cosmetic-only filler commits. Record exact verification in the commit or progress log.
- Never commit secrets, credentials, `.env` files or tokens. Never push red CI to main. Keep deploy credentials outside source control.
