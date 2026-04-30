# 6 Pillar Reset Tracker

A mobile-first PWA for night-shift workers rebuilding sleep, energy, and routine. Recovery-first, not a harsh productivity app.

The app adapts to your real day. If sleep was 3 hours and broken, it shifts into Crash Mode and only asks for water, protein, a 5 minute walk, and silence. If sleep was 8 hours, it ramps to Build Mode. The same six pillars, scored softly out of 100 each.

## What it tracks

Six pillars, three check-ins per cycle.

1. **Sleep Stability** - duration, broken yes/no, quality, brain-active-before-sleep
2. **Movement** - phased step targets (3k → 8k), walks, minutes
3. **Gym** - completed, alternative (walk / stretch / 3 movements / rest day), or skipped with reason
4. **Real Food** - no junk, water, protein, fruit, vegetables (foods that existed 100 years ago)
5. **Recovery** - silence / breath, low-stim block, calm reset, no negative content, sunlight (bonus)
6. **Tech-Free Time** - phone, laptop, headphones, music, games all off; minutes logged

Check-ins:

- **After Waking** - sleep timing, quality, brain fog. Computes today's mode.
- **Mid-Shift** - water, protein, junk avoided, movement, current fog and stress.
- **Before Sleep** - food checklist, gym, tech-free, recovery, screen-before-sleep, tomorrow's target.

## Adaptive modes

| Mode | Trigger | Today's plan |
|---|---|---|
| Crash | < 4h sleep OR quality 1-2 | water, protein, 5-10 min walk, no junk binge, 5 min silence, prepare better sleep |
| Low Sleep | 4-5.5h OR broken | light movement, hydrate, protein, fruit/veg, no junk, 10 min tech-free, skip hard gym |
| Normal | 5.5-7h, quality 3+ | step target, gym if scheduled, food checklist, recovery, 15 min tech-free, fog rating |
| Build | 7+h, quality 4-5 | steps +1000, full gym, full food, 25 min tech-free, recovery + sunlight, reflection |

## Lifestyle (cycle) day

Days don't roll over at midnight. A cycle = the date you woke up on. The app stays on the same cycle from afternoon wake-up, through the night shift, into the next morning - all one day. The cycle flips when you submit Before-Sleep.

You can override the cycle date for any log via Edit Today.

## Stack

- React 19 + TypeScript + Vite 7
- Tailwind CSS 3
- First-party service worker + web app manifest
- Custom PWA favicon/app icons and original in-app artwork
- IndexedDB via `idb` for daily logs
- localStorage for user settings
- Recharts for progress charts
- date-fns
- React Router 7

No backend. Local-first by design. Storage layer is modular so Supabase / Firebase / HealthKit / Google Fit / native push can be added later without rewriting screens.

## Setup

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # pure domain/storage validation tests
npm run build    # type-check + production build
npm run preview  # serve the built PWA
```

## Test the flow

1. Open the dev URL on a phone or use desktop responsive mode (~390 px wide).
2. Tap **After Wake** check-in. Try: sleep 06:00 → wake 09:00 → quality 2. Confirm Crash Mode.
3. Re-edit (Edit Today): sleep 22:00 → wake 06:00 → quality 5. Confirm Build Mode.
4. Settings → Load sample data. Open Progress; charts should render 14 days. Open Insights; should show 1-2+ pattern cards.
5. Settings → Export JSON. File downloads.
6. Settings → Reset all data. Returns to empty state.
7. Build the PWA: `npm run build && npm run preview`. Confirm installability and offline reload after the first visit.

## Project layout

```
src/
├── components/   # PillarCard, ScoreBar, ModeBadge, ToneMessage, BottomNav, etc.
├── pages/        # Dashboard, Pillars, Progress, Insights, Settings, EditToday
├── checkins/     # AfterWaking, MidShift, BeforeSleep
├── hooks/        # useSettings, useLogs (context)
├── utils/        # cycleDate, sleepMath, mode, scoring, tone, insights (pure)
├── data/         # toneMessages, modeRecommendations, seed data
├── types/        # all TypeScript interfaces
└── storage/      # db (idb), logs, settings, export
```

Core date, mode, scoring, settings, and import-normalization behavior is covered by Vitest tests.

## Roadmap

**Phase 1 (this release)**
- App shell, dashboard, settings, local storage
- 3 check-ins, pillar score calc, adaptive mode calc
- Progress charts, insights, data export
- PWA install + offline

**Phase 2**
- Native push reminders (Notification API)
- Better insights (more patterns, sample-size weighting)
- Optional cloud sync (Supabase)
- Test suite (vitest) over `utils/`

**Phase 3**
- HealthKit / Google Fit integration for steps + sleep
- AI coach mode (rule-based → LLM)
- Calendar integration for gym scheduling
- Full life-OS surface: tasks, projects, habits

## Note on health

This app helps track lifestyle patterns. It does not diagnose or treat medical conditions. If severe sleep issues, brain fog, or health symptoms continue, speak with a healthcare professional.
