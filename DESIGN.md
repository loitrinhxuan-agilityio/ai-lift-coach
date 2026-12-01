---
name: AI Lift Coach
description: A dark, calm training log where today's lifts, weights and reasons are read at a glance.
colors:
  bg: "#111113"
  surface: "#19191b"
  surface-2: "#222225"
  line: "#2a2a2e"
  line-strong: "#4a4a52"
  text: "#f4f4f5"
  text-2: "#d7d7db"
  muted: "#a1a1aa"
  muscle: "#ee8079"
  muscle-dim: "#4b3033"
  figure: "#4a4a53"
  figure-base: "#2c2c33"
  figure-edge: "#55555e"
  chart: "#6c86d9"
  good: "#8bd17c"
  warn: "#f6c445"
  bad: "#ff8a8a"
  tint-good: "#1d2a20"
  tint-warn: "#2d2219"
  tint-bad: "#2c1b1d"
typography:
  target:
    fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.375
    letterSpacing: "-0.015em"
    fontFeature: "'tnum'"
  display:
    fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  metric:
    fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "'tnum'"
  title:
    fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.375
  body:
    fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  card-title:
    fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
  label:
    fontFamily: "'Inter Variable', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.33
rounded:
  mark: "4px"
  inner: "12px"
  panel: "16px"
  card-phone: "14px"
  card: "18px"
  dock: "30px"
  full: "9999px"
spacing:
  grid-phone: "10px"
  grid-medium: "12px"
  grid-wide: "16px"
  card-compact: "14px"
  card: "16px"
  card-roomy: "18px"
  page-phone: "16px"
  page: "28px"
components:
  button-primary:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bg}"
    typography: "{typography.body}"
    rounded: "{rounded.full}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.text-2}"
  button-compact:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "32px"
  segmented:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
    rounded: "{rounded.full}"
    padding: "4px"
  segmented-selected:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bg}"
    rounded: "{rounded.full}"
    padding: "6px 12px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  card-stat:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-roomy}"
  tell-claude-row:
    textColor: "{colors.text}"
    typography: "{typography.card-title}"
    padding: "12px 0 0"
  nav-item:
    textColor: "{colors.text-2}"
    rounded: "{rounded.inner}"
    padding: "10px 12px"
  nav-item-active:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.text}"
    rounded: "{rounded.inner}"
  icon-disc:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.text-2}"
    rounded: "{rounded.full}"
    size: "28px"
---

# Design System: AI Lift Coach

## Overview

**Creative North Star: "The Training Day at a Glance"**

A near-black page holding flat, thinly bordered cards, set in one sans-serif family. The screen answers what to lift today and why before it shows anything else: the workout, each next weight and its reason sit where they are seen first, beside a large figure of the muscles trained this week. Numbers are large and light in weight; the words that explain them are small, plain and always present.

The mood is calm and factual. Brightness is spent on text and on the white pill that carries the next action. Colour is information: coral marks muscles, blue marks past values in charts, and green, amber and red report a real status that the card also states in words. The theme is dark only.

This system records every screen: the app (Today, workout, Training, Food, Body, Goals, Coach, Plan, What changed, Settings), the public pages, and the shared navigation, headers, cards, buttons and muscle figure. All of them use one page header and one card.

**Key Characteristics:**
- Dark only, with depth from three neutral steps and 1px borders.
- One family (Inter), large regular-weight figures, 12px as the smallest text.
- White pill for the primary action and the selected option.
- Rounded cards (14px on phones, 18px from 768px).
- Every number comes with its unit, date or period in words.
- Original muscle figure as the one large illustration.

## Colors

A neutral near-black palette with white as the action colour and a few colours that each carry one meaning.

### Primary
- **Chalk White** (`text`): primary text, the fill of primary buttons and selected pills, progress fills, the current bar in a chart, and the keyboard focus outline.

### Secondary
- **Muscle Coral** (`muscle`): main muscles on the figure and today's session blocks on the timeline. It also colours the small sparkle mark that stands for Claude.
- **Dim Coral** (`muscle-dim`): the dark centre of a muscle that only helps, inside a Muscle Coral outline. Solid means main, outlined means helping, so the two differ by shape as well as shade. Coral keeps at least 3:1 against resting muscle, the body, Dim Coral, cards and the page.

### Tertiary
- **History Blue** (`chart`): earlier bars (at 70% opacity), line charts and insight icons.
- **Status Green, Amber and Red** (`good`, `warn`, `bad`): green and amber colour the direction word beside a target (Up, Lower), green marks the connected agent, and the workout card's icon disc turns green once the workout is done. Red text is used for form errors.
- **Status Tints** (`tint-good`, `tint-warn`, `tint-bad`): flat backgrounds behind icon discs, advice blocks, notices and errors.

### Neutral
- **Gym Floor** (`bg`): the page, and text on white pills.
- **Card Black** (`surface`): cards, the sidebar, popovers and the segmented track.
- **Raised Charcoal** (`surface-2`): the active navigation item, the phone dock and neutral icon discs.
- **Hairline** (`line`): card borders and row dividers. **Lit Hairline** (`line-strong`) is the hover border of a linked stat card.
- **Soft White** (`text-2`): secondary emphasis, wide-sidebar navigation and the hover fill of white pills.
- **Quiet Grey** (`muted`): units, captions and inactive controls.
- **Figure Greys** (`figure`, `figure-base`, `figure-edge`): resting muscles, body silhouette and outline.

Three status washes live in the global stylesheet as card gradients (170 degrees, dark green, brown-amber or wine, each with a matching border). A radial charcoal glow sits behind the dashboard figure.

### Named Rules
**The Status-With-Words Rule.** A card takes a green, amber or red wash only when it reports a real status, and the card says that status in words. A card with no status stays Card Black.

**The One Home for Color Rule.** Colour tokens are defined in `web-1.0/src/styles.css`; the default Tailwind palette is switched off.

## Typography

**Display Font:** Inter Variable (with ui-sans-serif, system-ui, sans-serif)
**Body Font:** the same family

**Character:** One family doing all the work through size and weight. Today's weights are the largest and boldest figures on the dashboard; the greeting and totals stay quiet around them.

### Hierarchy
- **Target** (600, 24px from 768px, 22px on phones, snug, tabular): today's weight for each lift, and the current set during a workout. Nothing on the dashboard is larger.
- **Display** (600, 22px from 768px, 20px on phones): the name in the greeting, on one line after a light "Hi," (300, Quiet Grey).
- **Metric** (400, 22px from 768px, 20px on phones, line-height 1, tabular): the figure on a stat card. Unit letters inside a measure are 0.6 of that size and never under 12px; a value made of words is set at 0.7 of the size.
- **Title** (500, 18px, snug): the workout name and the goal's heading.
- **Body** (400, 14px): reasons under each weight (Soft White, line-height 1.5, at most 65 characters wide), workout card rows, primary button text (600). Lift names are 16px medium.
- **Card title** (500, 13px): headings of stat, timeline and insight cards, insight titles and the Tell Claude row.
- **Label** (400, 12px): units, captions, axis ticks and footers.

Other screens head the page with its name at the Display size and the facts about it at 12px underneath. Nothing sits above a heading except a way back. Card headings use Card title; the one figure a small card is about uses Metric.

### Named Rules
**The Twelve Floor Rule.** No text is smaller than 12px.

**The Steady Digits Rule.** Weights, sets, times and metrics use tabular figures, and a number stays on the same line as its "kg".

## Layout

The shell is a fixed navigation plus one centred content column (at most 1152px wide), padded 16px on phones and 28px from 768px, with 16px between page blocks.

The Today grid has three forms. On phones it has two columns: workout, goal and figure span both, and stat cards pair up. From 768px it has twelve columns: workout and goal run full width, then the figure takes four columns over two rows beside two-across stat cards, and the last two stat cards take half the width each. From 1360px it has four columns (figure column 2.2 parts, three stat columns of 1 part): the figure fills the left column and stays in view while scrolling, sized to the window height between 320px and 640px. Below that width the figure has a fixed height: 352px on phones and 320px from 768px. Timeline and insights sit side by side from 768px and span the full width.

Grid gaps grow with width (10px, 12px, 16px). Lists inside cards are rows separated by hairlines, with 8px to 10px of vertical padding. Linked rows and primary buttons are 40px to 44px tall. Segmented options and the copy button are shorter from 768px; on phones they, the account button and the muscle list's summary are 44px.

Below 360px the workout card closes up: no icon disc, tighter line spacing and 4px above and below each lift, so Start workout clears the phone dock on a 700px-tall screen. Text sizes do not shrink.

From 1360px the grid ends in an empty flexible row, so a figure taller than the cards beside it does not stretch them. On phones a focused control scrolls clear of the dock (104px of bottom scroll padding).

Navigation changes with width: a floating bottom dock below 768px, a 66px icon rail from 768px, and a 254px labelled sidebar from 1280px. The account button holds the top right corner of every page, and page headers leave 56px of room for it.

## Elevation & Depth

Surfaces are flat. Depth comes from the step from Gym Floor to Card Black to Raised Charcoal, and from 1px borders. Shadows belong only to things that float over other content.

### Shadow Vocabulary
- **Float** (`box-shadow: 0 10px 28px -12px rgb(0 0 0 / 0.5)`): the phone navigation dock.
- **Popover** (`box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25)`): the account menu and the copy confirmation.

Hover changes a colour at once: a stat card's border lightens, a white pill softens to Soft White, a text row underlines. One movement exists: in a row of tabs the white pill slides to the chosen tab in 200ms on a fast-out curve (`cubic-bezier(0.16, 1, 0.3, 1)`), and the labels change colour with it. People who ask for reduced motion get the change at once. Nothing else is animated.

### Named Rules
**The Flat Card Rule.** Cards in the page flow carry a border and no shadow.

## Shapes

Everything is rounded, and the radius follows the size of the object. Dashboard cards use 14px on phones and 18px from 768px. Navigation items and inner blocks use 12px; the account menu uses 16px. The phone dock uses 30px. Buttons, segmented controls, icon discs, progress segments and meters are full pills. Chart bars and legend squares have small 4px corners.

Borders are 1px solid hairlines. A dashed border marks something that is not product content or not yet filled: the demo switch, empty states and weeks before the log began.

## Components

### Buttons
Plain, solid and easy to hit.
- **Primary:** white pill with near-black semibold text, 44px tall. In the workout card it spans the full width, with the label left and a chevron right. One per card. Before training it starts the workout, with a centred 44px text link to the full plan under it.
- **Secondary:** a hairline pill (`line-strong`), 44px, for a second choice such as keeping or ending a workout, or the previous and next session.
- **Text link:** 13px or 14px semibold Soft White with a 44px target, underlined on hover.
- **Compact:** a hairline pill with 12px semibold text, 32px tall and 44px on phones (Copy), so the card keeps one white button.
- **Stepper:** 48px round hairline buttons for the rep counter.
- **Hover / Focus:** white fills turn Soft White. Every focusable element gets a 2px white outline offset by 2px. Disabled workout buttons drop to half opacity.

### Segmented controls
- **Style:** a bordered Card Black pill track with 4px padding; the selected option is a white pill, others are Quiet Grey. The Training tabs look the same, with a pill that slides between them. On phones every option is 44px tall.
- **Training header:** one heading and one row of tabs stay in place while Sessions, Progress and Exercises change under them. The tab row sticks to the top of the window on a Gym Floor background, the records load once so switching never shows a loading line, and a newly chosen screen starts at its top. Facts about one screen go in its content, so the three headers are the same height.

### Cards / Containers
- **Dashboard card:** Card Black, hairline border, 14px or 18px corners, 16px padding (18px on stat cards from 768px). Parts are separated by hairline rows.
- **Stat card:** the whole card is a link, with a title and up-right arrow, one large figure, its unit, a small graphic and a footer in words. At least 168px tall.
- **Icon disc:** a 28px circle with a 14px line icon that leads a card or row.
- **Goal card:** two rows led by icon discs (the goal with its due date and dated readings, then the program). They stack with a hairline between them; from 1360px they sit side by side, 3 parts to 2, with a vertical hairline.
- **Page header:** an optional back link, the page name, then its facts in muted 12px. A status chip or timer may sit at the right.
- **Lift rows:** name, change in words with an arrow, the target as the largest text, then the reason. The workout card and the Before screen share them.
- **Next time block:** a 12px-cornered block tinted green for more, amber for less and Raised Charcoal for the same, always with the change in words.
- **State screen:** when a screen has nothing to show, a header, one card saying why, and the next step.
- **Card link and row link:** a whole card or a 44px list row opens its screen; the card carries a heading with an up-right arrow.
- **Amount:** a name, "x of y" with its unit, and a 6px white bar. Used for food against targets.
- **Status chip:** a 12px pill that says a status in words (Reached, On pace, Behind pace, Met, Not met, Best), tinted to match.
- **Facts, notice and error note:** name-and-value rows; an announced confirmation, quiet when the change is already visible; a red-tinted error.
- **Day mark:** a training day as filled (done), outlined (changed), play (in progress), cross (missed), dashed (planned) or dash (rest), always with words or a key and no colour.
- **Load gauge:** neutral segments with a white marker and four bands named in words.
- **Key panel:** a new key shown once, selectable, with Copy and Done.
- **Confirm:** a question and two pills before anything is deleted or ended; the safe answer is white and takes the focus.
- **Fix in place:** a reading's Fix opens a number field with Save and Cancel under its row; errors name the allowed range.

### Inputs / Fields
Text, number and select fields are 44px tall with 12px corners and a page-colour fill, bordered `line-strong` in the app and a stronger muted border (about 3:1) on public forms. An invalid public field gets a red border and a red message in place of its hint, with a summary announced above the button and focus on the first problem. Choice rows are radios that fill white when chosen; checkboxes are 24px boxes in a full-row label. The workout screen offers effort as a row of four bordered tiles (12px corners); the chosen tile fills white.

### Navigation
- **Sidebar (1280px up):** brand row, five sections, a Tools group and the connected-agent block at the foot. Items are 13.5px Soft White with a 20px line icon.
- **Active:** Raised Charcoal fill, semibold Chalk White.
- **Rail:** icons only, labels kept for screen readers and shown on hover.
- **Skip link:** a white pill in the top left corner, seen only when it has keyboard focus.
- **Phone dock:** a floating Raised Charcoal pill, inset 16px, with icon over a 12px label for the five sections.
- **Account:** a 36px round initial (44px on phones) with a green dot, opening a 288px menu of hairline rows.

### Tell Claude row
The last row of the workout card, under a hairline and with no fill of its own: the Claude mark, the muted prompt "Tell Claude:", a selectable phrase and a compact Copy pill. The phrase follows the state of the day, the sidebar's Ask Claude copies the same one, and it never records something that did not happen.

### Small graphics
Segments (one pill per planned item), eight bars scaled to the largest with the current one white, a half-circle arc and a 6px meter. Filled parts are white over a 15% white track. They are decoration beside the words that state the same facts.

### Muscle figure
Original front and back line artwork on a 200 by 460 canvas. A dim silhouette whose edge is a stroke layer drawn under the body fill, so only the outer half shows and no line runs down the middle; separate muscle shapes sit on top, solid coral for main muscles and a coral outline around a dim coral centre for helping ones. On Today it shows one side at a time with a Front and Back switch, a legend in words and a list of sets by muscle; the other screens show both sides, with the same legend and list where the muscles are the subject.

### Public pages
They have their own frame: a skip link, a header, the content and sometimes a footer, and each sets its browser tab title. Navigating scrolls to the top and focuses the content. The site header folds its links into a Menu button below 1024px; sign-in, connector and consent pages show only the brand; docs add search and underline tabs. Headings are larger than in the app: 40px, 60px from 768px, for the landing headline, 28px to 36px for sections, 16px to 18px for body text, with 64px to 96px between sections split by hairlines. Demonstration and planned notices are amber-tinted blocks that say so in words. Code blocks carry a label and a Copy button and scroll inside themselves.

## Do's and Don'ts

### Do:
- **Do** put the workout, each next weight and its reason ahead of every other figure.
- **Do** give each number its unit and its date or period in words.
- **Do** state a status in words wherever a status colour appears (The Status-With-Words Rule).
- **Do** use the white pill for the primary action and the selected option.
- **Do** separate parts of a card with hairlines and keep cards flat.
- **Do** keep text at 12px or larger and meet WCAG 2.2 AA contrast, keyboard and screen reader support.

### Don't:
- **Don't** define a colour outside the global stylesheet.
- **Don't** wash a card in green, amber or red for decoration.
- **Don't** show a row of equal boxes of unexplained numbers.
- **Don't** add a small label above a page or card heading.
- **Don't** make anything look usable unless it works.
- **Don't** use another product's name, logo, wording or artwork.
