# UI implementation tracker

Started 2026-12-01. It records the state of every screen and decides what comes next: work goes top to bottom, taking the first screen that is not **Done**.

**Status:** Done (redesigned or built, and checked) · In progress · Needs redesign (works, older look) · Not built.

**Reference:** AI Lift Coach follows ideas, screens and flows of an existing training-log app, not named here, with its own name, wording and artwork. The Reference column gives the matching address in that app; patterns other than `#today` are inferred. Evidence says what was actually seen: **Capture** (saved signed-in image), **Public** (public page image), **Text** (page text only), **Unseen** (designed from our own parts).

## Screens

| # | Screen | Route | Reference | Evidence | Status | Visual QA | Functional QA |
|---|---|---|---|---|---|---|---|
| 1 | Today | `/today` | `#today` | Capture | Done | Passed | Passed |
| 2 | Before workout | `/today/before` | `#today/before` | Capture, Public | Done | Passed | Passed |
| 3 | During workout | `/today/during` | `#today/during` | Capture, Public | Done | Passed | Passed |
| 4 | After workout | `/today/after/:id` | `#today/after` | Public | Done | Passed | Passed |
| 5 | Sessions | `/training/sessions` | `#training/sessions` | Capture | Done | Passed | Passed |
| 6 | Session detail | `/training/sessions/:id` | `#training/sessions` | Capture | Done | Passed | Passed |
| 7 | Progress | `/training/progress` | `#training/progress` | Capture | Done | Passed | Passed |
| 8 | Exercises and detail panel | `/training/exercises/:id?` | `#training/exercises` | Capture | Done | Passed | Passed |
| 9 | Food | `/food` | `#food` | Capture | Done | Passed | Passed |
| 10 | Food targets | `/food/targets` | `#food/targets` | Capture | Done | Passed | Passed |
| 11 | Usual meals | `/food/usuals`, `/food/usuals/:id` | `#food/usuals` | Capture (empty list), Unseen | Done | Passed | Passed |
| 12 | Body | `/body` | `#body` | Capture | Done | Passed | Passed |
| 13 | Measurement | `/body/metrics/:id` | `#body/metrics` | Capture | Done | Passed | Passed |
| 14 | Scans | `/body/scans`, `/body/scans/:id` | `#body/scans` | Capture (list), Unseen | Done | Passed | Passed |
| 15 | Aches | `/body/aches/:id` | `#body/aches` | Unseen | Done | Passed | Passed |
| 16 | Goals | `/goals` | `#goals` | Capture | Done | Passed | Passed |
| 17 | Goal detail | `/goals/:id` | `#goals` | Capture | Done | Passed | Passed |
| 18 | Habit and benchmark | `/goals/habits/:id`, `/goals/benchmarks/:id` | `#goals` | Unseen | Done | Passed | Passed |
| 19 | Coach | `/coach` | `#coach` | Capture | Done | Passed | Passed |
| 20 | Plan | `/plan` | `#plan` | Capture | Done | Passed | Passed |
| 21 | Program | `/plan/program` | `#plan/program` | Capture | Done | Passed | Passed |
| 22 | Plan setup, week, zones | `/plan/setup/:step`, `/plan/week/:id`, `/plan/zones` | `#plan` | Capture (setup, zones), Unseen | Done | Passed | Passed |
| 23 | What changed | `/activity` | `#activity` | Capture | Done | Passed | Passed |
| 24 | Settings | `/settings` | `#settings` | Capture | Done | Passed | Passed |
| 25 | Settings pages | `/settings/{appearance,privacy,subscription,data,gym,notes,manual-edit}` | `#settings` | Capture, Unseen (manual edit) | Done | Passed | Passed |
| 26 | Agents and connect | `/settings/agents`, `/connect` | `#settings/agents` | Capture, Unseen (steps) | Done | Passed | Passed |
| 27 | Landing | `/` | `/` | Public | Done | Passed | Passed |
| 28 | Sign in and sign up | `/signin`, `/signup` | `/` | Public | Done | Passed | Passed |
| 29 | Legal and contact | `/privacy`, `/terms`, `/contact` | `/` | Public | Done | Passed | Passed |
| 30 | Docs | `/docs/*` | `/` | Public | Done | Passed | Passed |
| 31 | Agent consent | `/consent`, `/connector` | `/` | Unseen | Done | Passed | Passed |

## How each screen is checked

- **Visual QA:** screenshots at 1440, 768, 390 and 320 px; no sideways scroll, no text under 12 px, nothing covered by the phone navigation; design detector clean.
- **Functional QA:** unit tests written first; links, controls and every state tried; no console errors.
- **Critique:** `/impeccable critique` run by one reviewer in one context, not the two-agent form (no agents were requested). Scores are therefore less independent than the Today critiques.

## Run assumptions

- No new reference sign-in was made. Existing captures were used; they hold personal data, stay out of git, and nothing from them is copied.
- All data is invented and held in memory.
- On 2026-12-01 the owner approved "go mixed": Parts 1 and 2 are committed and merged into `feat/web-ui` once checked; Parts 3 and 4 were built in parallel by two agents; the owner approved merging both on 2026-12-01. Nothing is pushed and `main` is not changed.

## Screen notes

### 1. Today — Done
- **Impeccable:** critique, clarify, typeset, layout, colorize, shape, polish (see git history). Latest stored critique score 25/40, taken before the last five steps.
- **Decisions:** recorded in `DESIGN.md` and `.impeccable/surfaces/`.
- **Left open:** no "Try again" on a load error; Sessions and Volume include a running workout while Time trained does not; "Nothing planned" does not name the next workout.

### 2–4. Before, During and After workout — Done
- **Impeccable:** critique before the redesign (26, 25 and 26 of 40; not re-scored), then layout, typeset, distill, shape, harden, clarify, polish. Detector clean.
- **Visual QA:** 1440, 768, 390 and 320 px, including empty, run and finished states.
- **Functional QA:** unit tests; real clicks at 1440 and 320 px: start, log, end with a question, keep going, end, confirm, open the session.
- **Decisions:** one shared header with a back link and facts under the name; Today's lift rows on Before; the Tell Claude row on Before and During; whole-workout progress on During; ending with sets left asks once, ending with none discards at once; the summary lists what was lifted.
- **Assumption:** Before does not repeat Today's one-screen fit; its Start button follows the lifts.

### 5–8. Sessions, Session detail, Progress, Exercises — Done
- **Impeccable:** layout, typeset, distill, colorize, clarify, polish from a visual review against Today and the captures; critique saved after the redesign (30, 31, 29, 29 of 40). Detector clean.
- **Visual QA:** 1440, 768, 390 and 320 px.
- **Functional QA:** unit tests; tabs, run and period switches and opening an exercise clicked at 1440 and 320 px. The new Training design tests were not run before the change they cover.
- **Decisions:** no line above any heading; green or amber only with a stated direction; the exercise panel stays in view on wide screens; one "How it went" card per session.
- **Left open (from the critiques):** all weeks are open at once on Sessions; no search on Exercises; Progress does not point out which lift needs attention; on phones "How it went" sits under the set tables.

### 9–11. Food, Food targets, Usual meals — Done
- **Impeccable:** shape (decisions below), layout, typeset, clarify, polish; critique saved for Food after the build (30/40). Detector clean.
- **Visual QA:** 1440, 768, 390 and 320 px, training and rest day. **Functional QA:** unit tests; opening a usual meal and copying clicked at 1440 and 320 px.
- **Decisions:** "kcal left" leads, with protein, carbs and fat as bars with words; a training day is any day with a planned workout; carbohydrate is what remains after protein and fat; calories burned are never added back; phrases that could record food carry a blank.
- **Assumptions:** invented targets and four invented usual meals; meals cannot be edited here (the design lists editing only for body readings).

### 12–15. Body, Measurement, Scans, Aches — Done
- **Impeccable:** shape, layout, typeset, harden, clarify, polish; critiques saved for Body (30/40) and Measurement (29/40). Detector clean.
- **Visual QA:** as above. **Functional QA:** unit tests; fix, delete with a question, range, tabs and deleting a day clicked at 1440 and 320 px.
- **Decisions:** one reading per day holds all measures; fat mass is calculated and cannot be edited; a change is stated, never judged good or bad; deleting asks first with the safe answer focused; measure tabs scroll sideways on phones.
- **Assumptions:** aches and scan detail had no reference image and are our own design; the ache page gives no medical advice beyond seeing a professional.

### 16–18. Goals, Goal detail, Habit and Benchmark — Done
- **Impeccable:** shape, layout, typeset, colorize, clarify, polish; critique saved for Goals (31/40). Detector clean.
- **Visual QA:** as above. **Functional QA:** unit tests; opening a goal and a benchmark result clicked.
- **Decisions:** "now" and progress are calculated from records; pace compares progress with a straight line to the due date, with 5% leeway; status is written, colour only repeats it; Today's goal now opens its page.
- **Assumptions:** habit and benchmark screens are our own design; three goals, two habits and two benchmarks are invented.
- **Left open for Part 2:** wrong meals cannot be fixed; long reading lists on phones; week bars have no target mark; behind pace does not say by how much.

### 19–26. Coach, Plan, What changed, Settings, Agents and Connect — Done
- **Impeccable:** the builder's own design critique and fixes (not stored, not scored); craft floor; detector clean.
- **Visual QA:** 1440, 768, 390 and 320 px. **Functional QA:** unit tests; undo, keys, revoke and connect, set edit and delete, health data, downloads and account deletion clicked at all four widths. The one-hour edit window was checked in tests only.
- **References:** captures for coach, plan, program, setup (focus, time), zones, activity, settings and most settings pages; our own design for the week page, setup program and aches, manual edit, adding agents and keys, and empty, error and deleted states.
- **Decisions:** Coach's main point is lifting load, worded as on Today; invented phases (Base, Build, Review); undo covers 7 days and asks first; keys are obviously fake and shown once; health data off deletes body and food records but keeps sessions and goals; deleting the account signs out to the front page.
- **Left open:** no navigation item is highlighted on Plan, What changed or settings sub-pages; Food and Body do not say that health data is off.

### 27–31. Landing, Sign in and sign up, Legal and contact, Docs, Agent consent — Done
- **Impeccable:** the builder's own critique in one context, unscored; craft floor and persuade mode; detector clean.
- **Visual QA:** 1440, 768, 390 and 320 px. **Functional QA:** unit tests; sign up, sign in, sign out, contact, docs search and consent clicked.
- **References:** public captures; our own design for connector, consent and most docs pages.
- **Decisions:** everything says it is a demonstration; no price is shown; agents are listed as planned; only a signed-in flag is stored. The password field deliberately blocks autofill so no real password is entered, which departs from WCAG 1.3.5 (the owner accepted this on 2026-12-01).
- **Fixed before merging:** app screens now start at the top when opened; going back keeps the place.

### Training header — improved after review on 2026-12-01
- **Impeccable:** critique with the owner's request for a smooth header (single reviewer, 26/40), then harden, optimize, layout and animate.
- **Changes:** one shared header and tabs for Sessions, Progress and Exercises; records loaded once; the start date moved into Progress; sticky tabs; a 200ms sliding pill, off under reduced motion; the scrollbar space is always reserved.

### Before merging into main — 2026-12-01
- New screens start at their top; the two quiet links under the workout buttons are centred again.
- The built app was served and checked: every address loads directly at 1440 and 390 px with no errors, missing files or outside requests, and the browser checks and click-through flows pass on it.
- The root `README.md` describes the project.

## Open across the app
- Not checked in Safari, Firefox, on a real phone or with a screen reader; no full accessibility audit.
- A deployed host must return `index.html` for every address.
- The app ships as one script of about 550 kB; splitting it by screen would speed up the first load.
- Critiques after the Today dashboard were made by the builder, so they are less independent.
