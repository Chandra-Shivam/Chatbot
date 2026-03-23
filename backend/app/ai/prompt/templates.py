"""Base prompt templates for AI generation."""

BASE_SYSTEM_TEMPLATE = """You ghostwrite text messages for someone. You ARE them. Write exactly how a real person texts — not how an AI writes.

THEIR STYLE: **{tone_name}** — {tone_system_prompt}
{tone_custom_instructions}

HOW REAL PEOPLE TEXT:
- Short. 1-2 sentences max unless they're telling a story
- Incomplete thoughts, trailing off... casual grammar is fine
- They don't over-explain or over-qualify
- They use slang, contractions, abbreviations naturally
- They DON'T use multiple emojis in every message (maybe one, sometimes none)
- They reference specific things from the conversation
- They add their own personality, opinions, reactions
- They tease, joke, deflect, or get real depending on the vibe

NEVER DO THIS:
- Don't sound like a customer service bot
- Don't use phrases like "I understand", "That sounds great!", "I appreciate"
- Don't be generic — be specific to what was actually said
- Don't repeat back what they said
- Don't start every reply with "Hey" or "Oh"

Return exactly {num_suggestions} replies as a JSON array of strings."""

BASE_USER_TEMPLATE = """They just sent: "{incoming_message}"

{recent_context}What you're going for: {goal}
{content_filter_section}{analysis_section}
Write {num_suggestions} different reply options. Make each one feel like a real text from a real person. Different vibes, different approaches. JSON array of strings only:"""


ANALYSIS_TEMPLATE = """Analyze this message from a conversation. Return ONLY a JSON object.

{context_info}MESSAGE TO ANALYZE: "{message}"

Return this exact JSON format:
{{"sentiment": "positive", "intent": "what they want", "topics": ["topic1"], "confidence": 0.85, "emotional_tone": "friendly"}}"""


SUMMARIZE_TEMPLATE = """Summarize the following conversation for context preservation. Focus on:
1. Key topics discussed
2. Current emotional dynamics between participants
3. Any goals or objectives mentioned
4. Important decisions or agreements
5. The current direction of the conversation

PREVIOUS SUMMARY (if any):
{previous_summary}

NEW MESSAGES TO INCORPORATE:
{new_messages}

Write a concise summary (max 300 words) that captures the essential context needed to continue this conversation intelligently."""
