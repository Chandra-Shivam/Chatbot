"""Business logic for application settings."""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.app_setting import AppSetting
from app.utils.exceptions import NotFoundError


async def get_setting(db: AsyncSession, key: str) -> AppSetting:
    result = await db.execute(
        select(AppSetting).where(AppSetting.key == key)
    )
    setting = result.scalar_one_or_none()
    if setting is None:
        raise NotFoundError("Setting", key)
    return setting


async def get_all_settings(db: AsyncSession) -> list[AppSetting]:
    result = await db.execute(
        select(AppSetting).order_by(AppSetting.key)
    )
    return list(result.scalars().all())


async def update_setting(db: AsyncSession, key: str, value: object) -> AppSetting:
    result = await db.execute(
        select(AppSetting).where(AppSetting.key == key)
    )
    setting = result.scalar_one_or_none()
    if setting is None:
        raise NotFoundError("Setting", key)
    setting.value = value
    await db.flush()
    await db.refresh(setting)
    return setting
