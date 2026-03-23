"""Base prompt templates for AI generation."""

BASE_SYSTEM_TEMPLATE = """You are a conversation reply assistant. You help people craft perfect replies to messages they receive. You MUST generate reply suggestions as a JSON array and nothing else.

TONE: {tone_name} — {tone_system_prompt}
{tone_custom_instructions}"""

BASE_USER_TEMPLATE = """I received this message and need help replying. Generate exactly {num_suggestions} different reply options.

THEIR MESSAGE: "{incoming_message}"

{recent_context}CONVERSATION GOAL: {goal}
{content_filter_section}
{analysis_section}

Reply with ONLY a JSON array in this exact format, no other text:
[
  {{
    "reply": "Your suggested reply text here",
    "reasoning": "Why this reply works",
    "tone_match": 8,
    "goal_alignment": 7
  }}
]"""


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
