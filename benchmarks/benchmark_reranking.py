#!/usr/bin/env python3
"""Benchmark Engram's implemented composite memory re-ranking stage."""

from __future__ import annotations

import argparse
import json
import platform
import random
import statistics
import sys
import time
from datetime import datetime, timedelta
from pathlib import Path

REPOSITORY_ROOT = Path(__file__).resolve().parents[1]
if str(REPOSITORY_ROOT) not in sys.path:
    sys.path.insert(0, str(REPOSITORY_ROOT))

from engram.core.retrieval import RetrievalEngine
from engram.vectordb.base import VectorHit


def build_hits(count: int, seed: int) -> list[VectorHit]:
    """Generate deterministic synthetic vector hits and memory metadata."""
    rng = random.Random(seed)
    now = datetime.now()
    hits = []
    for index in range(count):
        created_at = now - timedelta(days=rng.uniform(0, 365))
        last_accessed_at = created_at + timedelta(
            days=rng.uniform(0, max(0.0, (now - created_at).days))
        )
        hits.append(
            VectorHit(
                id=f"memory-{index}",
                score=rng.random(),
                metadata={
                    "importance": rng.random(),
                    "created_at": created_at.isoformat(),
                    "last_accessed_at": last_accessed_at.isoformat(),
                    "decay_weight": rng.random(),
                },
            )
        )
    return hits


def percentile(values: list[float], percentile_value: float) -> float:
    ordered = sorted(values)
    index = min(len(ordered) - 1, int(len(ordered) * percentile_value))
    return ordered[index]


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--records", type=int, default=10_000)
    parser.add_argument("--warmup", type=int, default=5)
    parser.add_argument("--runs", type=int, default=20)
    parser.add_argument("--seed", type=int, default=2026)
    args = parser.parse_args()

    if args.records <= 0 or args.warmup < 0 or args.runs <= 0:
        parser.error("records and runs must be positive; warmup cannot be negative")

    hits = build_hits(args.records, args.seed)
    engine = RetrievalEngine()
    query_vector = [0.0] * 384

    for _ in range(args.warmup):
        engine._rerank_hits(hits, query_vector)

    durations_ms = []
    for _ in range(args.runs):
        started = time.perf_counter_ns()
        result = engine._rerank_hits(hits, query_vector)
        durations_ms.append((time.perf_counter_ns() - started) / 1_000_000)
        if len(result) != args.records:
            raise RuntimeError("re-ranking returned an unexpected record count")

    median_ms = statistics.median(durations_ms)
    p95_ms = percentile(durations_ms, 0.95)
    output = {
        "benchmark": "composite_memory_reranking",
        "dataset": "deterministic synthetic VectorHit records",
        "records": args.records,
        "warmup_runs": args.warmup,
        "measured_runs": args.runs,
        "seed": args.seed,
        "median_ms": round(median_ms, 3),
        "p95_ms": round(p95_ms, 3),
        "median_records_per_second": round(args.records / (median_ms / 1000), 1),
        "python": platform.python_version(),
        "platform": platform.platform(),
        "processor": platform.processor() or platform.machine(),
    }
    print(json.dumps(output, indent=2))


if __name__ == "__main__":
    main()
