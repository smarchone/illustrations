# Architect · architecture
## Brief
- shape: each journey is static pages over shared lib/ (world = timeline + sprites, ending = reaper scene + judge) (arch/architecture#static-no-build); variants are world scripts plugged into one engine (arch/architecture#worlds-as-hooks); the reaper's words live in an editable screenplay file (arch/architecture#editable-screenplay)
- hard lines: no build, no assets, no API keys in pages; the judge is the only LLM seam (arch/architecture#swappable-judge); sound is synthesized (arch/architecture#audio-synth-only)
## Decisions
## static-no-build
Static pages with classic scripts (no modules, no build), open from file://. All art drawn in code as pixel grids; no image or audio assets.
- why: zero setup; minimal pixel style; moves to a Claude artifact as-is
- not: ES modules (blocked on file://) · sprite sheets (assets to manage)
- serves: pm/product#runner-life-band · code: corporate-dino/** · by: agent · 2026-11-30

## swappable-judge
The judge is one async function `CD.judge(text) → {expression: open|soft|narrowed|closed|turned|tilted, line, pauseMs}`. v1 is a local keyword check; the LLM version moves to a Claude artifact (window.claude) and replaces only this function.
- why: LLM later via Claude artifact; no key handling
- not: API key in the page (leaks) · own proxy (a server to run) · five expressions without tilted (replaced 2026-11-30: curious friend needs a curious face)
- revisit: a public site (non-artifact) needs the LLM judge
- serves: pm/product#reaper-free-text · pm/product#words-stay-private · code: corporate-dino/lib/ending.js · by: dev+agent · 2026-11-30

## audio-synth-only
All sound is generated with Web Audio at runtime; no audio files. Audio starts only after a user gesture (key or tap).
- why: zero assets (arch/architecture#static-no-build); browser autoplay rule
- not: recorded tracks (assets, licensing)
- serves: arch/architecture#static-no-build · pm/ui#audio-chiptune · code: corporate-dino/lib/audio.js · by: agent · 2026-11-30

## worlds-as-hooks
A world is one script in worlds/ that registers optional hooks (sky, propColor, behind, road, after, cam, …) on the single engine CD.drawWorld; worlds/index.js is the one list of worlds in play, shared by worlds.html, runner.html and scroll.html. worlds.html runs every world on one clock for side-by-side comparison.
- why: parallel variants iterate fast; the engine stays one
- not: a forked engine per variant · per-world URLs
- serves: pm/product#random-world · arch/architecture#static-no-build · code: corporate-dino/lib/world.js, corporate-dino/worlds/** · by: agent · 2026-11-30

## editable-screenplay
The reaper's conversation lives in corporate-dino/conversation.js as a plain screenplay anyone can edit without code: `reaper (face): line` · `you: line` · `pause: seconds` · `question: line` (exactly one) · `# note`. Unreadable lines are skipped with a console warning; a built-in two-line fallback runs if the file is missing.
- why: the dev iterates the words without touching the engine
- not: lines hard-coded in ending.js
- serves: pm/ui#reaper-intro · code: corporate-dino/conversation.js, corporate-dino/lib/ending.js · by: dev · 2026-11-30

## ga-pageviews
Every Corporate Dino page (index, scroll, runner, worlds) loads the GA4 gtag snippet for G-ZZCV0RCPVZ, the same property as the signals and skills pages. Pageviews only; no custom events, and the reaper's free-text answer never goes to GA.
- why: the dev wants to see visits across their pages in one place
- not: tagging the root redirect page (counts each visit twice) · sending the player's answer or other text to analytics
- serves: arch/architecture#static-no-build · code: corporate-dino/*.html · by: dev · 2026-11-30
