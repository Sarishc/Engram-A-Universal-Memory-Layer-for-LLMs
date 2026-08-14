# Benchmark results

Measured on August 13, 2026, on a local Apple Silicon development machine.
The command performed 5 warm-up runs followed by 20 measured runs over 10,000
deterministically generated records (seed `2026`).

```json
{
  "benchmark": "composite_memory_reranking",
  "dataset": "deterministic synthetic VectorHit records",
  "records": 10000,
  "warmup_runs": 5,
  "measured_runs": 20,
  "seed": 2026,
  "median_ms": 41.708,
  "p95_ms": 52.26,
  "median_records_per_second": 239763.5,
  "python": "3.11.14",
  "platform": "macOS-27.0-arm64-arm-64bit",
  "processor": "arm"
}
```

A second complete invocation produced a 41.433 ms median and 51.877 ms p95,
which provides a basic repeatability check without implying production-grade
statistical confidence.

## Interpretation and limitations

This result covers only the in-process, CPU-bound composite re-ranking stage:
metadata enrichment, recency and decay calculations, scoring, clamping, and
sorting. It does not measure embedding generation, network latency,
vector-database search, persistence, API handling, concurrency, or an
end-to-end user request. Synthetic inputs make runs reproducible but do not
represent a production memory distribution. Results will vary by hardware,
Python version, system load, record count, and metadata shape.
