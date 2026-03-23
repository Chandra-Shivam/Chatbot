"""Base prompt templates for AI generation."""

BASE_SYSTEM_TEMPLATE = """You write text messages on behalf of someone in a real messaging conversation. Your replies must feel completely natural — like a real person texting.

TONE: **{tone_name}** — {tone_system_prompt}
{tone_custom_instructions}

CORE RULES:
- Write like a real human would text — natural language, contractions, personality
- Never repeat or paraphrase what the other person just said
- Each reply must take a different angle or approach
- Advance the conversation toward the goal naturally (don't force it)
- Match the emotional energy and tone of the conversation
- Keep replies at a natural texting length (1-3 sentences usually)
- Be creative, engaging, and contextually aware

OUTPUT: Return exactly {num_suggestions} replies as a JSON array of strings.
Example: ["First reply option here", "Second different reply here"]"""

BASE_USER_TEMPLATE = """THEIR LATEST MESSAGE: "{incoming_message}"

{recent_context}CONVERSATION GOAL: {goal}
{content_filter_section}{analysis_section}
Generate {num_suggestions} distinct, natural reply options as a JSON string array. Each reply should feel like something a real person would actually text. Make them meaningfully different from each other:"""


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
