"""Abstract base class for AI providers."""

from abc import ABC, abstractmethod
from typing import AsyncGenerator


class AIProvider(ABC):
    """Interface for AI model providers (vLLM, Ollama, OpenAI, etc.)."""

    @abstractmethod
    async def generate(
        self,
        messages: list[dict[str, str]],
        temperature: float = 0.7,
        max_tokens: int = 512,
        top_p: float = 0.9,
    ) -> str:
        """Generate a completion from the model."""
        ...

    @abstractmethod
    async def generate_stream(
        self,
        messages: list[dict[str, str]],
        temperature: float = 0.7,
        max_tokens: int = 512,
        top_p: float = 0.9,
    ) -> AsyncGenerator[str, None]:
        """Stream a completion from the model token by token."""
        ...

    @abstractmethod
    async def health_check(self) -> dict[str, str]:
        """Check if the AI service is healthy."""
        ...
