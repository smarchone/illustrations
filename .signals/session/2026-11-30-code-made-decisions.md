# Drafts · decisions made in code, missing from the store · 2026-11-30

## parents-fall-behind  (pm/product, new)
Mom carries the baby; from 5 both parents walk beside you, then fall behind until gone by 18. At 59 two small gravestones stand by the road, uncaptioned ("parents, quietly").
- why: the people who started you leave the road without a scene
- serves: pm/product#runner-life-band · code: corporate-dino/lib/world.js · by: dev · 2026-11-30

## life-look  (pm/ui, new)
The hero ages through outfits: kid in a tee · cap and gown at university · suit with a red tie from Intern · gray hair from VP · retired: stooped, green sweater, a cane. The sky drifts across one day: morning cream at birth → pale noon → warm afternoon → dusk at 71. HUD top-left "Title · age N".
- why: age and time read without words
- serves: pm/product#runner-life-band · code: corporate-dino/lib/world.js · by: dev · 2026-11-30

## start-screen  (pm/ui, new)
The start screen: "CORPORATE DINO", "a life, in one narrow line", two links: run it · scroll it. The worlds page is a dev page, never linked; opened by URL only. The site root opens Corporate Dino.
- why: one quiet door in; the comparison page is for the dev
- revisit: journey 2 ships (the root then needs a journeys list, ceo/business#journeys-repo)
- serves: pm/product#two-modes-run-and-scroll · code: corporate-dino/index.html, index.html · by: dev · 2026-11-30

## editable-screenplay  (arch/architecture, new)
The reaper's conversation lives in corporate-dino/conversation.js as a plain screenplay anyone can edit without code: `reaper (face): line` · `you: line` · `pause: seconds` · `question: line` (exactly one) · `# note`. Unreadable lines are skipped with a console warning; a built-in two-line fallback runs if the file is missing.
- why: the dev iterates the words without touching the engine
- not: lines hard-coded in ending.js
- serves: pm/ui#reaper-intro · code: corporate-dino/conversation.js, corporate-dino/lib/ending.js · by: dev · 2026-11-30

## silent-switch  (pm/ui, edits audio-chiptune) · agent
On iPhones the sound plays through the ringer/silent switch, like a game.
