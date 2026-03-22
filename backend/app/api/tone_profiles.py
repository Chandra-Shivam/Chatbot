"""Tone profile API endpoints."""

from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db
from app.schemas.tone_profile import (
    ToneProfileCreate,
    ToneProfileResponse,
    ToneProfileUpdate,
)
from app.services import tone_service

router = APIRouter()


@router.post("/", response_model=ToneProfileResponse, status_code=201)
async def create_profile(
    data: ToneProfileCreate,
    db: AsyncSession = Depends(get_db),
) -> ToneProfileResponse:
    profile = await tone_service.create_profile(db, data)
    return ToneProfileResponse.model_validate(profile)


@router.get("/", response_model=list[ToneProfileResponse])
async def list_profiles(
    db: AsyncSession = Depends(get_db),
) -> list[ToneProfileResponse]:
    profiles = await tone_service.list_profiles(db)
    return [ToneProfileResponse.model_validate(p) for p in profiles]


@router.get("/{profile_id}", response_model=ToneProfileResponse)
async def get_profile(
    profile_id: UUID,
    db: AsyncSession = Depends(get_db),
) -> ToneProfileResponse:
    profile = await tone_service.get_profile(db, profile_id)
    return ToneProfileResponse.model_validate(profile)


@router.put("/{profile_id}", response_model=ToneProfileResponse)
async def update_profile(
    profile_id: UUID,
    data: ToneProfileUpdate,
    db: AsyncSession = Depends(get_db),
) -> ToneProfileResponse:
    profile = await tone_service.update_profile(db, profile_id, data)
    return ToneProfileResponse.model_validate(profile)


@router.delete("/{profile_id}", status_code=204)
async def delete_profile(
    profile_id: UUID,
    db: AsyncSession = Depends(get_db),
) -> None:
    await tone_service.delete_profile(db, profile_id)
