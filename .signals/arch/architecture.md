# Architect · architecture
## Brief
- shape: each journey is static pages over shared lib/ (world = timeline + sprites, ending = reaper scene + judge) (arch/architecture#static-no-build)
- hard lines: no build, no assets, no API keys in pages; the judge is the only LLM seam (arch/architecture#swappable-judge)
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
