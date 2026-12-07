<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg" />
  <img src="docs/assets/banner-light.svg" width="100%" alt="Engram: a memory layer that any LLM app can share. Open source prototype. Architecture: ingest, FastAPI with scoped API keys, ranking by similarity, recency and importance, Chroma or Pinecone plus PostgreSQL, and a knowledge graph." />
</picture>

**Engram gives LLM applications long-term memory: store what users say and share, then retrieve what matters by meaning, recency and importance.**

| | |
| :-- | :-- |
| **Status** | Open-source prototype. Not deployed. CI is currently failing (see [Known limitations](#known-limitations)) |
| **Stack** | Python 3.11 · FastAPI · SQLAlchemy + Alembic · PostgreSQL · Chroma or Pinecone · Redis + RQ · Next.js 14 |
| **Tests** | 144 pytest tests in [`tests/`](tests) · 4 Playwright spec files (16 tests) in [`apps/web/tests`](apps/web/tests) |
| **Docs** | [Architecture](docs/architecture.md) · [API reference](docs/api_reference.md) · [Second-brain features](docs/SECOND_BRAIN.md) · [Full setup guide](docs/reference/full-guide.md) |

## The problem

Every LLM app rebuilds the same memory plumbing: chunk, embed, store, retrieve. Most of them retrieve by vector similarity alone, so a stale note and an important recent decision rank the same. And the memory is usually locked to one model provider.

Engram is that plumbing as a separate service. Many apps and tenants can share it, and it is ranked with more than cosine similarity.

## What it does

- **Multimodal ingestion:** web pages, PDFs, images, video (with Whisper transcription) and chat exports. See [`engram/ingest/`](engram/ingest).
- **Ranked retrieval:** each hit is re-scored as `α·similarity + β·recency + γ·importance − δ·decay` ([`core/retrieval.py`](engram/core/retrieval.py)). All four weights and the recency half-life are configurable (`RANK_*`, `RECENCY_TAU_DAYS`).
- **Consolidation and forgetting:** similar memories are merged ([`consolidation.py`](engram/core/consolidation.py)), and low-importance ones expire on a schedule ([`forgetting.py`](engram/core/forgetting.py)).
- **Knowledge graph:** entities are extracted with spaCy named-entity recognition plus regex rules, linked, and queried as subgraphs ([`engram/graph/`](engram/graph)).
- **RAG chat:** answers are grounded in a tenant's memories ([`api/chat_routes.py`](engram/api/chat_routes.py)).
- **Provider-agnostic:** embeddings come from OpenAI, Google or a local sentence-transformers model; completions from OpenAI, Anthropic or Google ([`engram/providers/`](engram/providers)). Anthropic has no embeddings API. The vector store is Chroma or Pinecone ([`engram/vectordb/`](engram/vectordb)), chosen by configuration.
- **Multi-tenant API keys with scopes:** for example `memories:read`, `ingest:write` and `admin:*` ([`api/auth.py`](engram/api/auth.py)).
- **Connectors:** Google Drive, Notion and Slack sync, each off by default ([`engram/connectors/`](engram/connectors)).
- **SDKs:** a Python client ([`sdk/python`](sdk/python)) and a TypeScript client ([`sdk/typescript`](sdk/typescript)).

## Architecture

```mermaid
flowchart LR
  APP["Your LLM app<br/>(SDK or HTTP)"] --> API["FastAPI<br/>API keys · scopes · rate limits"]
  WEB["Next.js dashboard"] --> API
  API --> ING["Ingest pipeline<br/>web · PDF · image · video · chat"]
  ING --> Q["RQ workers (Redis)"]
  Q --> EMB["Embedding provider<br/>OpenAI · Google · local"]
  EMB --> VDB[("Chroma | Pinecone")]
  Q --> G["Graph builder"] --> PG
  API --> RET["Retriever<br/>similarity + recency + importance − decay"]
  RET --> VDB
  API --> PG[("PostgreSQL<br/>tenants · keys · metadata")]
  API --> CHAT["RAG chat<br/>OpenAI · Anthropic · Google"]
```

More detail, including the data model and request flow, is in [docs/architecture.md](docs/architecture.md).

## Engineering decisions

| Decision | Why | Trade-off |
| :-- | :-- | :-- |
| Re-rank vector hits with recency and importance | Memory is not search: recent, important facts should win ties | Four weights to tune; the defaults are not benchmarked |
| Provider and vector-store ports | Swapping OpenAI for a local model, or Chroma for Pinecone, is configuration, not a rewrite | Lowest-common-denominator interfaces |
| Ingestion on a queue (RQ) | Video transcription and PDF parsing are slow; the API stays responsive | Needs Redis, and jobs can be retried |
| Scoped, per-tenant API keys | Several apps can share one Engram without seeing each other's data | Key management lives in Engram |

## Quick start

Prerequisites: Python 3.11, Docker, and an API key for at least one provider (or the local embeddings).

```bash
git clone https://github.com/Sarishc/Engram-A-Universal-Memory-Layer-for-LLMs.git engram && cd engram
cp env.example .env        # then set a provider key, SECRET_KEY and the database settings
make docker-up             # PostgreSQL, Redis, API and worker
make migrate               # Alembic migrations
curl localhost:8000/v1/health
```

Without Docker: `make install && make dev` runs the API with reload, and `python -m engram.workers` starts a worker.

Dashboard:

```bash
cd apps/web && cp env.example .env.local && npm install && npm run dev
```

### Configuration

The main settings are below. All of them are listed in [`env.example`](env.example).

| Variable | Purpose |
| :-- | :-- |
| `DEFAULT_LLM_PROVIDER` | `openai`, `anthropic` or `google` |
| `DEFAULT_EMBEDDINGS_PROVIDER` | `local` (default), `openai` or `google` |
| `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_APPLICATION_CREDENTIALS` | Provider credentials |
| `VECTOR_BACKEND` | `chroma` (local, default) or `pinecone` |
| `DATABASE_URL`, `REDIS_URL` | PostgreSQL and Redis |
| `RANK_ALPHA` … `RANK_DELTA`, `RECENCY_TAU_DAYS` | Retrieval weighting |
| `SECRET_KEY` | Signs tokens. Generate one: `python -c "import secrets; print(secrets.token_urlsafe(32))"` |

## API

Interactive docs are at `http://localhost:8000/docs` once the API is running. The core memory routes:

| Method | Path | Scope | What it does |
| :-- | :-- | :-- | :-- |
| `POST` | `/v1/memories/upsert` | `memories:write` | Store or update memories for a tenant/user |
| `POST` | `/v1/memories/retrieve` | `memories:read` | Ranked retrieval for a query |
| `POST` | `/v1/context/inject` | `memories:read` | Build a context block to prepend to a prompt |
| `GET` | `/v1/health` | none | Liveness |

Ingest, graph, chat, analytics and connector routes are defined in [`engram/api/`](engram/api). They are currently served under a doubled prefix (`/v1/v1/...`); see [Known limitations](#known-limitations).

```python
from sdk.python.engram_client import EngramClient
client = EngramClient(api_key="<your-api-key>", base_url="http://localhost:8000")
```

## Testing

```bash
make test        # pytest (144 tests in tests/)
make test-cov    # with a coverage report
cd apps/web && npx playwright test   # 4 end-to-end specs; needs the API and dashboard running
```

[CI](.github/workflows/ci.yml) runs the backend tests with coverage, frontend lint and type-check, Playwright, and a security scan.

## Security considerations

- Every request is authenticated with an API key bound to one tenant and a set of scopes. Keys are generated with `secrets` and stored server-side ([`api/auth.py`](engram/api/auth.py)).
- There is per-key rate limiting (`RATE_LIMIT_*`).
- Ingested files are written to a local blob directory (`BLOB_STORE_DIR`). Run the worker with least privilege.
- Never commit `.env` or `apps/web/.env.local`; both are git-ignored, and placeholders live in the `env.example` files.

## Known limitations

- **CI is failing**, for two reasons:
  - `faster-whisper==0.10.0` pins `av==11.*`, which builds from source on the CI runner without FFmpeg headers.
  - The web ESLint config references `@typescript-eslint` rules without installing the plugin.
- **Doubled route prefix:** feature routers declare `/v1/...` and are mounted under `/v1` again, so their paths are `/v1/v1/...`.
- **Not benchmarked:** retrieval quality and latency have no evaluation set yet.
- **Unproven connectors:** Drive, Notion and Slack connectors are implemented but have not been run against live workspaces.
- **Not deployed:** no public instance exists.

## License

[MIT](LICENSE)
