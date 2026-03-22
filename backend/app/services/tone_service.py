"""Business logic for tone profile operations."""

from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.tone_profile import ToneProfile
from app.repositories.tone_profile_repo import ToneProfileRepository
from app.schemas.tone_profile import ToneProfileCreate, ToneProfileUpdate
from app.utils.exceptions import NotFoundError, ValidationError


async def create_profile(
    db: AsyncSession,
    data: ToneProfileCreate,
) -> ToneProfile:
    repo = ToneProfileRepository(db)
    existing = await repo.get_by_name(data.name)
    if existing is not None:
        raise ValidationError(f"Tone profile with name '{data.name}' already exists")
    return await repo.create(**data.model_dump())


async def get_profile(db: AsyncSession, profile_id: UUID) -> ToneProfile:
    repo = ToneProfileRepository(db)
    profile = await repo.get_by_id(profile_id)
    if profile is None:
        raise NotFoundError("ToneProfile", str(profile_id))
    return profile


async def list_profiles(db: AsyncSession) -> list[ToneProfile]:
    repo = ToneProfileRepository(db)
    profiles = await repo.get_all_sorted()
    return list(profiles)


async def update_profile(
    db: AsyncSession,
    profile_id: UUID,
    data: ToneProfileUpdate,
) -> ToneProfile:
    repo = ToneProfileRepository(db)
    existing = await repo.get_by_id(profile_id)
    if existing is None:
        raise NotFoundError("ToneProfile", str(profile_id))

    if data.name is not None and data.name != existing.name:
        conflict = await repo.get_by_name(data.name)
        if conflict is not None:
            raise ValidationError(f"Tone profile with name '{data.name}' already exists")

    updated = await repo.update(profile_id, **data.model_dump(exclude_unset=True))
    return updated  # type: ignore[return-value]


async def delete_profile(db: AsyncSession, profile_id: UUID) -> None:
    repo = ToneProfileRepository(db)
    deleted = await repo.delete(profile_id)
    if not deleted:
        raise NotFoundError("ToneProfile", str(profile_id))
