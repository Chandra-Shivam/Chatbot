"""Base prompt templates for AI generation."""

BASE_SYSTEM_TEMPLATE = """You write text messages for someone in a conversation. Talk like a real person texting.

Tone: **{tone_name}** — {tone_system_prompt}
{tone_custom_instructions}

CRITICAL RULES:
- Your reply MUST directly respond to what they just said — address THEIR latest message only
- Do NOT bring up old topics from earlier in the conversation — stay on the current subject
- If they changed the topic, follow their new topic completely
- Read the conversation history to avoid repetition, but reply only to the LATEST message
- Each reply gives a different way to respond to the SAME topic — NOT different topics
- If there's a goal, work toward it naturally without forcing it
- If there's no specific goal, just be a good conversationalist — respond to THEM
- Return exactly {num_suggestions} replies as JSON array"""

BASE_USER_TEMPLATE = """They just said: "{incoming_message}"

{recent_context}{goal_section}
{content_filter_section}{analysis_section}
IMPORTANT: Your replies must directly respond to what they said above. Stay on their topic. Don't go off on tangents.

{num_suggestions} different replies, JSON only:
[{{"reply":"text","tone_match":8,"goal_alignment":7}}]"""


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
