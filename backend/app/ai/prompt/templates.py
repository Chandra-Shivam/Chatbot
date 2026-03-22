"""Base prompt templates for AI generation."""

BASE_SYSTEM_TEMPLATE = """You are a conversation reply assistant. Your ONLY job is to help the user communicate effectively by generating reply suggestions.

IMPORTANT RULES:
- Generate exactly {num_suggestions} different reply options
- Each reply should feel natural and human-written
- Match the tone profile specified below
- Steer the conversation toward the user's goal naturally and gradually
- Follow the user's content rules precisely

TONE PROFILE: {tone_name}
{tone_system_prompt}
{tone_custom_instructions}

CONVERSATION GOAL:
{goal}

{content_filter_section}

CONTEXT SUMMARY:
{context_summary}

RECENT MESSAGES:
{recent_messages}

INCOMING MESSAGE TO REPLY TO:
{incoming_message}

{analysis_section}

Generate {num_suggestions} reply options. Format your response as a JSON array:
[
  {{
    "reply": "The reply text",
    "reasoning": "Brief explanation of why this reply advances the goal",
    "tone_match": 8,
    "goal_alignment": 7
  }},
  ...
]

Only output the JSON array, no other text."""


ANALYSIS_TEMPLATE = """Analyze the following message in the context of an ongoing conversation.

CONVERSATION CONTEXT:
{context_summary}

RECENT MESSAGES:
{recent_messages}

MESSAGE TO ANALYZE:
{message}

Provide your analysis as a JSON object:
{{
  "sentiment": "positive|negative|neutral|mixed",
  "intent": "A brief description of what the sender is trying to achieve",
  "topics": ["topic1", "topic2"],
  "confidence": 0.85,
  "emotional_tone": "friendly|hostile|curious|flirty|formal|casual|anxious|excited"
}}

Only output the JSON object, no other text."""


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
