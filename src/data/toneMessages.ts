import type { Mode, ToneStyle } from '../types';

// Each tone style holds messages keyed loosely by mode.
// 'crash' will only sample from soft tones (spiritual_calm, cute_kind, humorous).
// 'pushy_respectful' is excluded from crash entirely - too harsh for a low day.

interface ToneMessage {
  text: string;
  modes: Mode[];
}

export const TONE_MESSAGES: Record<ToneStyle, ToneMessage[]> = {
  spiritual_calm: [
    {
      text: 'Today is not about forcing life. Just bring the system back into balance.',
      modes: ['crash', 'low_sleep', 'normal'],
    },
    {
      text: 'Breath first. Action second. The day will arrange itself.',
      modes: ['crash', 'low_sleep', 'normal', 'build'],
    },
    {
      text: 'You are not behind. You are exactly where the next small step starts.',
      modes: ['crash', 'low_sleep'],
    },
    {
      text: 'Steady is a skill. Practice it once today.',
      modes: ['normal', 'build'],
    },
    {
      text: 'The body keeps the score. Listen before you push.',
      modes: ['crash', 'low_sleep'],
    },
  ],
  motivational: [
    {
      text: 'One clean day creates momentum. Win the next small action.',
      modes: ['low_sleep', 'normal', 'build'],
    },
    {
      text: 'Energy follows action. Start with water and a 5 minute walk.',
      modes: ['low_sleep', 'normal'],
    },
    {
      text: 'Build the day brick by brick. Sleep, food, move, repeat.',
      modes: ['normal', 'build'],
    },
    {
      text: 'Good sleep last night. Stack one strong habit on top of it today.',
      modes: ['build'],
    },
    {
      text: 'You showed up. That is already half the work done.',
      modes: ['low_sleep', 'normal'],
    },
  ],
  pushy_respectful: [
    {
      text: "Bro, don't negotiate with the junk today. Water and protein first.",
      modes: ['low_sleep', 'normal', 'build'],
    },
    {
      text: 'No more excuses for the chips drawer. Close it. Walk for 5.',
      modes: ['normal', 'build'],
    },
    {
      text: 'Phone down for 15 minutes. Your brain has been screaming for a break.',
      modes: ['normal', 'build'],
    },
    {
      text: 'Gym is on the schedule. Even a half session counts. Move.',
      modes: ['normal', 'build'],
    },
    {
      text: 'Sleep was solid. Now finish the food checklist properly today.',
      modes: ['build'],
    },
  ],
  cute_kind: [
    {
      text: 'Tiny reset today. Water, food, walk, sleep. That is enough.',
      modes: ['crash', 'low_sleep'],
    },
    {
      text: 'Soft start. One small action and we call the morning a win.',
      modes: ['crash', 'low_sleep', 'normal'],
    },
    {
      text: 'Be kind to today. Brain fog is real. We will go slow together.',
      modes: ['crash', 'low_sleep'],
    },
    {
      text: 'Look at you, opening the app. That counts too.',
      modes: ['crash', 'low_sleep', 'normal'],
    },
    {
      text: 'Sweet little day. Drink the water, eat the protein, take the walk.',
      modes: ['normal', 'build'],
    },
  ],
  humorous: [
    {
      text: 'Your brain has 47 browser tabs open. Let us close at least 5.',
      modes: ['crash', 'low_sleep', 'normal'],
    },
    {
      text: 'Plot twist: a glass of water is, in fact, not boring.',
      modes: ['low_sleep', 'normal', 'build'],
    },
    {
      text: 'The chips do not love you. They are using you for your hands.',
      modes: ['normal', 'build'],
    },
    {
      text: 'If sleep was a Steam game today, you bought the demo.',
      modes: ['crash', 'low_sleep'],
    },
    {
      text: 'Brain fog mode: ON. Reboot recommended. Try silence v1.0.',
      modes: ['crash', 'low_sleep', 'normal'],
    },
  ],
};

// Tones safe for crash mode. Pushy is excluded by spec.
export const CRASH_SAFE_TONES: ToneStyle[] = ['spiritual_calm', 'cute_kind', 'humorous'];
