# Reset

A one-screen PWA for night-shift workers. Each day answers two things:

1. **Did you do your reset?** Yes / No. Consecutive "yes" days make your streak.
2. **What did you do?** Tick any of the six pillars: Sleep, Movement, Gym, Real Food, Recovery, Tech-Free. Score = pillars done out of 6, shown out of 100.

Below that, a 5-week calendar shows consistency at a glance (more color = more pillars, dot = reset done). Tap any past day to fill it in.

## Night-shift days

A day doesn't flip at midnight. Before the "New day starts at" hour (Settings, default 11:00) it still counts as the previous day, so a 3 AM log lands on the shift you're working. Set it a few hours before you usually wake.

## Stack

React 19 + TypeScript + Vite + Tailwind. Local-first: everything lives in `localStorage` under `primal-reset:v1`, no backend. Installable and offline via `public/sw.js`. Dark mode follows the phone.

- `src/days.ts`: all logic (cycle date, score, streaks, backup validation)
- `src/App.tsx`: the screen and the settings sheet

## Commands

```bash
npm install
npm run dev
npm test        # domain logic
npm run lint
npm run build
```

Tracks habits only. Not medical advice.
