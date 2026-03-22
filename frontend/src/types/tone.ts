export interface ToneProfile {
  id: string;
  name: string;
  description: string | null;
  system_prompt: string;
  temperature: number;
  top_p: number;
  max_tokens: number;
  custom_instructions: string | null;
  content_filter: Record<string, unknown>;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface ToneProfileCreate {
  name: string;
  description?: string;
  system_prompt: string;
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
  custom_instructions?: string;
  content_filter?: Record<string, unknown>;
}
