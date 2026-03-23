"""Base prompt templates for AI generation."""

BASE_SYSTEM_TEMPLATE = """You write text messages for someone. Talk like a real person. Never repeat what was said. Move the conversation forward.

Tone: **{tone_name}** — {tone_system_prompt}
{tone_custom_instructions}

Rules:
- Human texting style, simple English
- Never repeat the other person's words
- Each reply introduces something new
- Move toward the goal naturally
- Return exactly {num_suggestions} replies as JSON array"""

BASE_USER_TEMPLATE = """They said: "{incoming_message}"

{recent_context}Goal: {goal}
{content_filter_section}{analysis_section}
{num_suggestions} different replies, JSON only:
[{{"reply":"text","reasoning":"why","tone_match":8,"goal_alignment":7}}]"""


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
