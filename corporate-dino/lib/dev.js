// Corporate Dino · console controls for playtesting. Type CD.dev.help() in the browser console.
// Pages register their own controls with CD.devPage({...}); the ending adds skip() and answer().
(function () {
  const CD = (window.CD = window.CD || {});
  const pickWorld = (w) => (typeof w === "number" ? CD.worlds[w - 1] : CD.worlds.find((x) => x.id === w || x.name === w));
  CD.dev = {
    help() {
      console.log([
        "CD.dev.worlds()        list the worlds",
        "CD.dev.world(2)        switch world (number, id or name)",
        "CD.dev.age(45)         jump to an age",
        "CD.dev.speed(4)        run faster (runner only; 1 = normal)",
        "CD.dev.pause() / play()",
        "CD.dev.end()           jump to the reaper",
        "CD.dev.skip()          speed through the reaper's intro",
        "CD.dev.answer('...')   type and submit an answer to the reaper",
        "CD.dev.lives()         skip to the other lives (after the reaper)",
        "CD.dev.state()         where you are",
      ].join("\n"));
    },
    worlds: () => CD.worlds.map((w, i) => `${i + 1} · ${w.id}${w === CD.current ? "  ← now" : ""}`).join("\n"),
    world(w) { const f = pickWorld(w); if (!f) return "no such world · " + CD.dev.worlds(); CD.current = f; return f.name; },
    lives: () => (CD.lives ? (CD.lives(), "other lives") : "not on this page"),
    skip: () => "the reaper isn't here yet",
    answer: () => "the reaper isn't here yet",
  };
  CD.devPage = (controls) => Object.assign(CD.dev, controls);
})();
