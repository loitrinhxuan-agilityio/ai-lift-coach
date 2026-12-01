# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary user is the owner: a lifter who logs training by talking to Claude. Their needs win when design choices conflict. People viewing the project as a portfolio piece are second.

The key moment is before training: opening the app to see today's exercises, the weights to use and why.

## Product Purpose

A personal, portfolio-quality, agent-first training log. The user tells Claude what they lifted, Claude logs it, the app works out the next weight, and the web app shows the result.

Success is that before a workout the user can see what to lift today and the reason for each weight, and trust it.

## Positioning

The next weight comes from fixed, testable progressive-overload rules and is always shown with its reason, naming the sets that led to it. Logging happens by talking to Claude, not by filling in forms.

## Operating Context

- Before a workout: check today's plan, targets and reasons.
- During a workout: log sets, by telling Claude or with the workout screen's controls.
- After a workout: check what was recorded and how it compared with the targets.
- Later: review sessions, exercise history and progress.

## Capabilities and Constraints

- A web application used first in a desktop browser, with full support for phone browsers. No native app now.
- React, TypeScript, Vite, Tailwind CSS and Lucide React, in `web-1.0/`.
- All data is invented and held in memory; it resets on reload. Backend, MCP server, real sign-in and payments do not exist yet (see `docs/plan.md`). Sign-in is a demonstration that keeps only a signed-in flag in the browser.
- Built on fake data: Today and Training, Food, Body and Goals, Coach, Plan, change history and Settings, and the public pages. Per-screen state is in `docs/UI-IMPLEMENTATION-TRACKER.md`.
- No price has been decided; the app shows none.
- Coaching rules: default target 3 × 10. All target sets and reps hit: add 2.5 kg (barbell, machine, cable, kettlebell), 2 kg per dumbbell, or 1 rep for bodyweight. First miss: hold. Second miss in a row: about 10% less. Warm-up sets are ignored. Full detail: section 12 of `docs/superpowers/specs/2026-12-01-web-1.0-design.md`.
- Dumbbell weights are per hand. A barbell weight is the total including the bar.
- The demo control that switches the workout state is a demonstration aid, not part of the product.

## Brand Commitments

- Name: AI Lift Coach.
- Follows ideas, screens and flows from an existing reference app, with its own name, wording and artwork. The reference's name, logo, text and artwork must not appear.
- Today follows the reference's layout and visual hierarchy (muscle figure, large numbers, cards), approved on 2026-12-01. It keeps the owner's earlier "calm coach" priority: today's workout, each next weight and its reason come first. This replaces the earlier wish for a text-led page with few cards.

## Evidence on Hand

- Invented demo data in `web-1.0/src/data/seed/`.
- No real users, testimonials, benchmarks or pricing. None may be invented as fact.
- `docs/reference/` holds screenshots with personal data. It is for layout reference only: never commit it or copy its data.

## Product Principles

1. Answer "what do I lift today, and why?" before anything else.
2. Every number is calculated from records, and the same fact reads the same on every screen.
3. Never present a figure or suggested log entry that could mislead or record something that did not happen.
4. Nothing looks usable unless it works.

## Accessibility & Inclusion

Meet WCAG 2.2 AA: contrast, keyboard use and screen reader support.
