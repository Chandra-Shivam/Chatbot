"""Reply ranker — scores and ranks generated replies by goal alignment and tone match."""

from app.utils.logging import get_logger

logger = get_logger(__name__)


class ReplyRanker:
    """Ranks and scores reply suggestions based on goal alignment and tone match."""

    @staticmethod
    def rank_suggestions(
        suggestions: list[dict],
        goal_weight: float = 0.6,
        tone_weight: float = 0.4,
    ) -> list[dict]:
        """Rank suggestions by weighted composite score.

        Args:
            suggestions: List of dicts with tone_match and goal_alignment scores (0-10)
            goal_weight: Weight for goal alignment (default 0.6)
            tone_weight: Weight for tone match (default 0.4)

        Returns:
            Sorted list with updated rank values
        """
        if not suggestions:
            return []

        # Calculate composite score
        for s in suggestions:
            tone_score = float(s.get("tone_match", 5))
            goal_score = float(s.get("goal_alignment", 5))
            s["composite_score"] = (goal_score * goal_weight) + (tone_score * tone_weight)

        # Sort by composite score descending
        ranked = sorted(suggestions, key=lambda s: s["composite_score"], reverse=True)

        # Update rank numbers
        for i, s in enumerate(ranked):
            s["rank"] = i + 1
            # Normalize scores to 0-1 range for storage
            s["tone_match_score"] = round(float(s.get("tone_match", 5)) / 10.0, 3)
            s["goal_alignment_score"] = round(float(s.get("goal_alignment", 5)) / 10.0, 3)

        return ranked
