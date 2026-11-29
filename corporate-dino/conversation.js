// The conversation with the reaper. Edit the script between the backticks; save; reload the page.
//
//   reaper (face): a line        the reaper speaks. face is optional: open · soft · tilted · closed · narrowed · turned
//   you: a line                  you speak (your bubble, bottom left)
//   pause: 2                     an extra silence, in seconds
//   question: a line             the last thing he asks; then the text box opens (exactly one)
//   # anything                   a note to yourself; ignored
//
// Tips: keep lines short enough to read in one breath. Don't use backticks (`) inside the script.
// Try it fast from the browser console: CD.dev.end(), then CD.dev.skip() to speed through.

CD.CONVERSATION = `
reaper (open): Hey. Sit with me a minute…
you: Is this… it?
reaper (soft): It is. Don't worry — nobody's ever been late for this one.
reaper (tilted): You'd be surprised how many ask for one more email first.
you: Who are you?
reaper (soft): The one at the end of every road. Not much of a job title.
reaper (open): Here's a secret, though. I've never had a life of my own.
reaper (closed): I only ever get the last minute of everyone else's.
reaper (tilted): So I collect little things from them. Memories of sorts.... Coffee on a slow morning. Rain on a window. Who laughed at your jokes.
you: I'm not sure I remember them.
reaper (soft): Most people don't, at first. Take your time — a minute is plenty, here.
question: So tell me... what was it like to live?
`;
