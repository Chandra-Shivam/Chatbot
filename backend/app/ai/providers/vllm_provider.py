"""vLLM AI provider — uses OpenAI-compatible API."""

from typing import AsyncGenerator
from openai import AsyncOpenAI

from app.ai.providers.base import AIProvider
from app.config import get_settings
from app.utils.exceptions import AIServiceError
from app.utils.logging import get_logger

logger = get_logger(__name__)


class VLLMProvider(AIProvider):
    """AI provider using vLLM's OpenAI-compatible API."""

    def __init__(self) -> None:
        settings = get_settings()
        self.client = AsyncOpenAI(
            base_url=settings.vllm_base_url,
            api_key="not-needed",  # vLLM doesn't require an API key
        )
        self.model_name = settings.vllm_model_name

    async def generate(
        self,
        messages: list[dict[str, str]],
        temperature: float = 0.7,
        max_tokens: int = 512,
        top_p: float = 0.9,
    ) -> str:
        try:
            response = await self.client.chat.completions.create(
                model=self.model_name,
                messages=messages,  # type: ignore[arg-type]
                temperature=temperature,
                max_tokens=max_tokens,
                top_p=top_p,
            )
            content = response.choices[0].message.content
            if content is None:
                raise AIServiceError("AI returned empty response")
            return content
        except AIServiceError:
            raise
        except Exception as e:
            logger.error("vLLM generation failed", error=str(e))
            raise AIServiceError(f"AI generation failed: {e}") from e

    async def generate_stream(
        self,
        messages: list[dict[str, str]],
        temperature: float = 0.7,
        max_tokens: int = 512,
        top_p: float = 0.9,
    ) -> AsyncGenerator[str, None]:
        try:
            stream = await self.client.chat.completions.create(
                model=self.model_name,
                messages=messages,  # type: ignore[arg-type]
                temperature=temperature,
                max_tokens=max_tokens,
                top_p=top_p,
                stream=True,
            )
            async for chunk in stream:
                if chunk.choices and chunk.choices[0].delta.content:
                    yield chunk.choices[0].delta.content
        except Exception as e:
            logger.error("vLLM streaming failed", error=str(e))
            raise AIServiceError(f"AI streaming failed: {e}") from e

    async def health_check(self) -> dict[str, str]:
        try:
            models = await self.client.models.list()
            model_ids = [m.id for m in models.data]
            return {
                "status": "healthy",
                "provider": "vllm",
                "models": ", ".join(model_ids),
            }
        except Exception as e:
            return {
                "status": "unhealthy",
                "provider": "vllm",
                "error": str(e),
            }
