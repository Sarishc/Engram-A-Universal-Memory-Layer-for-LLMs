# Engram roadmap

Each step is scoped to 1–3 hours and ships with its own verification. Dependencies refer to completed steps. Target pace: 3–4 steps per working day. Day 1 order: core install with optional video, restore web library, web lint/build, normalize routes, then P0 tenant isolation. Re-run blocked feature checks and update AUDIT.md immediately after core installation works.

## Phase 0

- [ ] S-001 | Phase 0 | Make faster-whisper/PyAV optional as engram[video] | Acceptance: core make install succeeds without FFmpeg headers and video extra is independently installable. | Verify: `make install && make test` | Depends: none
- [ ] S-002 | Phase 0 | Restore apps/web/src/lib from developer checkout | Acceptance: unignore rule is tracked, missing source files recovered and TypeScript resolves them. | Verify: `cd apps/web && npx tsc --noEmit` | Depends: none
- [ ] S-003 | Phase 0 | Repair web ESLint dependencies and rules | Acceptance: lint passes without disabled checks. | Verify: `cd apps/web && npm run lint && npm run build` | Depends: S-002
- [ ] S-004 | Phase 0 | Normalize /v1 router prefixes | Acceptance: OpenAPI exposes each documented route once. | Verify: `python -m pytest tests/test_api.py -q` | Depends: S-001
- [ ] S-005 | Phase 0 | Enforce authenticated tenant on memory routes | Acceptance: tenant ID derives only from API key; cross-tenant create/read/update/delete rejected for memory routes. | Verify: `python -m pytest tests/test_auth_scopes.py -q` | Depends: S-004, S-001
- [ ] S-006 | Phase 0 | Enforce tenant and user on chat, graph and analytics | Acceptance: tenant ID derives only from API key; cross-tenant requests rejected for chat, graph, analytics, ingest and connector routes. | Verify: `python -m pytest tests/test_auth_scopes.py -q` | Depends: S-005
- [ ] S-007 | Phase 0 | Repair Compose image build and service ports | Acceptance: all services build and become healthy. | Verify: `docker compose up -d --build` | Depends: S-001, S-002, S-004, S-006
- [ ] S-008 | Phase 0 | Choose canonical dashboard and archive duplicate UI | Acceptance: README and Compose identify one maintained UI. | Verify: `rg -n "engram-ui|apps/web" README.md docker-compose.yml` | Depends: S-002
- [ ] S-009 | Phase 0 | Make CI local gates match and pass | Acceptance: Python and web CI jobs pass on a clean branch. | Verify: `make test && cd apps/web && npm run build` | Depends: S-001, S-003, S-004, S-007
- [ ] S-010 | Phase 0 | Prove migrations and health smoke | Acceptance: fresh DB upgrades and API returns 200. | Verify: `make migrate && curl -f http://localhost:8000/v1/health` | Depends: S-007

## Phase 1

- [ ] S-011 | Phase 1 | Repair API key bootstrap and Bearer web contract | Acceptance: key create/list/revoke flow works from canonical UI. | Verify: `python -m pytest tests/test_auth_scopes.py -q` | Depends: S-005
- [ ] S-012 | Phase 1 | Repair RQ ingest job dispatch | Acceptance: URL/file/chat jobs call existing pipeline method and complete. | Verify: `python -m pytest tests/test_processing_status.py -q` | Depends: S-010
- [ ] S-013 | Phase 1 | Repair consolidation worker constructor and merge logic | Acceptance: maintenance job merges real content with source links. | Verify: `python -m pytest tests/test_consolidation.py -q` | Depends: S-012
- [ ] S-014 | Phase 1 | Schedule retention and forgetting jobs | Acceptance: periodic task enqueued; opt-out and dry run tested. | Verify: `python -m pytest tests/test_consolidation.py -q` | Depends: S-013
- [ ] S-015 | Phase 1 | Harden web URL ingestion | Acceptance: private IP, redirects, oversize and timeout rejected. | Verify: `python -m pytest tests/test_ingest_web.py -q` | Depends: S-012
- [ ] S-016 | Phase 1 | Validate PDF and image uploads | Acceptance: size/type/error and malicious files handled. | Verify: `python -m pytest tests/test_ingest_pdf.py -q` | Depends: S-012
- [ ] S-017 | Phase 1 | Repair video dependency and media pipeline | Acceptance: short fixture transcribes and keyframes persist. | Verify: `python -m pytest tests/test_ingest_video.py -q` | Depends: S-001, S-012
- [ ] S-018 | Phase 1 | Verify chat export formats end to end | Acceptance: Slack/Discord/JSON fixtures create retrievable memories. | Verify: `python -m pytest tests/test_ingest_chat.py -q` | Depends: S-012
- [ ] S-019 | Phase 1 | Make graph NER model reproducible | Acceptance: spaCy model installed and fixture nodes/edges persist. | Verify: `python -m pytest tests/test_graph_layer.py -q` | Depends: S-010
- [ ] S-020 | Phase 1 | Replace connector sync placeholder with RQ job | Acceptance: sync ID maps to persisted job and status. | Verify: `python -m pytest tests/test_connectors.py -q` | Depends: S-012
- [ ] S-021 | Phase 1 | Implement Google Drive live connector contract | Acceptance: credentialed sandbox fixture syncs changed file. | Verify: `python -m pytest tests/integration/test_drive.py -q` | Depends: S-020
- [ ] S-022 | Phase 1 | Implement Notion live connector contract | Acceptance: credentialed sandbox fixture syncs changed page. | Verify: `python -m pytest tests/integration/test_notion.py -q` | Depends: S-020
- [ ] S-023 | Phase 1 | Implement Slack live connector contract | Acceptance: credentialed sandbox fixture syncs channel history. | Verify: `python -m pytest tests/integration/test_slack.py -q` | Depends: S-020
- [ ] S-024 | Phase 1 | Validate provider adapters and RAG grounding | Acceptance: mock contracts and optional live smoke pass. | Verify: `python -m pytest tests/test_chat_rag.py -q` | Depends: S-006
- [ ] S-025 | Phase 1 | Align ranking filters and score semantics | Acceptance: SQL/vector filters agree; scoring stable on fixture. | Verify: `python -m pytest tests/test_retrieve_filters.py -q` | Depends: S-005

## Phase 2

- [ ] S-026 | Phase 2 | Create versioned retrieval eval corpus | Acceptance: labeled multi-tenant queries and expected IDs checked in. | Verify: `python scripts/eval_retrieval.py --validate` | Depends: S-025
- [ ] S-027 | Phase 2 | Publish Recall@k, MRR and nDCG harness | Acceptance: reproducible baseline JSON from fixed corpus. | Verify: `python scripts/eval_retrieval.py --output eval-results.json` | Depends: S-026
- [ ] S-028 | Phase 2 | Measure p50/p95 ingest and retrieval latency | Acceptance: load fixture and hardware published with targets. | Verify: `python scripts/bench_latency.py --output latency.json` | Depends: S-010
- [ ] S-029 | Phase 2 | Add isolation and API contract integration suite | Acceptance: all public routes and tenant boundaries tested against Postgres. | Verify: `python -m pytest tests/integration -q` | Depends: S-006
- [ ] S-030 | Phase 2 | Add ingestion and worker failure coverage | Acceptance: retry, poison, empty and partial jobs exercised. | Verify: `python -m pytest tests/test_processing_status.py -q` | Depends: S-017, S-018
- [ ] S-031 | Phase 2 | Raise core coverage to at least 80 percent | Acceptance: core/ingest/graph measured >=80 with no exclusions inflation. | Verify: `make test-cov` | Depends: S-029, S-030
- [ ] S-032 | Phase 2 | Add migration drift and rollback checks | Acceptance: fresh upgrade, downgrade, reupgrade and model compare pass. | Verify: `python scripts/check_migrations.py` | Depends: S-010
- [ ] S-033 | Phase 2 | Run dependency and license audit | Acceptance: pinned deps scanned; critical findings resolved. | Verify: `pip-audit -r requirements.txt` | Depends: S-001

## Phase 3

- [ ] S-034 | Phase 3 | Package Python SDK independently | Acceptance: wheel and sdist include typed client and metadata. | Verify: `python -m build sdk/python` | Depends: S-009
- [ ] S-035 | Phase 3 | Package TypeScript SDK independently | Acceptance: npm package builds ESM/CJS/types. | Verify: `cd sdk/typescript && npm run build` | Depends: S-009
- [ ] S-036 | Phase 3 | Fix SDK file upload and route parity | Acceptance: both SDKs pass same live API contract. | Verify: `python -m pytest tests/integration/test_sdks.py -q` | Depends: S-034, S-035
- [ ] S-037 | Phase 3 | Publish versioned API and OpenAPI reference | Acceptance: documented paths/examples match schema. | Verify: `python scripts/check_openapi.py` | Depends: S-004, S-036
- [ ] S-038 | Phase 3 | Write five-minute self-host and SDK quickstarts | Acceptance: new developer completes store/retrieve/chat flow. | Verify: `python scripts/smoke_quickstart.py` | Depends: S-007, S-036
- [ ] S-039 | Phase 3 | Add LangChain integration example | Acceptance: example stores and retrieves fixture memory. | Verify: `python examples/langchain_demo.py --smoke` | Depends: S-036
- [ ] S-040 | Phase 3 | Add LlamaIndex integration example | Acceptance: example stores and retrieves fixture memory. | Verify: `python examples/llamaindex_demo.py --smoke` | Depends: S-036
- [ ] S-041 | Phase 3 | Add OpenAI Agents integration example | Acceptance: agent retrieves fixture with tenant key. | Verify: `python examples/openai_agents_demo.py --smoke` | Depends: S-036
- [ ] S-042 | Phase 3 | Add MCP server and example client | Acceptance: MCP tools enforce tenant and support store/search. | Verify: `python -m pytest tests/test_mcp.py -q` | Depends: S-036

## Phase 4

- [ ] S-043 | Phase 4 | Provision staging deploy and migrations | Acceptance: staging deploy runs migrations and health smoke. | Verify: `curl -f "$STAGING_URL/v1/health"` | Depends: S-009, S-032
- [ ] S-044 | Phase 4 | Add production topology and secret management | Acceptance: secrets external; deploy rollback documented. | Verify: `python scripts/check_deploy.py` | Depends: S-043
- [ ] S-045 | Phase 4 | Implement backup and restore drill | Acceptance: Postgres, vector and blobs restore coherently. | Verify: `python scripts/restore_drill.py` | Depends: S-043
- [ ] S-046 | Phase 4 | Add request tracing, metrics and alerts | Acceptance: p95/errors/queue depth visible by tenant-safe labels. | Verify: `python -m pytest tests/test_observability.py -q` | Depends: S-043
- [ ] S-047 | Phase 4 | Enforce key quotas and rate limits | Acceptance: per-key 429 and reset headers tested. | Verify: `python -m pytest tests/test_rate_limits.py -q` | Depends: S-011
- [ ] S-048 | Phase 4 | Harden secrets, CORS, uploads and SSRF | Acceptance: security regression suite passes and no keys exposed. | Verify: `python -m pytest tests/security -q` | Depends: S-015, S-016, S-045
- [ ] S-049 | Phase 4 | Load test and tune p95 targets | Acceptance: published p95 meets documented target under stated load. | Verify: `python scripts/bench_latency.py --assert-slo` | Depends: S-028, S-046

## Phase 5

- [ ] S-050 | Phase 5 | Launch landing page with truthful claims | Acceptance: live page links docs, pricing and benchmarks. | Verify: `cd apps/web && npm run build` | Depends: S-027, S-037
- [ ] S-051 | Phase 5 | Launch searchable docs site | Acceptance: versioned docs and quickstarts deploy with link check. | Verify: `python scripts/check_docs_links.py` | Depends: S-037, S-038
- [ ] S-052 | Phase 5 | Add usage meter and billing integration hooks | Acceptance: usage totals reconcile to request logs; sandbox hook tests pass. | Verify: `python -m pytest tests/test_billing_hooks.py -q` | Depends: S-046
- [ ] S-053 | Phase 5 | Publish SDKs and release candidates | Acceptance: PyPI/npm test releases install in clean projects. | Verify: `python scripts/smoke_published_sdks.py` | Depends: S-036, S-047
- [ ] S-054 | Phase 5 | Run external beta and fix release blockers | Acceptance: beta checklist has zero P0/P1 and restore drill evidence. | Verify: `python scripts/release_gate.py` | Depends: S-045, S-048, S-051, S-053
- [ ] S-055 | Phase 5 | Tag v1.0 and deploy production | Acceptance: green CI, tagged artifacts and production smoke. | Verify: `curl -f "$PRODUCTION_URL/v1/health"` | Depends: S-049, S-050, S-051, S-052, S-054

Total: **55 steps**. At 3–4 steps per working day: **14–19 working days**, excluding waits for external credentials, hosted approvals, and beta feedback.
