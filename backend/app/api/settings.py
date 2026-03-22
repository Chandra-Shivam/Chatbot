"""Settings API endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db
from app.schemas.settings import SettingResponse, SettingUpdate
from app.services import settings_service

router = APIRouter()


@router.get("/", response_model=list[SettingResponse])
async def get_all_settings(
    db: AsyncSession = Depends(get_db),
) -> list[SettingResponse]:
    settings = await settings_service.get_all_settings(db)
    return [SettingResponse.model_validate(s) for s in settings]


@router.put("/{key}", response_model=SettingResponse)
async def update_setting(
    key: str,
    data: SettingUpdate,
    db: AsyncSession = Depends(get_db),
) -> SettingResponse:
    setting = await settings_service.update_setting(db, key, data.value)
    return SettingResponse.model_validate(setting)
