"""Pytest configuration and shared fixtures."""

import asyncio
import uuid
from typing import AsyncGenerator
from unittest.mock import AsyncMock

import pytest
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import StaticPool

from app.models.base import Base


# Use in-memory SQLite for tests
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"


@pytest.fixture(scope="session")
def event_loop():
    """Create an event loop for the test session."""
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()


@pytest.fixture(scope="session")
async def test_engine():
    """Create a test database engine."""
    engine = create_async_engine(
        TEST_DATABASE_URL,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()


@pytest.fixture
async def db_session(test_engine) -> AsyncGenerator[AsyncSession, None]:
    """Provide a transactional test database session that rolls back after each test."""
    session_factory = async_sessionmaker(
        bind=test_engine,
        class_=AsyncSession,
        expire_on_commit=False,
    )
    async with session_factory() as session:
        yield session
        await session.rollback()


@pytest.fixture
def mock_ai_provider():
    """Mock AI provider for testing without a real model."""
    provider = AsyncMock()
    provider.generate = AsyncMock(return_value='[{"reply": "Test reply", "reasoning": "Test", "tone_match": 8, "goal_alignment": 7}]')
    provider.generate_stream = AsyncMock()
    provider.health_check = AsyncMock(return_value={"status": "healthy", "provider": "mock"})
    return provider


@pytest.fixture
def sample_conversation_data():
    """Sample data for creating a conversation."""
    return {
        "title": "Test Conversation",
        "goal": "Close the deal professionally",
        "status": "active",
    }


@pytest.fixture
def sample_tone_profile_data():
    """Sample data for creating a tone profile."""
    return {
        "name": f"Test Tone {uuid.uuid4().hex[:6]}",
        "description": "A test tone profile",
        "system_prompt": "Be professional and clear.",
        "temperature": 0.5,
        "top_p": 0.9,
        "max_tokens": 512,
        "is_default": False,
        "content_filter": {},
    }


@pytest.fixture
def sample_message_data():
    """Sample data for creating a message."""
    return {
        "content": "Hey, how are you doing?",
        "role": "incoming",
        "source": "text",
    }
