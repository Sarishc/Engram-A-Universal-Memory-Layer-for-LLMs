# Composite memory re-ranking benchmark

This benchmark measures Engram's implemented `_rerank_hits` stage: metadata
enrichment, recency and decay calculation, composite scoring, clamping, and
sorting. It intentionally excludes embedding generation, network calls, and
vector-database search.

## Reproduce

From the repository root with the project dependencies installed:

```bash
python benchmarks/benchmark_reranking.py --records 10000 --warmup 5 --runs 20
```

The generated dataset is deterministic (`--seed 2026` by default) and contains
synthetic similarity scores, importance values, creation times, access times,
and decay weights. The script reports median latency, p95 latency, and median
records processed per second as JSON alongside Python and platform details.

## Reference result

The checked-in result was measured on a local Apple Silicon development
machine using Python 3.11. It is evidence for this CPU-bound re-ranking stage,
not an end-to-end retrieval or production throughput claim.

See [results.md](results.md) for the observed output and limitations.
