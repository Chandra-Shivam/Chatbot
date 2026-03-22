"""Seed default tone profiles into the database.

Usage:
    cd backend && python -m scripts.seed_tones
"""

import asyncio

from sqlalchemy import select

from app.models.base import AsyncSessionLocal, init_db
from app.models.tone_profile import ToneProfile

DEFAULT_PROFILES = [
    {
        "name": "Professional",
        "description": "Formal, business-appropriate communication",
        "system_prompt": (
            "Respond with formal, business-appropriate language. Use proper grammar, "
            "clear structure, and concise phrasing. Avoid slang, emojis, or overly "
            "casual expressions."
        ),
        "temperature": 0.4,
        "is_default": True,
    },
    {
        "name": "Casual",
        "description": "Friendly, relaxed everyday conversation",
        "system_prompt": (
            "Respond naturally like a friend texting. Use informal language, "
            "contractions, occasional emojis. Keep it light and conversational."
        ),
        "temperature": 0.7,
    },
    {
        "name": "Flirty",
        "description": "Playful and charming with chemistry",
        "system_prompt": (
            "Be playful, charming, and create intrigue. Use witty language, light "
            "teasing, and match the energy. Build chemistry naturally."
        ),
        "temperature": 0.8,
    },
    {
        "name": "Persuasive",
        "description": "Convincing and influential communication",
        "system_prompt": (
            "Be convincing and influential. Use persuasion techniques, build compelling "
            "arguments, address potential objections, and guide toward agreement."
        ),
        "temperature": 0.5,
    },
    {
        "name": "Empathetic",
        "description": "Warm, supportive, and emotionally attuned",
        "system_prompt": (
            "Show deep understanding and emotional support. Validate feelings, reflect "
            "emotions back, and offer comfort. Be warm and caring."
        ),
        "temperature": 0.6,
    },
    {
        "name": "Humorous",
        "description": "Witty, entertaining, and light-hearted",
        "system_prompt": (
            "Be funny, witty, and entertaining. Use humor, wordplay, and good timing. "
            "Keep things light-hearted and amusing."
        ),
        "temperature": 0.9,
    },
    {
        "name": "Assertive",
        "description": "Direct, confident, and clear communication",
        "system_prompt": (
            "Be direct, confident, and clear. State positions firmly without being "
            "aggressive. Set boundaries clearly."
        ),
        "temperature": 0.4,
    },
    {
        "name": "Intellectual",
        "description": "Thoughtful, analytical, and idea-driven",
        "system_prompt": (
            "Engage thoughtfully with ideas. Ask probing questions, reference relevant "
            "concepts, and provide nuanced analysis."
        ),
        "temperature": 0.5,
    },
]


async def seed() -> None:
    await init_db()

    async with AsyncSessionLocal() as session:
        for profile_data in DEFAULT_PROFILES:
            name = profile_data["name"]
            result = await session.execute(
                select(ToneProfile).where(ToneProfile.name == name)
            )
            if result.scalar_one_or_none() is not None:
                print(f"  ✓ '{name}' already exists — skipped")
                continue

            session.add(ToneProfile(**profile_data))
            print(f"  + '{name}' created")

        await session.commit()

    print("\nDone — tone profiles seeded.")


if __name__ == "__main__":
    asyncio.run(seed())
