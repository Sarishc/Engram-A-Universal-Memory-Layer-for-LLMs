"""Provider implementations for embeddings and LLMs."""

from engram.providers.base_provider import EmbeddingsProvider, LLMProvider
from engram.providers.openai_provider import OpenAIEmbeddingsProvider, OpenAILLMProvider
from engram.providers.anthropic_provider import AnthropicLLMProvider
from engram.providers.google_provider import GoogleEmbeddingsProvider, GoogleLLMProvider

__all__ = [
    "EmbeddingsProvider",
    "LLMProvider",
    "LocalSentenceTransformersProvider",
    "OpenAIEmbeddingsProvider",
    "OpenAILLMProvider",
    "AnthropicLLMProvider",
    "GoogleEmbeddingsProvider",
    "GoogleLLMProvider",
]


def __getattr__(name):
    if name == "LocalSentenceTransformersProvider":
        from engram.providers.local_sentence_transformers import LocalSentenceTransformersProvider
        return LocalSentenceTransformersProvider
    raise AttributeError(name)
