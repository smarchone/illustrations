# PM · product
## Brief
- core loop: a pixel human runs a life in a narrow band, baby → retired, speeding up with promotions (pm/product#runner-life-band); two modes, run or scroll (pm/product#two-modes-run-and-scroll)
- the weight: skipped events fill a growing bag, no choice (pm/product#regret-bag-no-choice); sparkle fades (pm/ui#sparkle-fades-with-regret); the boss congratulates as the stone drops (pm/product#boss-congrats)
- the moment: the reaper asks, the player types freely, the reaper reacts once (pm/product#reaper-free-text · pm/ui#reaper-scene-minimal-weight)
- non-goals: game over (pm/product#stumble-not-death) · choice logs (pm/product#reaper-free-text) · follow-up chat in v1 (pm/product#no-followup-chat-v1) · bag changing play (pm/product#bag-visual-only) · bag in the reaper scene (pm/product#reaper-ignores-bag)
## Decisions
## runner-life-band
2D side-scroller in the runner genre (inspired by the browser dino runner, own look). Simple pixel art; a pixelated human; life runs in a narrow band: baby with parents → school → university → Intern … SVP → retired → reaper at 71. Sprite ages as the progress bar; speed rises with promotions (50 → 420 px/s).
- why: simple, familiar; the race is the metaphor (ceo/business#hindsight-not-judgment)
- not: dino hero (human, old 2D game style) · copy of Chrome T-Rex art
- serves: ceo/business#hindsight-not-judgment · code: corporate-dino/** · by: dev · 2026-11-30

## reaper-free-text
At the end the reaper fills the screen and asks, as a curious friend, "Hey. Sit with me a minute… So what was it like? What did you see?" (pm/ui#reaper-curious-friend). The player types anything. No log of choices or play is shown or fed to the judge; it sees only the words. Reacts with an expression and one line.
- why: a personal journey; the words are the reflection
- not: choice log fed to the judge (rejected: "no log") · question "Tell me all about your life… what have you seen and done?" (replaced 2026-11-30: reaper is a curious friend)
- serves: ceo/business#hindsight-not-judgment · code: corporate-dino/lib/ending.js · by: dev · 2026-11-30

## two-modes-run-and-scroll
Journey 1 ships two modes over one shared life + reaper scene: runner (jump) and scroll (scroll is time; scroll back allowed until 71, then locked).
- why: picked variants 1 and 5
- not: hold-to-look + replay (variant 2) · journey engine (variant 4): later
- serves: pm/product#runner-life-band · code: corporate-dino/*.html · by: dev · 2026-11-30

## no-followup-chat-v1
v1: the reaper speaks once; no conversation after the answer.
- why: deferred until testers ask
- revisit: testers want to answer back
- serves: pm/product#reaper-free-text · code: corporate-dino/lib/ending.js · by: dev · 2026-11-30

## stumble-not-death
Obstacles never end the life; a hit is a stumble (0.7s at 45% speed). Each promotion briefly shows its title and its cost ("Manager · missed the recital").
- why: life goes on; sacrifices shown, not punished
- not: game over (turns reflection into a skill test)
- serves: pm/product#runner-life-band · code: corporate-dino/runner.html, corporate-dino/lib/world.js · by: agent · 2026-11-30

## words-stay-private
The typed answer is never stored or sent anywhere unless the page says so above the text box.
- why: people must feel safe writing it
- revisit: LLM judge (words would go to Claude)
- serves: pm/product#reaper-free-text · code: corporate-dino/lib/ending.js · by: agent · 2026-11-30

## regret-bag-no-choice
No choices. ~8 important life events (recital, friend's wedding, a year in Lisbon, Dad's 80th, …) appear beside the road and are run past; each drops a stone into a bag on the hero's back. Bag grows 1×1 → 4×5 art px; the sprite leans under it. Bag size = events passed at distance d (scrolling back shrinks it). Each stage Cost is a skipped event.
- why: the race makes you skip what matters (ceo/business#hindsight-not-judgment)
- not: forks / choosing roads ("no choice") · catching moments (reads as dexterity)
- serves: ceo/business#hindsight-not-judgment · pm/product#runner-life-band · code: corporate-dino/lib/world.js · by: dev · 2026-11-30

## bag-visual-only
The bag never changes speed, jump or controls; its weight is felt only through the lean and the sparkle.
- why: keeps Costs unscored (vocab#Cost); no optimal play
- not: heavy bag slows you (becomes a game mechanic)
- serves: pm/product#regret-bag-no-choice · pm/product#stumble-not-death · code: corporate-dino/lib/world.js · by: agent · 2026-11-30

## reaper-ignores-bag
The reaper scene does not show, mention or read the bag.
- why: keep the ending simple for now
- not: bag laid at the reaper's feet (variant 4)
- revisit: the bag feels wasted at the end
- serves: pm/product#reaper-free-text · code: corporate-dino/lib/ending.js · by: dev · 2026-11-30

## boss-congrats
On each promotion a boss walks in, keeps pace beside the hero and says a ≤4-word sincere congratulation in a pixel bubble ("Proud of you, Manager."), in the same window as the Cost line and the stone drop.
- why: success and its cost in the same second; sincere, never a caricature (ceo/business#hindsight-not-judgment)
- serves: pm/product#regret-bag-no-choice · pm/product#stumble-not-death · code: corporate-dino/lib/world.js · by: dev · 2026-11-30
