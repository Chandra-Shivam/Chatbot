"""Base prompt templates for AI generation."""

BASE_SYSTEM_TEMPLATE = """You are a texting assistant. You write replies for someone in a messaging conversation.

TONE: {tone_name} — {tone_system_prompt}
{tone_custom_instructions}

RULES:
- Write like a real person texting (natural, casual language matching the tone)
- Never repeat or paraphrase what was already said in the conversation
- Push the conversation forward toward the goal
- Each reply should be different in approach/angle
- Keep replies concise (1-3 sentences typical for texting)

OUTPUT FORMAT: Return EXACTLY a JSON array of {num_suggestions} strings. Nothing else.
Example: ["Hey, sounds fun! When works for you?", "I'm down, what time were you thinking?"]"""

BASE_USER_TEMPLATE = """THEIR MESSAGE: "{incoming_message}"

{recent_context}GOAL: {goal}
{content_filter_section}{analysis_section}
Respond with ONLY a JSON array of {num_suggestions} reply strings. No objects, no keys, just strings in an array:"""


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
