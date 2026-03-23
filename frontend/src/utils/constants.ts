export const TONE_COLORS: Record<string, { bg: string; text: string }> = {
  Professional: { bg: 'bg-blue-500/20', text: 'text-blue-400' },
  Casual: { bg: 'bg-green-500/20', text: 'text-green-400' },
  Flirty: { bg: 'bg-pink-500/20', text: 'text-pink-400' },
  Persuasive: { bg: 'bg-amber-500/20', text: 'text-amber-400' },
  Empathetic: { bg: 'bg-violet-500/20', text: 'text-violet-400' },
  Humorous: { bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
  Assertive: { bg: 'bg-red-500/20', text: 'text-red-400' },
  Intellectual: { bg: 'bg-cyan-500/20', text: 'text-cyan-400' },
  Seductive: { bg: 'bg-rose-500/20', text: 'text-rose-400' },
  Romantic: { bg: 'bg-pink-500/20', text: 'text-pink-400' },
  Sarcastic: { bg: 'bg-orange-500/20', text: 'text-orange-400' },
  Aggressive: { bg: 'bg-red-500/20', text: 'text-red-400' },
  Submissive: { bg: 'bg-teal-500/20', text: 'text-teal-400' },
  Streetwise: { bg: 'bg-lime-500/20', text: 'text-lime-400' },
  Mysterious: { bg: 'bg-purple-500/20', text: 'text-purple-400' },
  Playful: { bg: 'bg-fuchsia-500/20', text: 'text-fuchsia-400' },
};

export const API_BASE_URL = '/api';
export const WS_BASE_URL = `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}`;
