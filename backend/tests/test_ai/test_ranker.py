"""Tests for the reply ranker."""

import pytest
from app.ai.ranker import ReplyRanker


class TestReplyRanker:
    """Tests for ReplyRanker scoring and ranking."""

    def test_rank_suggestions_basic(self):
        """Test basic ranking with default weights."""
        suggestions = [
            {"reply": "Low scores", "tone_match": 3, "goal_alignment": 3, "rank": 1},
            {"reply": "High scores", "tone_match": 9, "goal_alignment": 9, "rank": 2},
            {"reply": "Medium", "tone_match": 6, "goal_alignment": 6, "rank": 3},
        ]

        ranked = ReplyRanker.rank_suggestions(suggestions)

        assert len(ranked) == 3
        assert ranked[0]["reply"] == "High scores"
        assert ranked[0]["rank"] == 1
        assert ranked[1]["reply"] == "Medium"
        assert ranked[1]["rank"] == 2
        assert ranked[2]["reply"] == "Low scores"
        assert ranked[2]["rank"] == 3

    def test_rank_suggestions_scores_normalized(self):
        """Test that scores are normalized to 0-1 range."""
        suggestions = [
            {"reply": "Test", "tone_match": 8, "goal_alignment": 6, "rank": 1},
        ]

        ranked = ReplyRanker.rank_suggestions(suggestions)

        assert ranked[0]["tone_match_score"] == 0.8
        assert ranked[0]["goal_alignment_score"] == 0.6

    def test_rank_suggestions_empty(self):
        """Test ranking empty list."""
        assert ReplyRanker.rank_suggestions([]) == []

    def test_rank_suggestions_custom_weights(self):
        """Test ranking with custom weights favoring tone."""
        suggestions = [
            {"reply": "High tone", "tone_match": 10, "goal_alignment": 1, "rank": 1},
            {"reply": "High goal", "tone_match": 1, "goal_alignment": 10, "rank": 2},
        ]

        # Heavily weight tone
        ranked = ReplyRanker.rank_suggestions(suggestions, goal_weight=0.1, tone_weight=0.9)
        assert ranked[0]["reply"] == "High tone"

        # Heavily weight goal
        ranked = ReplyRanker.rank_suggestions(suggestions, goal_weight=0.9, tone_weight=0.1)
        assert ranked[0]["reply"] == "High goal"

    def test_rank_suggestions_composite_score(self):
        """Test composite score calculation."""
        suggestions = [
            {"reply": "Test", "tone_match": 6, "goal_alignment": 8, "rank": 1},
        ]

        ranked = ReplyRanker.rank_suggestions(suggestions, goal_weight=0.6, tone_weight=0.4)

        # Expected: (8 * 0.6) + (6 * 0.4) = 4.8 + 2.4 = 7.2
        assert ranked[0]["composite_score"] == pytest.approx(7.2)
