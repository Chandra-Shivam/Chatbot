"""Tone profile repository — data access for tone profile entities."""

from typing import Sequence
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.repositories.base import BaseRepository
from app.models.tone_profile import ToneProfile


class ToneProfileRepository(BaseRepository[ToneProfile]):
    """Data access layer for tone profiles."""

    def __init__(self, session: AsyncSession) -> None:
        super().__init__(ToneProfile, session)

    async def get_by_name(self, name: str) -> ToneProfile | None:
        """Get a tone profile by its unique name."""
        result = await self.session.execute(
            select(ToneProfile).where(ToneProfile.name == name)
        )
        return result.scalar_one_or_none()

    async def get_default(self) -> ToneProfile | None:
        """Get the default tone profile."""
        result = await self.session.execute(
            select(ToneProfile).where(ToneProfile.is_default.is_(True)).limit(1)
        )
        return result.scalar_one_or_none()

    async def get_all_sorted(self) -> Sequence[ToneProfile]:
        """Get all tone profiles sorted: defaults first, then by name."""
        result = await self.session.execute(
            select(ToneProfile).order_by(
                ToneProfile.is_default.desc(),
                ToneProfile.name.asc(),
            )
        )
        return result.scalars().all()

    async def set_default(self, id: UUID) -> ToneProfile | None:
        """Set a tone profile as default (unsets any existing default)."""
        # Unset current default
        current_default = await self.get_default()
        if current_default:
            current_default.is_default = False
            await self.session.flush()

        # Set new default
        return await self.update(id, is_default=True)
