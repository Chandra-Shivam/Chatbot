import traceback

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from typing import AsyncGenerator

import structlog

from app.config import get_settings
from app.api.router import api_router
from app.models.base import init_db
from app.utils.exceptions import ChatAssistanceError
from app.utils.middleware import (
    RequestIdMiddleware,
    RequestLoggingMiddleware,
    ServerErrorMiddleware,
)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application startup and shutdown events."""
    await init_db()
    yield


def create_app() -> FastAPI:
    settings = get_settings()

    application = FastAPI(
        title=settings.app_name,
        description="AI-powered conversation assistant API",
        version="0.1.0",
        lifespan=lifespan,
        redirect_slashes=False,
        docs_url="/docs" if settings.is_development else None,
        redoc_url="/redoc" if settings.is_development else None,
    )

    # Middleware stack (executed bottom-to-top, so order matters):
    # 1. CORS — outermost, handles preflight
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    # 2. Request ID — assigns a unique ID and binds it to structlog context
    application.add_middleware(RequestIdMiddleware)
    # 3. Request logging — logs method, path, status, and duration
    application.add_middleware(RequestLoggingMiddleware)
    # 4. Server error — catches unhandled exceptions, returns sanitized 500
    application.add_middleware(ServerErrorMiddleware)

    @application.exception_handler(ChatAssistanceError)
    async def chatassistance_error_handler(
        request: Request, exc: ChatAssistanceError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.message},
        )

    @application.exception_handler(Exception)
    async def generic_exception_handler(
        request: Request, exc: Exception
    ) -> JSONResponse:
        logger = structlog.get_logger("error")
        logger.error(
            "unhandled_exception",
            path=str(request.url.path),
            method=request.method,
            traceback=traceback.format_exc(),
        )
        return JSONResponse(
            status_code=500,
            content={"detail": "An internal server error occurred."},
        )

    application.include_router(api_router, prefix="/api")

    @application.get("/health")
    @application.get("/api/health")
    async def health_check() -> dict[str, str]:
        return {"status": "healthy", "service": settings.app_name}

    return application


app = create_app()
