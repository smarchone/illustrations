# PM · product
## Brief
- core loop: a pixel human runs a life in a narrow band, baby → retired, speeding up with promotions (pm/product#runner-life-band); two modes, run or scroll (pm/product#two-modes-run-and-scroll)
- the weight: skipped events fill a growing bag, no choice (pm/product#regret-bag-no-choice); the bag grows silently (pm/product#silent-bag); others run the same road (pm/product#other-runners-silhouettes); sparkle fades (pm/ui#sparkle-fades-with-regret); the boss congratulates as the stone drops (pm/product#boss-congrats); a parallel world shows another you who stayed (pm/product#fork-at-each-regret)
- the moment: the reaper talks you in (pm/ui#reaper-intro), asks, the player types freely, the reaper reacts once (pm/product#reaper-free-text · pm/ui#reaper-scene-minimal-weight); then other lives open (pm/ui#other-lives)
- each life: one random world (pm/product#random-world)
- non-goals: game over, obstacles (pm/product#auto-run-no-obstacles) · choice logs (pm/product#reaper-free-text) · follow-up chat in v1 (pm/product#no-followup-chat-v1) · bag changing play (pm/product#bag-visual-only) · bag shown or read in the reaper scene (pm/product#reaper-names-the-bag)
## Decisions
## runner-life-band
2D side-scroller in the runner genre (inspired by the browser dino runner, own look). Simple pixel art; a pixelated human; life runs in a narrow band: baby with parents → school → university → Intern … SVP → retired → reaper at 71. The baby is carried in a parent's arms (~5s). Sprite ages as the progress bar; speed rises with promotions (90 → 420 px/s).
- why: simple, familiar; the race is the metaphor (ceo/business#hindsight-not-judgment)
- not: dino hero (human, old 2D game style) · copy of Chrome T-Rex art · daily building visits (enter → sit → exit), day/night, people in color beside the road (tried and removed 2026-11-30: cluttered the run) · crawling baby at 50 px/s for 9s (replaced 2026-11-30: too slow)
- serves: ceo/business#hindsight-not-judgment · code: corporate-dino/** · by: dev · 2026-11-30

## reaper-free-text
At the end the reaper fills the screen and speaks as a curious friend through a scripted intro (pm/ui#reaper-intro) that ends on "So tell me... what was it like to live?". The player types anything. No log of choices or play is shown or fed to the judge; it sees only the words. Reacts with an expression and one line.
- why: a personal journey; the words are the reflection
- not: choice log fed to the judge (rejected: "no log") · question "Tell me all about your life… what have you seen and done?" (replaced 2026-11-30: reaper is a curious friend)
- serves: ceo/business#hindsight-not-judgment · code: corporate-dino/lib/ending.js · by: dev · 2026-11-30

## two-modes-run-and-scroll
Journey 1 ships two modes over one shared life + reaper scene: runner (auto-runs after the first press) and scroll (scroll is time; scroll back allowed until 71, then locked).
- why: picked variants 1 and 5
- not: hold-to-look + replay (variant 2) · journey engine (variant 4): later · runner with jump (replaced 2026-11-30: obstacles removed)
- serves: pm/product#runner-life-band · code: corporate-dino/*.html · by: dev · 2026-11-30

## no-followup-chat-v1
v1: the reaper speaks once; no conversation after the answer.
- why: deferred until testers ask
- revisit: testers want to answer back
- serves: pm/product#reaper-free-text · code: corporate-dino/lib/ending.js · by: dev · 2026-11-30

## auto-run-no-obstacles
No obstacles and no jump. The runner auto-runs after the first press; run and scroll modes differ only in who controls time. On each promotion the HUD title glows briefly; its Cost is the caption under the skipped-event scene.
- why: life goes on regardless; sacrifices shown, not punished; nothing to dodge
- not: game over (turns reflection into a skill test) · obstacles + stumble (replaced 2026-11-30: removed) · free jump (does nothing) · title + cost text above the hero (replaced 2026-11-30: room for the boss bubble)
- serves: pm/product#runner-life-band · code: corporate-dino/runner.html, corporate-dino/lib/world.js · by: dev · 2026-11-30

## words-stay-private
The typed answer is never stored or sent anywhere unless the page says so above the text box.
- why: people must feel safe writing it
- revisit: LLM judge (words would go to Claude)
- serves: pm/product#reaper-free-text · code: corporate-dino/lib/ending.js · by: agent · 2026-11-30

## regret-bag-no-choice
No choices. 7 important life events, one per corporate stage (summer with friends, friend's wedding, a year in Lisbon, school recital, family dinners, Dad's 80th, watching them grow up), appear beside the road and are run past; each drops a stone into a sack on the hero's back. Bag grows 2×2 → 5×7 art px; the sprite leans under it from 5 stones. Bag size = events passed at distance d (scrolling back shrinks it). Each stage Cost is a skipped event.
- why: the race makes you skip what matters (ceo/business#hindsight-not-judgment)
- not: forks / choosing roads ("no choice") · catching moments (reads as dexterity)
- serves: ceo/business#hindsight-not-judgment · pm/product#runner-life-band · code: corporate-dino/lib/world.js · by: dev · 2026-11-30

## bag-visual-only
The bag never changes speed or controls; its weight is felt through the lean and the sparkle.
- why: keeps Costs unscored (vocab#Cost); no optimal play
- not: heavy bag slows you (becomes a game mechanic)
- serves: pm/product#regret-bag-no-choice · pm/product#auto-run-no-obstacles · code: corporate-dino/lib/world.js · by: agent · 2026-11-30

## reaper-names-the-bag
The reaper may name the bag in the intro ("You can put that down now… The bag."), never shows it or reads it; the judge never sees it.
- why: the bag lands at the end without becoming a score
- not: the reaper never mentions the bag (replaced 2026-11-30: the bag felt wasted at the end) · bag laid at the reaper's feet (variant 4)
- serves: pm/product#reaper-free-text · code: corporate-dino/conversation.js, corporate-dino/lib/ending.js · by: dev · 2026-11-30

## boss-congrats
On each promotion a boss walks in, keeps pace beside the hero and says a ≤4-word sincere congratulation in a pixel bubble ("Proud of you, Manager."), then leaves; the skipped event's fork follows. Every moment is framed by a quiet beat of ~1.2s: promotion → quiet → boss (in at 0.12 of the stage, gone by 0.40) → quiet → fork (0.52 to 0.95) → quiet → next promotion. Career stages are 10-11s so the boss and fork keep their seconds.
- why: success, then its cost, one after the other with room to breathe, so each gets the player's full attention without overload; sincere, never a caricature (ceo/business#hindsight-not-judgment)
- not: boss and cost in the same second (replaced 2026-11-30: two things at once split attention) · boss arriving the instant the last fork closes (replaced 2026-12-03: back-to-back moments overloaded the player)
- serves: pm/product#regret-bag-no-choice · pm/product#auto-run-no-obstacles · code: corporate-dino/lib/world.js, corporate-dino/lib/fork.js · by: dev · 2026-12-03

## silent-bag
Passing a skipped event, the bag grows smoothly and silently. No slowdown, sound, glance back, stone arc or dip; the event caption just fades gray.
- why: the bumps were distracting; regret accumulates quietly
- not: missed-moment beat with slowdown, thud, glance, stone arc (replaced 2026-11-30: distracting)
- serves: pm/product#regret-bag-no-choice · code: corporate-dino/lib/world.js · by: dev · 2026-11-30

## other-runners-silhouettes
Other people run the same road as dark silhouettes at the hero's life stage, always moving: some pass you, some fall behind; runners never stop. No names, no collision, visual only.
- why: it's a race (ceo/business#hindsight-not-judgment)
- not: a silhouette standing at each skipped event (replaced 2026-11-30: no non-moving ones)
- serves: pm/product#runner-life-band · code: corporate-dino/lib/world.js · by: dev+agent · 2026-11-30

## random-world
Each life (runner or scroll) plays in one world picked at random from: Baseline (as built) · Color drains (each regret takes color out of the whole world, up to 95%) · Seasons (life as a year: spring blossoms <17, summer <30, autumn leaves falling <62, winter snow after). In every world a flock of 9 flies over childhood; one leaves with each regret; one stays. Nothing tells the player which world they got.
- why: chosen from parallel worlds; every life feels a little different
- not: day & night · weather · others living · office days · other you · pulse · tunnel vision · notifications · hourglass · paycheck · one long day · concrete · old photograph · wildflowers · kite · long shadow · fireflies · after the rain (all tried side by side and rejected 2026-11-30) · Birds as its own world (replaced 2026-11-30: birds belong in every life)
- serves: pm/product#runner-life-band · code: corporate-dino/worlds/**, corporate-dino/lib/world.js · by: dev · 2026-11-30

## fork-at-each-regret
At each skipped event a parallel world opens in a 120px strip 14–64px off the road (as far as the screen allows), joined to the hero by a dashed thread; above or below, alternating, first side random per life. Another you (shirt, not suit), full sparkle, no bag, lives two moments of the missed life, full of its people: beach · fire (friends); wedding · dancing (wedding); tiled street · coffee (Lisbon); front row · ice cream (recital); family dinner · Sunday coffee with Mom (dinner); the party · his old stories (Dad's 80th); first bike ride · kite (kids). Caption "in another life" + the moment. Opens on passing the event, stays 0.85 of the stage; distance-timed (scroll rewinds it). The main life still runs past; the bag still grows. Full color in every world.
- why: show what the skipped event would have been, beside the life that skipped it; people make the loss felt
- not: stopping the run to do it (breaks pm/product#regret-bag-no-choice) · one small static scene with hearts (replaced 2026-11-30: too vague) · strip right on top of the road (replaced 2026-11-30: cluttered) · caption "another you" (replaced 2026-11-30: "in another life")
- serves: pm/product#regret-bag-no-choice · code: corporate-dino/lib/fork.js · by: dev · 2026-11-30
