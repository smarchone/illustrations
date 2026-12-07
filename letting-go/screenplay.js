// What the reaper says, per night. Edit between the backticks; save; reload.
//
//   ## id                    starts a night (an id from situations.js)
//   reaper (face): a line    he speaks. face: open · soft · tilted · closed · narrowed
//   pause: 2                 a silence, in seconds
//   release: words           the hint shown when the scene comes back: how to let go
//   # anything               a note; ignored
//
// He comes sooner each night, and says less: 4 lines, 3, 2, 1, then nothing.
// Try it from the console: Game.dev.help() lists the controls; Game.dev.night(3) jumps to a night, Game.dev.skip() speeds through.

LG.SCREENPLAY = `
## two-offers
reaper (open): Hey. Breathe. You've read those letters forty times.
reaper (tilted): You think one door is right and one is ruin.
reaper (soft): From where I stand, both roads end with me. Walk either one with your whole heart.
reaper (open): The only wrong door is the doorway.
release: pick a door, then walk through it

## the-launch
reaper (narrowed): Two in the morning, and you're holding every plate.
reaper (soft): That's a hot plate. You call it responsibility. Your hands call it something else.
reaper (open): Put it down. Something may fall. The world was spinning long before you held it.
release: let go

## we-need-to-talk
reaper (soft): You can't hold anyone in place. Nobody ever could. Not even me.
reaper (closed): Everything you love is already on its way somewhere. Love it while it's here.
release: stop reaching

## everything
reaper (open): Only one deadline is real, and it's mine. The rest is a pile. One thing. Then the next.
release: one at a time

## the-hot-plate
# he says nothing here. A hot plate in the dark, and the words of the other nights rising off it. If you let go, he only nods.
`;
