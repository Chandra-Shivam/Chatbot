"""Reply ranker — scores and ranks generated replies using heuristic quality signals."""

import re
from app.utils.logging import get_logger

logger = get_logger(__name__)

# Phrases that make a reply sound AI-generated rather than human
AI_PHRASES = {
    "i understand", "that sounds great", "i appreciate", "absolutely",
    "certainly", "i'd be happy to", "no problem at all", "of course",
    "that's wonderful", "how exciting", "i completely", "it's important to",
    "i want you to know", "let me know if", "feel free to",
}


class ReplyRanker:
    """Ranks reply suggestions using heuristic quality signals."""

    @staticmethod
    def rank_suggestions(
        suggestions: list[dict],
        goal: str | None = None,
    ) -> list[dict]:
        """Rank suggestions by quality heuristics.

        Scoring considers:
        - Natural texting length (not too short, not too long)
        - Absence of AI-sounding phrases
        - Conversational markers (questions, specificity)
        - Goal keyword relevance (if goal provided)
        """
        if not suggestions:
            return []

        for s in suggestions:
            reply = s.get("reply", "")
            score = ReplyRanker._score_reply(reply, goal)
            s["tone_match"] = score
            s["goal_alignment"] = score

        ranked = sorted(suggestions, key=lambda s: s["tone_match"], reverse=True)

        for i, s in enumerate(ranked):
            s["rank"] = i + 1
            s["tone_match_score"] = round(s["tone_match"] / 10.0, 3)
            s["goal_alignment_score"] = round(s["goal_alignment"] / 10.0, 3)

        return ranked

    @staticmethod
    def _score_reply(reply: str, goal: str | None = None) -> float:
        """Score a reply from 0-10 based on quality heuristics."""
        score = 5.0
        text = reply.lower().strip()
        word_count = len(text.split())

        # Length scoring: ideal texting length is 8-30 words
        if 8 <= word_count <= 30:
            score += 1.5
        elif 5 <= word_count <= 40:
            score += 0.5
        elif word_count < 4:
            score -= 1.5  # too terse
        elif word_count > 50:
            score -= 1.0  # too verbose for texting

        # Penalize AI-sounding phrases
        ai_count = sum(1 for phrase in AI_PHRASES if phrase in text)
        score -= ai_count * 1.0

        # Reward conversational markers
        if "?" in reply:
            score += 0.8  # questions keep conversation going
        if "..." in reply or "—" in reply or "–" in reply:
            score += 0.3  # natural trailing/dashes
        if re.search(r"[!](?!\s*!)", reply):
            score += 0.2  # single exclamation (not excessive)
        if reply.count("!") > 2:
            score -= 0.5  # too many exclamations

        # Reward specificity (proper nouns, numbers, places)
        if re.search(r'[A-Z][a-z]{2,}', reply[1:]):  # proper nouns after first char
            score += 0.5
        if re.search(r'\d', reply):
            score += 0.3  # specific numbers/times

        # Emoji scoring: 0-1 emoji is natural, more is AI-ish
        emoji_count = len(re.findall(r'[\U0001f600-\U0001f9ff\U0001fa00-\U0001fa6f\U00002702-\U000027b0]', reply))
        if emoji_count == 1:
            score += 0.3
        elif emoji_count > 2:
            score -= 0.5 * (emoji_count - 1)

        # Goal keyword matching
        if goal:
            goal_words = set(goal.lower().split()) - {"the", "a", "to", "and", "or", "is", "it", "in", "for", "of"}
            matches = sum(1 for w in goal_words if w in text)
            if matches > 0:
                score += min(matches * 0.5, 1.5)

        return max(0.0, min(10.0, score))
