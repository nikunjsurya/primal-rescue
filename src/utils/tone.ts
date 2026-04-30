import type { Mode, ToneStyle, TonePreferences } from '../types';
import { CRASH_SAFE_TONES, TONE_MESSAGES } from '../data/toneMessages';

// Deterministic hash from a string -> 32-bit unsigned int.
// We use this to keep the tone message stable for a given (cycleDate, mode)
// so it does not flicker on every render.
function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function pickToneMessage(
  mode: Mode,
  prefs: TonePreferences,
  seed: string
): { text: string; tone: ToneStyle } {
  // Build the candidate pool, filtered by mode and (for crash) by safety.
  const allowedTones: ToneStyle[] = (Object.keys(prefs) as ToneStyle[]).filter(t => {
    if (mode === 'crash' && !CRASH_SAFE_TONES.includes(t)) return false;
    return prefs[t] > 0;
  });

  type Candidate = { tone: ToneStyle; text: string; weight: number };
  const candidates: Candidate[] = [];
  for (const tone of allowedTones) {
    const messages = TONE_MESSAGES[tone].filter(m => m.modes.includes(mode));
    for (const m of messages) {
      candidates.push({ tone, text: m.text, weight: prefs[tone] });
    }
  }

  if (candidates.length === 0) {
    // Fallback: never leave the user without a message.
    return {
      tone: 'cute_kind',
      text: 'Soft start. One small action and we call today a win.',
    };
  }

  const totalWeight = candidates.reduce((acc, c) => acc + c.weight, 0);
  const seedNum = hashStr(`${seed}|${mode}`);
  const target = (seedNum / 0xffffffff) * totalWeight;
  let running = 0;
  for (const c of candidates) {
    running += c.weight;
    if (target <= running) return { tone: c.tone, text: c.text };
  }
  const last = candidates[candidates.length - 1];
  return { tone: last.tone, text: last.text };
}

export const TONE_LABEL: Record<ToneStyle, string> = {
  spiritual_calm: 'Spiritual calm',
  motivational: 'Motivational',
  pushy_respectful: 'Pushy but respectful',
  cute_kind: 'Cute and kind',
  humorous: 'Humorous',
};
