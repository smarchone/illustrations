// Letting Go · the five nights. Plain data; the mechanic names a file in lib/mechanics/.
// Each night can be a single situation or a lesson with `scenes: [...]` (picked at random).
// reaperAt: how high the pressure climbs before he comes. Each round he comes sooner; in round 5 he doesn't.
window.LG = window.LG || {};
LG.SITUATIONS = [
  {
    id: "two-offers", fear: "indecision", mechanic: "flip", reaperAt: 1.0,
    card: "11:40pm. Two offer letters.\nBoth expire at 9am.",
    hint: "press to change your mind",
    doors: ["stay", "leap"],
    doorNotes: ["safe, steady, already yours", "new, exciting, unproven"],
    doubts: ["but the commute", "what if it folds", "Dad: take the safe one", "pros list v3", "what would Ana do",
      "it's only money", "it's never only money", "reddit says run", "sleep on it", "you slept on it",
      "the equity is fake", "the safe one is boring", "you'll regret it", "which it?"],
  },
  {
    id: "the-launch", fear: "control", mechanic: "grip", reaperAt: 0.85,
    card: "2am. Launch is tomorrow.\nYou're redoing everyone's work again.",
    hint: "hold to keep every plate spinning",
    plates: ["the deck", "Priya's slides", "the budget", "launch copy", "the demo"],
  },
  {
    id: "we-need-to-talk", fear: "loss", mechanic: "reach", reaperAt: 0.7,
    card: "A text: \"we need to talk.\"\nNothing since.",
    hint: "click to pull it back",
    incoming: "we need to talk.",
    sent: ["are you ok?", "??", "what did I do", "call me", "I'm sorry", "for whatever it is", "please",
      "hello?", "fine.", "sorry. not fine.", "I can change", "just tell me"],
  },
  {
    id: "everything", fear: "overwhelm", mechanic: "juggle", reaperAt: 0.55,
    card: "Monday. 47 notifications.\nRent is due. Mom is calling.",
    hint: "click the falling things to keep them up",
    balls: ["rent", "mom", "inbox 47", "gym", "dentist", "slack", "taxes", "the email", "gift", "1:1 prep",
      "laundry", "sleep", "plants", "car", "standup", "flights", "the form", "news"],
  },
  {
    id: "the-hot-plate", fear: "holding on", mechanic: "plate", reaperAt: null,
    card: "The last thing.\nHold on to it.",
    hint: "press and hold",
    // what the plate carries: words from the nights before, rising off it one at a time while you hold
    carries: ["both expire at 9am", "which it?", "Priya's slides", "the demo", "we need to talk.", "please",
      "rent", "mom", "inbox 47", "sleep", "the email", "just tell me"],
  },
];
