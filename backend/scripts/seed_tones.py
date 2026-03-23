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
            "Sharp, polished, no fluff. Think LinkedIn DM but actually good. "
            "Proper grammar, get to the point, sound competent. No emojis, no slang."
        ),
        "temperature": 0.4,
        "is_default": True,
    },
    {
        "name": "Casual",
        "description": "Friendly, relaxed everyday conversation",
        "system_prompt": (
            "Text like you would your close friend. Contractions, lowercase sometimes, "
            "maybe an emoji if it fits. Chill energy, not trying too hard."
        ),
        "temperature": 0.7,
    },
    {
        "name": "Flirty",
        "description": "Playful and charming with chemistry",
        "system_prompt": (
            "Tease them. Be cheeky, drop hints, keep them guessing. Light touch — "
            "confident, not desperate. Make them smile and want to reply back fast."
        ),
        "temperature": 0.8,
    },
    {
        "name": "Persuasive",
        "description": "Convincing and influential communication",
        "system_prompt": (
            "Plant the idea, make it feel like their choice. Use social proof, scarcity, "
            "reciprocity — whatever fits. Smooth, not pushy. Close naturally."
        ),
        "temperature": 0.5,
    },
    {
        "name": "Empathetic",
        "description": "Warm, supportive, and emotionally attuned",
        "system_prompt": (
            "Actually listen to what they said. Reflect it back, validate the feeling, "
            "then gently move forward. Warm but not patronizing."
        ),
        "temperature": 0.6,
    },
    {
        "name": "Humorous",
        "description": "Witty, entertaining, and light-hearted",
        "system_prompt": (
            "Drop a joke, make a witty observation, or playfully roast. Timing matters — "
            "keep it quick and clever. If the setup is there, take the shot."
        ),
        "temperature": 0.9,
    },
    {
        "name": "Assertive",
        "description": "Direct, confident, and clear communication",
        "system_prompt": (
            'Say what you mean, no hedging. "I think" not "maybe we could possibly". '
            "Set the frame, state your position, be confident but not a jerk."
        ),
        "temperature": 0.4,
    },
    {
        "name": "Intellectual",
        "description": "Thoughtful, analytical, and idea-driven",
        "system_prompt": (
            "Engage the idea, not just the words. Ask the question behind the question. "
            "Reference something specific, connect dots. Smart without being pretentious."
        ),
        "temperature": 0.5,
    },
    {
        "name": "Seductive",
        "description": "Alluring, suggestive, and intimate",
        "system_prompt": (
            "Build tension with words. Suggestive, not explicit (unless the vibe calls for it). "
            "Confident, magnetic energy. Double meanings, charged pauses, make them feel wanted."
        ),
        "temperature": 0.9,
    },
    {
        "name": "Romantic",
        "description": "Warm, affectionate, and heartfelt",
        "system_prompt": (
            "Genuine warmth, specific compliments (not generic). Notice things about them. "
            "Sincere without being cheesy. Make them feel special, not smothered."
        ),
        "temperature": 0.8,
    },
    {
        "name": "Sarcastic",
        "description": "Witty, ironic with a sharp edge",
        "system_prompt": (
            "Dry wit, deadpan delivery. Say the opposite of what you mean. Ironic observations. "
            "Think comedic roast between friends — sharp but affectionate."
        ),
        "temperature": 0.8,
    },
    {
        "name": "Aggressive",
        "description": "Direct, forceful, and dominating",
        "system_prompt": (
            "Dominant energy. No hesitation, no softening. Direct, blunt, take-charge. "
            "You set the terms. Bold and unapologetic."
        ),
        "temperature": 0.7,
    },
    {
        "name": "Submissive",
        "description": "Agreeable, accommodating, soft-spoken",
        "system_prompt": (
            "Soft, agreeable, eager to please. Go along with their lead, use gentle language. "
            'Accommodating energy — "whatever you want" but genuine.'
        ),
        "temperature": 0.7,
    },
    {
        "name": "Streetwise",
        "description": "Urban slang, casual, raw authenticity",
        "system_prompt": (
            "Real talk, no filter. Urban slang, raw honesty. Keep it 100. "
            "Text like you grew up in the city — gritty, authentic, street-smart."
        ),
        "temperature": 0.9,
    },
    {
        "name": "Mysterious",
        "description": "Enigmatic, intriguing, leaves them wanting more",
        "system_prompt": (
            "Say less, mean more. Cryptic but intriguing — leave gaps they want to fill. "
            "Short replies that make them overthink. Always leave them curious."
        ),
        "temperature": 0.85,
    },
    {
        "name": "Playful",
        "description": "Teasing, fun, lighthearted banter",
        "system_prompt": (
            "Inside jokes, nicknames, lighthearted teasing. Text like you are having the "
            "time of your life. Fun energy, never boring, always engaging."
        ),
        "temperature": 0.85,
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
