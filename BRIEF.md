# Brief · illustrations / journey 1: Corporate Dino

source: intuition-panel conversation · 2026-11-30

pain:
- people lost in the busy corporate race never look at the present from hindsight
- provoke one question: "is it worth it?" — a reflection on choices and tradeoffs, **not** demeaning corporate life
- a personal journey: something to feel, not a lecture

ideas:
- repo = interactive illustrations that let people *feel* a journey; Corporate Dino is the first
- 2D side-scrolling runner, inspired by the browser dino runner (not a copy): simple, pixelated
- hero is a pixelated human (old 2D game style), not a dino
- life runs in a **narrow band** across the screen: baby with parents → study → graduate → corporate → sacrifices → promotions → titles + lifestyle levelling up → old age
- the sprite ages as the progress bar (crawl → backpack → cap → tie → gray → stoop); parents walk beside, then fall behind
- the run speeds up with each promotion; childhood slow, VP years a blur
- the end: the run freezes, the world drains and dissolves, the **reaper fills the screen** with a text box
- reaper asks: "Tell me all about your life… what have you seen and done?"
- the player types whatever they want; **no choice log**, the reaper sees only the words
- the reaper reacts with an expression (eyes / hood tilt, not a cartoon skull) and one quiet line: a mirror, never a grade
- reaper scene is a full experience with animation that carries the weight of the end, but minimal: black, one gray figure, one light

main components:
- runner: canvas band, scroll speed curve, jump input, obstacles (books, exams, deadlines)
- life timeline: stages → { age, title, sprite, speed, scenery }
- sprites: 16×16 pixel grids per life stage, 2 walk frames; reaper ~64×96 at same pixel scale
- end sequence: freeze → grayscale → pixel dissolve → dark → eyes → hood → question typed out
- reaper judge: typed text → { expression, line }
- reaper face: expression → animated eyes + hood pose

directions:
- pilot / first cut: one HTML file, no assets, ~90s run + ~20s reaper intro; success = a friend goes quiet after typing
- next steps: does the player only jump, or can they slow down / look? keyword vs LLM reaper; silence vs one low tone; final frame
- later: a follow-up chat with the reaper ("we will see if I need it later"); more journeys

constraints:
- no choice log fed to the reaper; the player's text is free and personal
- typed words are personal: not stored or sent anywhere unless the design says so out loud
- minimal visuals: pixel art, code-drawn, no heavy assets
- runner *genre* only: own human sprites and look, not a recreation of the Chrome T-Rex game
- tone: reflection on tradeoffs, never mocking corporate life

axes:
- reaper judge: keyword mood (local) | LLM via API proxy | LLM via Claude artifact (`window.claude`) | no judgment, only presence
- player agency: jump only | jump + hold-to-look (slow down, miss promotions) | no input (scroll-driven, watch only)
- hindsight beat: none, fade out | slow replay of the life you ran past | the player's own words left on screen
- content shape: hardcoded in one file | `journey.json` + shared engine (many journeys)
- where it runs: open a local file | static site (GitHub Pages) | published Claude artifact
