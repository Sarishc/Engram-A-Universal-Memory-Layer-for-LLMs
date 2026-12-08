# Engram audit — 2026-12-07

Baseline: `99126710` (merge PR #6). Status means demonstrated end-to-end behavior, not just a class or a mocked unit test. **WORKING** is reserved for a passing live check; **PARTIAL** has implemented paths but unverified or defective integration; **BROKEN** fails a direct check; **STUB** returns fixtures/placeholders; **MISSING** has no implementation. No feature was verified end to end in this environment because installation fails.

## Reproduction log

| Command | Result and exact diagnostic |
|---|---|
| `make install` | Initially `python3.11: No such file or directory`. After `uv python install 3.11`, fails building `av==11.0.0` from `faster-whisper==0.10.0`: `Package libavformat was not found` and likewise libavcodec, libavdevice, libavutil, libavfilter, libswscale, libswresample. |
| `make test`; `make test-cov` | `pytest: not found` after failed install; no coverage number can be claimed. |
| `docker-compose up` | `docker-compose: command not found` (Compose v2 is present). `docker compose up -d --build` fails at web Dockerfile `apk add --no-cache libc6-compat`: Alpine index fetch has `certificate verify failed`, then `libc6-compat (no such package)`. This is a Cloud build trust/setup barrier; app behavior remains unverified. |
| `make migrate` | `alembic: not found` after failed install; migration success unverified. |
| `curl -i http://localhost:8000/v1/health` | `curl: (7) Failed to connect to localhost port 8000`. Route is declared at `engram/api/server.py:96`; no running API. |
| `venv/bin/python -m engram.workers.worker` | `ModuleNotFoundError: No module named 'pydantic'` after failed install. |
| `cd apps/web && npm ci` | PASS, 524 packages added. |
| `cd apps/web && npm run lint` | FAIL: `Definition for rule '@typescript-eslint/no-unused-vars' was not found`, also `no-explicit-any` across source. |
| `cd apps/web && npx tsc --noEmit` | FAIL: `TS2307: Cannot find module '@/lib/api'` and `@/lib/query`, `types`, `format`, `config`, `utils`. |
| `cd apps/web && npm run build` | FAIL: `Module not found: Can't resolve '@/lib/api'` and other `@/lib/*` imports. |
| `cd apps/web && npm run test -- --reporter=line` | Playwright webServer starts but app compilation fails on `@/lib/query`; runner exits `Process from config.webServer exited early`. Browser assertions never ran. |
| `venv/bin/python -m compileall -q sdk/python`; `venv/bin/python setup.py sdist` | PASS syntax compilation and root Python source archive. This is **not** a separately packaged SDK: no `sdk/python` build metadata. |
| `./apps/web/node_modules/.bin/tsc --noEmit --target es2020 --module commonjs --skipLibCheck sdk/typescript/index.ts` | FAIL `TS2580: Cannot find name 'module'` at lines 295–297. No SDK package manifest/build script. |


## Follow-up verification — 2026-12-07

After moving Whisper/FFmpeg to the `video` extra and local model packages to the `local` extra, `make install` completed on Python 3.11.18. `pip install --dry-run ".[video]"` resolved `faster-whisper-1.2.1` and a prebuilt `av-18.1.1-cp311-abi3-manylinux_2_28_x86_64.whl`; this validates dependency resolution but does not prove transcription. The first install attempt without the `local` split ran out of disk space downloading CUDA dependencies pulled by Torch. Core installation now omits sentence-transformers and CLIP; local embedding behavior requires `pip install ".[local]"` and remains unverified.

`make test` now executes: **86 passed, 58 failed** in 16.76 seconds. Failures include auth middleware raising `HTTPException` from middleware (`tests/test_auth_scopes.py`, `tests/test_api.py`), memory store and retrieval mocks, graph assertions, and Pinecone adapter mocks. The full traceback is in the command output from this run; these are not evidence of feature readiness. Coverage below 80% was not measured independently because the suite failed. `make migrate`, live health, worker and Playwright remain pending after the core install.

## Claimed feature matrix

| Claim | Status | Evidence and limit |
|---|---|---|
| Web ingestion | PARTIAL | Extractor and chunker `engram/ingest/web.py:49,112`; mocked URL test `tests/test_ingest_web.py:44`. Live URL pipeline unverified. |
| PDF ingestion | PARTIAL | PyMuPDF extractor `engram/ingest/pdf.py:29,112`; fixture test `tests/test_ingest_pdf.py:35`. Full upload blocked by setup. |
| Image ingestion | PARTIAL | `engram/ingest/image.py:24` loads image; caption is explicitly placeholder at line 165; CLIP path needs model/dependency verification. |
| Video/Whisper/keyframes | BROKEN | `engram/ingest/video.py:167,237` implements paths, but pinned Whisper dependency blocks install; no video test in `tests/`. |
| Chat exports | PARTIAL | Slack, Discord, JSON and generic parsers `engram/ingest/chat.py:96,141,190,240`; no parser test in `tests/`. |
| Ranked retrieval | PARTIAL | Weighted similarity/recency/importance/decay formula `engram/core/retrieval.py:87-123`; unit tests `tests/test_retrieval.py:44,225`, but no relevance evaluation set or live latency evidence. |
| Consolidation | PARTIAL | Engine `engram/core/consolidation.py:31`; merge content placeholder at line 225; worker calls `ConsolidationEngine()` without required `retrieval_engine` at `engram/workers/worker.py:169`. |
| Scheduled forgetting | BROKEN | `engram/core/forgetting.py:26` implements deletion logic, but no scheduler is configured in Compose; worker entrypoint at `engram/workers/worker.py:175` is manually job driven. |
| Knowledge graph, spaCy NER + regex | PARTIAL | `engram/graph/builder.py:22,74,203`; graph store has SQL models; `tests/test_graph_layer.py` exists. Missing deployed spaCy model and live traversal check. |
| RAG chat | PARTIAL | `engram/api/chat_routes.py:316` and `tests/test_chat_rag.py`; real provider/DB integration unverified, route prefix is doubled. |
| Multi-tenant API keys/scopes | BROKEN | Auth/scopes exist (`engram/api/auth.py:76,137`; `tests/test_auth_scopes.py`), but core routes accept caller tenant IDs (`engram/api/memory_routes.py:40,91,134`; `engram/api/chat_routes.py:316`) without proving equality to authenticated tenant. Middleware only populates request state (`engram/api/middleware.py:85`). Security boundary unproven. |
| Google Drive connector | STUB | Fixture file and PDF content `engram/connectors/google_drive.py:64,97`; sync endpoint returns placeholder job ID `engram/api/connector_routes.py:76-78`. |
| Notion connector | STUB | Placeholder auth/page/content `engram/connectors/notion.py:35,61,98`. |
| Slack connector | STUB | Placeholder auth `engram/connectors/slack.py:35`; no live credential test. |
| OpenAI completion + embeddings | PARTIAL | Implementations `engram/providers/openai_provider.py:38,147`; no live provider contract test. |
| Anthropic completion | PARTIAL | `engram/providers/anthropic_provider.py:45`; no live provider contract test. |
| Google completion + embeddings | PARTIAL | `engram/providers/google_provider.py:70,207`; no live provider contract test. |
| Local embeddings | PARTIAL | `engram/providers/local_sentence_transformers.py:50`; model download/runtime unverified. |
| Chroma/Pinecone vectors | PARTIAL | Adapters `engram/vectordb/chroma_db.py`, `pinecone_db.py`; `tests/test_vectordb.py` exists, but Compose fails and Pinecone live path unverified. |
| `apps/web` dashboard pages | BROKEN | Pages for home, search, ingest, chat, graph, connectors, keys, analytics, settings and admin exist in `apps/web/src/app/`; build fails due absent `src/lib/*`. Graph canvas also uses `mockGraphData` (`GraphCanvas.tsx:48,99,114`). |
| `engram-ui/` | PARTIAL | Separate Next 16 UI (`engram-ui/package.json`) versus Compose's `apps/web` Next 14 app; no documented canonical purpose or API integration proof. |
| Python SDK | PARTIAL | Source `sdk/python/engram_client.py`; `upload_file` raises `NotImplementedError` at line 186; no independent PyPI package. |
| TypeScript SDK | BROKEN | `sdk/typescript/index.ts` fails standalone type check at lines 295–297; no npm package manifest or release. |

## Issues by severity

**P0** — Production blockers: insecure/uncertain tenant isolation across memory/chat/graph/analytics APIs; dependency installation fails; Compose build is blocked in this environment by Alpine TLS trust; web build is broken by absent `src/lib` (root `.gitignore:17` ignores all `lib/`). No tested deployment exists.

**P1** — Double route prefix: `engram/api/server.py:73-81` adds `/v1` to routers already declaring `/v1` (for example `engram/api/memory_routes.py:28`), so documented `/v1/memories` becomes `/v1/v1/memories`; `/v1/health` is separately declared. Worker references nonexistent `IngestionPipeline.ingest_url/ingest_file/ingest_chat` and wrong `ConsolidationEngine()` constructor (`engram/workers/worker.py:53-72,169`). Connector sync returns a fabricated ID. Auth middleware expects `Authorization: Bearer` (`middleware.py:53`), whereas web settings sends `X-API-Key` (`apps/web/src/app/settings/page.tsx:49`). API key bootstrap flow is unclear. No live connector tests.

**P2** — CI web lint fails due missing ESLint plugin; TypeScript and Playwright blocked by absent lib. No retrieval evaluation set, published latency benchmark, or real 80% core coverage evidence. `docs/architecture.md:5` claims sub-100ms without measurements. Image caption and consolidation merge placeholders. Rate limit config exists (`engram/utils/config.py:57-61`) but no enforcement middleware found. Analytics latency and request counts are mock values (`engram/api/analytics_routes.py:90-93`). `docker-compose.yml` ships literal database credentials and floating Chroma image. External URL ingest needs SSRF/size/time controls; uploaded files need size/type and decompression limits. Logging exists but request correlation, useful metrics and error taxonomy need end-to-end tests.

**P3** — Duplicate UI stacks and duplicated provider interfaces (`engram/providers/base_provider.py`, `multimodal_registry.py`) create maintenance cost. `docker-compose.yml` has obsolete `version`; CI deploy stages only echo (`.github/workflows/ci.yml`). Python SDK is embedded in repo packaging rather than a separately versioned release. Pin refresh and dependency vulnerability review needed.

## Architecture and readiness gaps

FastAPI routers and auth middleware sit above SQLAlchemy/Postgres models, a Chroma or Pinecone vector adapter, ingestion modules, graph tables, RQ/Redis jobs, and provider adapters. Next dashboards and SDK source are separate consumers. Migrations 001 and 002 create tenant, memory, graph, job, key, analytics tables; `make migrate` never ran, so schema drift and rollback are unverified. Chroma namespace uses `tenant:user` (`engram/core/retrieval.py:55`), but all SQL routes must independently enforce the authenticated tenant and user. `ApiKeyManager.validate_api_key` scans active key hashes (`engram/api/auth.py:149-155`), a scaling hot spot. Retrieval reranks 2× top-k in Python, while model initialization, transcription, graph extraction and network ingestion can dominate latency. Measure p50/p95 by operation before making performance claims.

Market-ready means: repeatable one-command self-host with migrations, tested hosted staging/production deploy and backup restore; versioned and tenant-safe API with accurate OpenAPI/error schemas; published PyPI and npm SDKs with quickstarts; labeled retrieval eval set and published quality/latency numbers; documented latency SLOs; auth, quotas, usage metering and billing hooks; traces/metrics/logs/alerts; secret management, rate limits, upload and URL defenses; landing and docs sites; working LangChain, LlamaIndex, OpenAI Agents and MCP examples. Each is currently missing or unproven. See ROADMAP.md for sequenced acceptance gates.
