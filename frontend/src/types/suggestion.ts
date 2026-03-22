export type FeedbackType = 'good' | 'bad' | null;

export interface ReplySuggestion {
  id: string;
  message_id: string;
  content: string;
  tone_match_score: number;
  goal_alignment_score: number;
  rank: number;
  selected: boolean;
  edited_content: string | null;
  feedback: FeedbackType;
  created_at: string;
}
