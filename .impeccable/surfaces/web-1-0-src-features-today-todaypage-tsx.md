---
version: 1
slug: "web-1-0-src-features-today-todaypage-tsx"
primary_target: "web-1.0/src/features/today/TodayPage.tsx"
related_targets: []
---

# Today dashboard

Scope: `/today` and the parts it needs. Mode: Operate. Approved by the owner on 2026-12-01.

Audience and job: the owner, before training, wants today's lifts, weights and reasons.
Keep: calculations, coaching rules, truthful wording, links, four demo states, Front/Back, Copy, account menu.

## Direction contract

THESIS: A training day read at a glance: what to lift and why sits where a generic dashboard puts notices, beside a large muscle figure. Refused: equal boxes of unexplained numbers.

OWN-WORLD: Near-black page, flat dark cards with thin borders and 14/18 px corners, Inter, large regular-weight numbers, white pill controls, coral muscle highlight. Faint green, amber or red card gradients only for real status, always with words. Own name, wording and artwork.

STORY: The owner sees today's workout and its reasons, starts or continues it, then checks progress and tells Claude something that records nothing false.

FIRST VIEWPORT: Greeting, date and account in one row. At 1360 px and up: muscle figure in the left column; workout card, goal card and three-across stat cards at right. Medium: workout and goal full width, figure beside two-across stats. Phone: one column with paired stats. Primary action sits in the workout card.

FORM: Layout and visual hierarchy pinned to the reference Today page. seed: none (pinned) "closely follow the reference app's design language, layout, visual hierarchy, and interaction patterns while maintaining AI Lift Coach's own product identity".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Decisions

No eyebrow labels on this surface, no drag-to-turn, text at least 12 px, subtle hover feedback. Shared navigation, header and muscle figure change with this surface.

At wide widths the timeline and insights row spans the full width; the reference insets it to the right.

Out of scope, by the owner's limit to Today and directly related parts: section labels above headings on the workout and Training screens (shared PageHeader).

Start and logging (shaped and approved on 2026-12-01): before a workout the card's main button starts the session at once, with a smaller "See the full plan" link. The Tell Claude phrase is a flat row inside the workout card in every state; there is no bottom bar. Sidebar Ask Claude copies the same phrase. "Start workout" stays on the first screen from 320 px up; during a workout Copy is visible without scrolling at 390 x 844 and 1440 x 900.
