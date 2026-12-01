# AI Lift Coach: v1 plan

Agreed in the planning thread on 2026-12-01.

## Goal
A personal, portfolio-quality, agent-first training log. You tell Claude what you lifted, Claude logs it through MCP with an Agent Key, the backend stores it and works out a deterministic next-weight recommendation, and a read-only desktop dashboard shows the result.

## Stack
- Frontend: React, TypeScript, Vite, Tailwind CSS, Lucide React; desktop-first, also usable on phones. Which controls stay writable in the real product is decided in step 2; until then, areas outside the step 2 backend stay on fake data.
- Backend: NestJS (TypeScript), Postgres, Prisma.
- MCP: official TypeScript SDK mounted in the same Nest app; tools call the same services the REST routes use.
- Coaching engine: plain TypeScript pure functions with unit tests, no framework code.

## Steps
1. **Complete UI with fake data.** React app in `web-1.0/` with all public and signed-in screens, including exercise history with a chart and the next recommendation with its "why". It follows the ideas, screens and flows of an existing training-log app ("the reference"), with our own name, wording and artwork. Buttons work on fake data that resets on reload. Built in four parts; see the [design](superpowers/specs/2026-12-01-web-1.0-design.md).
2. **Backend + MCP end-to-end slice.** Postgres schema (exercises with aliases, sessions, sets, agent keys). Tools: `log_workout`, `get_workout_history`, `fix_set` / `delete_set`, all safe to retry. Dashboard switches from fake to real data.
3. **Coaching engine.** Progressive overload: all target sets/reps hit -> increase (+2.5 kg barbell, +2 kg dumbbell); partial -> hold; 2 sessions in a row missed -> deload about 10%. Default target 3x10 per exercise. `get_coaching_recommendations` tool; dashboard shows the reason.
4. **Ship.** Deploy, dashboard login, portfolio README.

## Coaching details
- Increase: +2.5 kg barbell, machine, cable; +2 kg per dumbbell; bodyweight +1 rep.
- A miss is any target set or rep not reached. The first holds; the second in a row deloads. Warm-up sets are ignored.
- Edge cases are in section 12 of the design.

## Open details
- Exact increments and the deload percentage can be tuned in step 3.
