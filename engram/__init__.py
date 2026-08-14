"""Engram - Universal Memory Layer for Multi-Provider LLMs.

A provider-agnostic semantic memory service that stores, retrieves, and consolidates
memories for LLM applications with multi-tenant isolation.
"""

__version__ = "0.1.0"
__author__ = "Engram Team"
__email__ = "team@engram.ai"
__description__ = "Universal Memory Layer for Multi-Provider LLMs"

# Core imports for easy access
from engram.utils.config import Settings, get_settings
from engram.utils.logger import get_logger


__all__ = [
    "Settings",
    "__author__",
    "__description__",
    "__email__",
    "__version__",
    "get_logger",
    "get_settings",
]
