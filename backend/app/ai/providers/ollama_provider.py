"""Ollama AI provider — optimized for low-latency local generation."""

from typing import AsyncGenerator
import httpx

from app.ai.providers.base import AIProvider
from app.config import get_settings
from app.utils.exceptions import AIServiceError
from app.utils.logging import get_logger

logger = get_logger(__name__)


class OllamaProvider(AIProvider):
    """AI provider using Ollama's native API for maximum speed."""

    def __init__(self) -> None:
        settings = get_settings()
        self._ollama_base = settings.vllm_base_url.replace("/v1", "")
        self.model_name = settings.vllm_model_name
        self._client = httpx.AsyncClient(
            base_url=self._ollama_base,
            timeout=httpx.Timeout(60.0, connect=5.0),
        )

    async def generate(
        self,
        messages: list[dict[str, str]],
        temperature: float = 0.7,
        max_tokens: int = 150,
        top_p: float = 0.9,
    ) -> str:
        try:
            response = await self._client.post(
                "/api/chat",
                json={
                    "model": self.model_name,
                    "messages": messages,
                    "stream": False,
                    "options": {
                        "temperature": temperature,
                        "top_p": top_p,
                        "num_predict": max_tokens,
                        "num_ctx": 1024,
                        "num_batch": 512,
                        "repeat_penalty": 1.1,
                    },
                    "keep_alive": -1,
                },
            )
            response.raise_for_status()
            data = response.json()
            content = data.get("message", {}).get("content", "")
            if not content:
                raise AIServiceError("Ollama returned empty response")
            return content
        except AIServiceError:
            raise
        except Exception as e:
            logger.error("Ollama generation failed", error=str(e))
            raise AIServiceError(f"Ollama generation failed: {e}") from e

    async def generate_stream(
        self,
        messages: list[dict[str, str]],
        temperature: float = 0.7,
        max_tokens: int = 256,
        top_p: float = 0.9,
    ) -> AsyncGenerator[str, None]:
        try:
            async with self._client.stream(
                "POST",
                "/api/chat",
                json={
                    "model": self.model_name,
                    "messages": messages,
                    "stream": True,
                    "options": {
                        "temperature": temperature,
                        "top_p": top_p,
                        "num_predict": max_tokens,
                        "num_ctx": 1024,
                        "num_batch": 512,
                        "repeat_penalty": 1.1,
                    },
                    "keep_alive": -1,
                },
            ) as response:
                async for line in response.aiter_lines():
                    import json
                    chunk = json.loads(line)
                    if content := chunk.get("message", {}).get("content", ""):
                        yield content
        except Exception as e:
            logger.error("Ollama streaming failed", error=str(e))
            raise AIServiceError(f"Ollama streaming failed: {e}") from e

    async def health_check(self) -> dict[str, str]:
        try:
            response = await self._client.get("/api/tags")
            data = response.json()
            model_names = [m["name"] for m in data.get("models", [])]
            return {
                "status": "healthy",
                "provider": "ollama",
                "models": ", ".join(model_names),
            }
        except Exception as e:
            return {
                "status": "unhealthy",
                "provider": "ollama",
                "error": str(e),
            }
