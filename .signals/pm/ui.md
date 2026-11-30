# PM · ui
> surfaces, feel and user-facing wording: the start screen, the run's look, the reaper scene, other lives

## reaper-scene-minimal-weight
The ending is a full animated sequence with the weight of the end, but minimal: freeze → grayscale → dissolve (person last) → black → eyes → hood → scripted intro (pm/ui#reaper-intro) → question typed → words float up → face → line → fade → the other lives open by themselves. Black, one gray figure, one light (the eyes); sound per pm/ui#audio-chiptune (drone + letter blips). Expressions use eyes + hood only, no skull face.
- why: "full on experience… keep it minimal"
- not: jump-scare or cartoon skull (breaks the weight) · question right after the hood (replaced 2026-11-30: intro first) · silence (replaced 2026-11-30: late-90s drone + blips) · "live again" link on the dark screen (replaced 2026-11-30: straight to the other lives)
- serves: pm/product#reaper-free-text · code: corporate-dino/lib/ending.js, corporate-dino/lib/style.css · by: dev · 2026-11-30

## mirror-not-grade
The reaper's line is a mirror, never a score: ≤12 words, gentle, second person, no moralizing, never mocks work.
- why: keeps the climax true to ceo/business#hindsight-not-judgment
- serves: ceo/business#hindsight-not-judgment · pm/product#reaper-free-text · code: corporate-dino/lib/ending.js · by: agent · 2026-11-30

## sparkle-fades-with-regret
The hero starts with ~6 twinkling sparkle pixels; they fade as the bag fills, down to 1 faint sparkle by SVP. Computed from bag size.
- why: the life in you dims as regret grows, readable without words
- serves: pm/product#regret-bag-no-choice · code: corporate-dino/lib/world.js · by: dev · 2026-11-30

## reaper-curious-friend
The reaper speaks like a curious friend. Opening line "Hey. Sit with me a minute…" starts the intro (pm/ui#reaper-intro); the question is "So tell me... what was it like to live?". The line is warm, echoes a word from the answer (known word lists only), may end on a rhetorical question; still speaks once. Uses the tilted expression when curious.
- why: visuals carry the weight, words carry warmth; people open up to a friend
- not: a judge's voice (reads as a verdict) · opening + question as one block (replaced 2026-11-30: split around the intro)
- serves: pm/ui#mirror-not-grade · pm/product#no-followup-chat-v1 · ceo/business#hindsight-not-judgment · code: corporate-dino/lib/ending.js · by: dev · 2026-11-30

## audio-chiptune
Run: a synthesized 8-bit loop whose tempo follows run speed (~80 → 160 bpm). Reaper scene: run music cuts at the freeze; a low drone fades in with the eyes; a soft blip per typed letter of the question and the line (late-90s RPG); drone fades with the figure. On iPhones it plays through the ringer/silent switch, like a game. Small mute toggle in the corner; it reads "tap for sound" until sound really plays. Scroll mode: on phones sound starts with the first touch; on desktop the life waits for one click or key ("click or press any key to begin, then scroll"), since a wheel or trackpad never counts as a gesture.
- why: music for the run; late-90s game sounds when the reaper speaks
- not: silence at the end (replaced) · audio files (arch/architecture#static-no-build) · thud on missed moments (replaced 2026-11-30: distracting) · desktop scroll starting silent until a click (replaced 2026-11-30: no sound after scrolling)
- serves: pm/product#runner-life-band · pm/ui#reaper-scene-minimal-weight · code: corporate-dino/lib/audio.js · by: dev+agent · 2026-11-30

## suburb-town-city
Scenery follows the stage of life: suburbs (houses with yards, trees in ones and threes, fences, benches in retirement) before 17 and from 62; a town (low apartments, shops, trees) at university; the city (blocks of 1–4 mixed towers/offices/apartments/shops, lamps, a faint far skyline) from 22 to 62. Uneven spacing and heights throughout.
- why: the career is urban, childhood and retirement are not; uniform props felt flat
- not: uniform props every 90–260px (replaced 2026-11-30)
- serves: pm/product#runner-life-band · code: corporate-dino/lib/world.js · by: dev+agent · 2026-11-30

## reaper-intro
After the hood appears, a scripted intro plays before the text box, comic-style: the reaper's lines in a bubble under him, "your" few lines in a bubble over a small figure of you at the bottom left (the speaker not talking dims); unhurried: ~58ms a letter, a breath before you answer, 1.5–3.6s to read each line; the reaper is Death who has never had a life, curious about the small human things (spirit of Meet Joe Black, original lines). It opens on "Hey. Sit with me a minute…" and ends on the question "So tell me... what was it like to live?". Eyes change per line; taps and keys never rush it (only the console skip does). May name the bag (pm/product#reaper-names-the-bag); never mentions choices.
- why: an engaging way in before the player has to write
- not: one stacked list of lines, you in gray italics, quick pauses (replaced 2026-11-30: felt rushed; speakers blurred) · a tap or key speeds it up (replaced 2026-11-30: rushed the conversation) · question "So what was it like? What did you see?" (replaced 2026-11-30: dev's script) · never mentions the bag (replaced 2026-11-30: pm/product#reaper-names-the-bag)
- serves: pm/product#reaper-free-text · pm/ui#reaper-curious-friend · code: corporate-dino/lib/ending.js · by: dev+agent · 2026-11-30

## other-lives
After the reaper, the dark lifts into morning and the run music returns at its slowest. "Same you. Other lives." types in; six lanes of the same face in other lives appear one by one (climbed the long way up · saw Lisbon after all · stopped for the light · walked on the moon · cooked for the whole table · flew kites with the kids); then "Life could be more." and "live again", which goes back to the start screen (run it · scroll it). The heading and "live again" stay on screen at every size; on short screens only the lanes scroll, each new one scrolled into view.
- why: the ending opens outward after the reaper; "live again" must never sit below the fold
- not: "live again" below the lanes, the whole page scrolling (replaced 2026-11-30: hidden on phones) · "live again" reloading straight into the same mode (replaced 2026-11-30: back to the start screen) · captions "fed everyone they loved", "flew the kite with them" (replaced 2026-11-30: no they/them)
- serves: pm/ui#reaper-scene-minimal-weight · code: corporate-dino/lib/lives.js, corporate-dino/lib/style.css · by: agent · 2026-11-30

## answer-box-on-phones
The reaper's text box: 16px text. On touch screens: a "done" button and the keyboard's done key submit; placeholder "tap here to write"; no automatic focus (the player taps); while typing, the box stays above the keyboard and the reaper shrinks to fit; your small figure leaves the frame. After submitting, the keyboard closes. Desktop: Enter submits, Shift+Enter new line, said in the hint.
- why: typing felt off on phones: zoom on tap, no way to finish, keyboard hid the box
- not: Enter / Shift+Enter hint on phones (no Shift on a phone keyboard) · auto-focus on phones (keyboard springs over the reaper)
- serves: pm/product#reaper-free-text · code: corporate-dino/lib/ending.js, corporate-dino/lib/style.css · by: agent · 2026-11-30

## life-look
The hero ages through outfits: kid in a tee · cap and gown at university · suit with a red tie from Intern · gray hair from VP · retired: stooped, green sweater, a cane. The sky drifts across one day: morning cream at birth → pale noon → warm afternoon → dusk at 71. HUD top-left "Title · age N".
- why: age and time read without words
- serves: pm/product#runner-life-band · code: corporate-dino/lib/world.js · by: dev · 2026-11-30

## start-screen
The start screen: "CORPORATE DINO", "a life, in one narrow line", two links: run it · scroll it. The worlds page is a dev page, never linked; opened by URL only. The site root opens Corporate Dino.
- why: one quiet door in; the comparison page is for the dev
- revisit: journey 2 ships (the root then needs a journeys list, ceo/business#journeys-repo)
- serves: pm/product#two-modes-run-and-scroll · code: corporate-dino/index.html, index.html · by: dev · 2026-11-30
