"""Vector database interfaces and lazily loaded implementations."""

from importlib import import_module
from typing import Any

__all__ = [
    "VectorIndex",
    "VectorHit", 
    "ChromaVectorIndex",
    "PineconeVectorIndex",
]


_IMPORTS = {
    "VectorIndex": ("engram.vectordb.base", "VectorIndex"),
    "VectorHit": ("engram.vectordb.base", "VectorHit"),
    "ChromaVectorIndex": ("engram.vectordb.chroma_db", "ChromaVectorIndex"),
    "PineconeVectorIndex": ("engram.vectordb.pinecone_db", "PineconeVectorIndex"),
}


def __getattr__(name: str) -> Any:
    """Import vector backends only when callers request them."""
    if name not in _IMPORTS:
        raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
    module_name, attribute_name = _IMPORTS[name]
    value = getattr(import_module(module_name), attribute_name)
    globals()[name] = value
    return value
