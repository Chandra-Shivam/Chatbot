export type MessageRole = 'incoming' | 'outgoing' | 'system';
export type MessageSource = 'text' | 'screenshot' | 'auto';

export interface AIAnalysis {
  sentiment: string;
  intent: string;
  topics: string[];
  confidence: number;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: MessageRole;
  content: string;
  source: MessageSource;
  screenshot_url: string | null;
  ocr_text: string | null;
  ai_analysis: AIAnalysis | null;
  created_at: string;
}

export interface MessageCreate {
  content: string;
  role: MessageRole;
  source?: MessageSource;
}
