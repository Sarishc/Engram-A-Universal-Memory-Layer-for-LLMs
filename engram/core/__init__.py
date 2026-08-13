"""Core business logic modules with lazy optional imports."""

from importlib import import_module
from typing import Any

__all__ = [
    "MemoryStore",
    "EmbeddingsFacade",
    "RetrievalEngine", 
    "ConsolidationEngine",
]


_IMPORTS = {
    "MemoryStore": ("engram.core.memory_store", "MemoryStore"),
    "EmbeddingsFacade": ("engram.core.embeddings", "EmbeddingsFacade"),
    "RetrievalEngine": ("engram.core.retrieval", "RetrievalEngine"),
    "ConsolidationEngine": ("engram.core.consolidation", "ConsolidationEngine"),
}


def __getattr__(name: str) -> Any:
    """Import core components only when callers request them."""
    if name not in _IMPORTS:
        raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
    module_name, attribute_name = _IMPORTS[name]
    value = getattr(import_module(module_name), attribute_name)
    globals()[name] = value
    return value
