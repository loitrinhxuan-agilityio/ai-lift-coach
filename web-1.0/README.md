# AI Lift Coach: web 1.0

The web app for a training log that you update by talking to Claude. This version runs on fake data.

## Run it

Needs Node 22.22 or later.

```bash
npm install
npm run dev        # http://localhost:5173
npm test
npm run build
```

## Demo data

- The user and every record (training, food, body, goals, plan and settings) are invented. "Today" is fixed at Tuesday 1 December 2026.
- The **Demo** switch (bottom right) shows the day with nothing planned, before, during and after a workout.
- Buttons change data in memory only. Reloading the page resets it.

## What is built

All screens of the first version:

- Today, with the screens before, during and after a workout.
- Training: sessions, progress, and exercises with history and the next-weight recommendation.
- Food, Body and Goals.
- Coach, Plan, the change history and Settings.
- Public pages: front page, demonstration sign-in, sample legal pages, contact, docs and agent approval.

There is no backend, MCP server, real sign-in or payment yet. Progress per screen is in `../docs/UI-IMPLEMENTATION-TRACKER.md`.

## Layout

| Folder | Contents |
|---|---|
| `src/domain` | Types, calculations and coaching rules. Plain TypeScript. |
| `src/data` | The service interface, the in-memory version and its seed data |
| `src/ui` | Shared components |
| `src/features` | Screens |
| `src/app` | Routes, navigation and the demo switch |

Colors are defined only in `src/styles.css`.
