export interface Conversation {
  id: string;
  title: string;
  goal: string | null;
  tone_profile_id: string | null;
  auto_reply_enabled: boolean;
  context_summary: string | null;
  status: 'active' | 'archived';
  metadata_json: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  message_count?: number;
  last_message_preview?: string;
}

export interface ConversationCreate {
  title: string;
  goal?: string;
  tone_profile_id?: string;
}

export interface ConversationUpdate {
  title?: string;
  goal?: string;
  tone_profile_id?: string;
  auto_reply_enabled?: boolean;
  status?: 'active' | 'archived';
}
