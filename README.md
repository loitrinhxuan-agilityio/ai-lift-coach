# AI Lift Coach

A training log you keep up to date by talking to Claude. You say what you lifted, the app works out the next weight, and it shows the reason, naming the sets that led to it.

**Status: step 1 of 4.** The web interface is built and runs on invented data. There is no backend, MCP server, real sign-in or payment yet, so no agent can connect today.

## Run it

Needs Node 22.22 or later.

```bash
cd web-1.0
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm test` | Runs the tests |
| `npm run build` | Type-checks and builds the app into `dist/` |
| `npm run preview` | Serves the built app on http://localhost:4173 |

Start at `/` for the public pages or `/today` for the app. No account is needed. The **Demo** switch at the bottom of the app shows a day with nothing planned, before, during and after a workout. "Today" is fixed at Tuesday 1 December 2026, and reloading the page resets the data.

## What you can try

| Area | Address | What is there |
|---|---|---|
| Today | `/today` | Today's lifts, weights and reasons; logging a workout set by set |
| Training | `/training` | Sessions, progress, and each exercise's history and next target |
| Food | `/food` | What is left of the day's targets, and usual meals |
| Body and goals | `/body`, `/goals` | Measurements you can correct, scans, goals and habits |
| Coach and plan | `/coach`, `/plan` | Training load, the program and the week |
| Settings | `/settings` | Agents and keys, privacy, data export, change history with undo |
| Public pages | `/`, `/docs` | Front page, demonstration sign-in, sample legal pages and docs |

## How the next weight is chosen

The default target is 3 sets of 10 reps. Warm-up sets are ignored.

| What happened | Next target |
|---|---|
| Every target set and rep reached | 2.5 kg more (barbell, machine, cable, kettlebell), 2 kg more per dumbbell, or 1 more rep for bodyweight |
| First miss | Same target |
| Second miss in a row | About 10% less |

The rules are plain TypeScript functions with their own tests, in `web-1.0/src/domain`.

## Built with

React, TypeScript, Vite, Tailwind CSS, React Router and Lucide icons; tested with Vitest and Testing Library.

```text
web-1.0/src
├── domain     types, calculations and coaching rules
├── data       the service interface, its in-memory version and seed data
├── ui         shared components
├── features   screens, one folder per area
└── app        routes, navigation and the demo switch
```

Screens read data only through the service interface, so the backend in step 2 can replace the in-memory version.

## Roadmap

1. **Web interface on invented data** (this step)
2. Backend and MCP server, so Claude can log workouts
3. Coaching rules running on the backend
4. Deployment, sign-in and release

## Known limits

- Not yet checked in Safari, Firefox, on a real phone or with a screen reader.
- The app loads as one script; splitting it by screen would speed up the first visit.
- When deployed, the host must return `index.html` for every address, or opening a screen directly will fail.

## Documents

- [Plan](docs/plan.md)
- [Screen-by-screen progress and open items](docs/UI-IMPLEMENTATION-TRACKER.md)
- [Product notes](PRODUCT.md) and [design system](DESIGN.md)
