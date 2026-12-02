// Corporate Dino · the fork: at each skipped event, a parallel world splits off, away from the road
// (sometimes above, sometimes below), and shows another you who stayed — two small moments of the
// life that was missed, full of the people in it. The main life still runs past; the bag still grows.
// CD.fork(band) → update(d, time, heroX). Timing is in distance, so scrolling back rewinds it too.
(function () {
  const CD = (window.CD = window.CD || {});
  const P = CD.P, SPR = CD.SPR;
  const FH = 120; // fork height, css px
  const SPAN = 0.43; // the fork stays open for this fraction of the stage after the event (event at CD.EVENT_AT; closed by 0.95)

  // ---------- drawing helpers (css px; art pixel = P) ----------
  const B = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const flick = (t, hz, i = 0) => Math.floor(t * hz + i) % 2;
  // a sitting pose: the legs fold to two rows
  const sit = (rows, legs = 4) => {
    const top = rows.slice(0, rows.length - legs), ch = (top[top.length - 1].match(/[^.]/) || ["p"])[0];
    return [...top, `..${ch.repeat(5)}..`, `..${ch}...${ch}..`];
  };
  // people of the other life (all 9 art px wide, facing right unless flip)
  const KIND = {
    man:      { rows: SPR.dad, legs: 4 },
    woman:    { rows: SPR.mom, legs: 4 },
    kid:      { rows: SPR.kid, legs: 3 },
    old:      { rows: SPR.old, legs: 4 },
    grad:     { rows: SPR.grad, legs: 4 },
    groom:    { rows: SPR.suit, legs: 4 },
  };
  function person(c, kind, x, gy, o = {}) {
    const k = KIND[kind];
    let rows = k.rows[o.walk ? o.walk : 0];
    if (o.sit) rows = sit(rows, k.legs);
    const lift = o.hop ? (Math.sin(o.hop) > 0.6 ? P : 0) : 0;
    CD.drawSprite(c, rows, x, gy - (o.sit ? 2 * P : 0) - lift - (o.y || 0), o.pal, { flip: o.flip });
  }
  const chair = (c, x, gy, flip) => { // a seat under a sitting person at x (back on the side they face away from)
    const bx = flip ? x + 8 * P : x + P;
    B(c, x + P, gy - 3 * P, 7 * P, P, "#7a5a3a"); B(c, x + 2 * P, gy - 2 * P, P, 2 * P, "#7a5a3a"); B(c, x + 6 * P, gy - 2 * P, P, 2 * P, "#7a5a3a");
    B(c, bx, gy - 9 * P, P, 7 * P, "#7a5a3a");
  };
  const table = (c, x0, x1, gy, h = 7, col = "#8a6a48") => { B(c, x0, gy - h * P, x1 - x0, P, col); B(c, x0 + P, gy - (h - 1) * P, P, (h - 1) * P, col); B(c, x1 - 2 * P, gy - (h - 1) * P, P, (h - 1) * P, col); };
  const cup = (c, x, y, t, i = 0) => {
    B(c, x, y - 2 * P, 2 * P, 2 * P, "#f1efe9"); B(c, x + 2 * P, y - 2 * P + 1, 2, 3, "#f1efe9");
    for (let k = 0; k < 2; k++) { const s = (t * 0.8 + k / 2 + i * 0.3) % 1; c.globalAlpha = 0.6 * (1 - s); B(c, x + 1 + Math.sin(s * 6 + i) * 2, y - 3 * P - s * 14, 2, 2, "#cfc8bd"); }
    c.globalAlpha = 1;
  };
  const notes = (c, x, y, t, col = "#6f6a62") => {
    for (let i = 0; i < 3; i++) {
      const s = (t * 0.5 + i / 3) % 1;
      c.globalAlpha = 1 - s;
      const nx = x + i * 7 + Math.sin(s * 5 + i) * 4, ny = y - s * 26;
      B(c, nx, ny, 3, 3, col); B(c, nx + 2, ny - 7, 1, 7, col); B(c, nx + 2, ny - 7, 3, 1, col);
    }
    c.globalAlpha = 1;
  };
  const confetti = (c, x0, x1, t, H) => {
    const COL = ["#d98a9a", "#e0bf5c", "#8fb8c4", "#b48ac0", "#f1efe9"];
    for (let i = 0; i < 22; i++) { const y = (i * 29 + t * (20 + (i % 4) * 6)) % (H - 20); B(c, x0 + ((i * 53 + Math.sin(t + i) * 8) % (x1 - x0)), y, 2, 2, COL[i % 5]); }
  };
  const bubble = (c, x, y, t) => { // "…" while someone tells a story
    B(c, x, y, 7 * P, 4 * P, "#fbf8f1"); B(c, x + P, y + 4 * P, P, P, "#fbf8f1");
    for (let i = 0; i < 3; i++) if (Math.floor(t * 3) % 4 > i) B(c, x + P + i * 2 * P, y + 1.5 * P, P, P, "#6f6a62");
  };

  // ---------- the moments: two per skipped event ----------
  // each: cap, at (where you stand, from the moment's center), you: { sit, flip }, draw(c, cx, gy, t, H)
  const SHIRT = (c) => ({ h: "#3b2f2a", c });
  const MOMENTS = {
    friends: [
      { cap: "a summer with friends", at: -62, draw(c, cx, gy, t) {
        B(c, cx - 170, gy - 5 * P, 340, 5 * P, "#8fb8c4");
        for (let i = 0; i < 12; i++) B(c, cx - 160 + i * 28 + Math.sin(t * 2 + i) * 4, gy - 5 * P, 8, 2, "#d9ecf0");
        B(c, cx - 170, gy - P, 340, P, "#e4d3a8");
        B(c, cx + 30, gy - 15 * P, P, 15 * P, "#8a6a48"); // the umbrella
        for (let i = 0; i < 7; i++) B(c, cx + 30 - 9 * P + i * 3 * P, gy - 17 * P + Math.abs(i - 3) * 2, 3 * P, 2 * P, i % 2 ? "#f1efe9" : "#c0504a");
        B(c, cx - 6, gy - P - 2, 15 * P, 2, "#5f8f5a"); // a towel
        person(c, "woman", cx - 4, gy, { sit: true, pal: { d: "#e0bf5c", h: "#8a5a3a" } });
        person(c, "man", cx + 56, gy, { flip: true, hop: t * 3, pal: SHIRT("#c07a5a") });
        const k = (Math.sin(t * 1.8) + 1) / 2, bx = CD.lerp(cx - 30, cx + 50, k), by = gy - 18 * P - Math.sin(k * Math.PI) * 18; // the ball, back and forth
        B(c, bx, by, 2 * P, 2 * P, "#f1efe9"); B(c, bx, by, P, P, "#c0504a");
        person(c, "man", cx + 88, gy, { flip: true, pal: SHIRT("#7a8fb0") });
      } },
      { cap: "nights by the fire", at: -46, you: { sit: true }, draw(c, cx, gy, t) {
        B(c, cx - 4, gy - P, 8 * P, P, "#6b4a3a"); B(c, cx - 2, gy - 2 * P, 6 * P, P, "#5a4636");
        const F = ["#e3a21a", "#d9823b", "#c0504a"];
        for (let i = 0; i < 5; i++) { const h = 3 + ((i * 3 + Math.floor(t * 8)) % 4); B(c, cx - 2 + i * P + 2, gy - (2 + h) * P, P, h * P, F[(i + Math.floor(t * 6)) % 3]); }
        for (let i = 0; i < 3; i++) { const s = (t * 0.7 + i / 3) % 1; c.globalAlpha = 1 - s; B(c, cx + 6 + Math.sin(s * 7 + i) * 6, gy - 10 * P - s * 30, 2, 2, "#e3a21a"); }
        c.globalAlpha = 1;
        person(c, "woman", cx - 76, gy, { sit: true, pal: { d: "#6f9a6a", h: "#222" } });
        person(c, "man", cx + 34, gy, { sit: true, flip: true, pal: SHIRT("#a8423e") });
        B(c, cx + 30, gy - 8 * P, 4 * P, 3 * P, "#8a5a3a"); B(c, cx + 18, gy - 7 * P, 4 * P, 1, "#8a5a3a"); // a guitar
        notes(c, cx + 40, gy - 20 * P, t);
        person(c, "woman", cx + 64, gy, { sit: true, flip: true, pal: { d: "#7a8fb0", h: "#8a5a3a" } });
      } },
    ],
    wedding: [
      { cap: "a friend's wedding", at: -70, draw(c, cx, gy, t, H) {
        B(c, cx - 26, gy - 22 * P, P, 22 * P, "#c9b07a"); B(c, cx + 26, gy - 22 * P, P, 22 * P, "#c9b07a"); B(c, cx - 26, gy - 23 * P, 52 + P, P, "#c9b07a");
        for (let i = 0; i < 9; i++) B(c, cx - 26 + i * 6, gy - 24 * P + (i % 2) * 2, 4, 4, i % 3 ? "#d98a9a" : "#f1efe9");
        person(c, "woman", cx - 16, gy, { pal: { d: "#fbf8f1", h: "#8a5a3a" } }); // the bride
        person(c, "groom", cx + 2, gy, { flip: true });
        person(c, "woman", cx + 44, gy, { flip: true, hop: t * 2.4, pal: { d: "#b48ac0", h: "#3b2f2a" } });
        person(c, "man", cx + 72, gy, { flip: true, hop: t * 2.4 + 1, pal: SHIRT("#5b7a99") });
        person(c, "kid", cx - 44, gy, { hop: t * 3, pal: { c: "#d98a9a" } });
        confetti(c, cx - 90, cx + 100, t, gy);
      } },
      { cap: "dancing till 2am", at: -30, you: { hop: 4 }, draw(c, cx, gy, t) {
        for (let i = 0; i < 26; i++) { // string lights
          const x = cx - 110 + i * 9, y = gy - 34 * P + Math.sin(i / 25 * Math.PI) * 10;
          B(c, x, y, 3, 3, flick(t, 2, i) ? ["#e0bf5c", "#d98a9a", "#8fb8c4"][i % 3] : "#c9c2b8");
        }
        person(c, "woman", cx - 70, gy, { hop: t * 4, pal: { d: "#cfc6e2", h: "#8a5a3a" } });
        person(c, "man", cx + 6, gy, { flip: true, hop: t * 4 + 1.5, pal: SHIRT("#c07a5a") });
        person(c, "woman", cx + 36, gy, { hop: t * 4 + 3, pal: { d: "#5f8f5a", h: "#222" } });
        person(c, "man", cx + 66, gy, { flip: true, hop: t * 4 + 0.7, pal: SHIRT("#7a8fb0") });
        notes(c, cx - 10, gy - 22 * P, t, "#8a847c");
      } },
    ],
    lisbon: [
      { cap: "a year in Lisbon", at: -48, draw(c, cx, gy, t) {
        for (let y = 0; y < 21; y++) for (let x = 0; x < 60; x++) // a tiled house front, down to the street
          B(c, cx - 90 + x * P, gy - 21 * P + y * P, P, P, (x + y) % 4 === 0 ? "#3f6aa8" : (x * y) % 3 ? "#eef0f2" : "#cfd8e6");
        for (let i = 0; i < 5; i++) { B(c, cx - 80 + i * 36, gy - 18 * P, 6 * P, 7 * P, "#6b4a3a"); B(c, cx - 82 + i * 36, gy - 11 * P, 8 * P, P, "#8a6a48"); }
        const tx = cx + 120 - ((t * 22) % 280); // the yellow tram, rolling through
        B(c, tx, gy - 11 * P, 20 * P, 9 * P, "#e0b030"); B(c, tx - P, gy - 12 * P, 22 * P, P, "#b98a2a");
        for (let i = 0; i < 4; i++) B(c, tx + 2 * P + i * 5 * P, gy - 9 * P, 3 * P, 3 * P, "#f7efd9");
        B(c, tx + 3 * P, gy - 2 * P, 2 * P, 2 * P, "#3b3a38"); B(c, tx + 15 * P, gy - 2 * P, 2 * P, 2 * P, "#3b3a38");
        person(c, "woman", cx - 18, gy, { flip: true, pal: { d: "#c0504a", h: "#222" } });
      } },
      { cap: "coffee in the sun", at: -40, you: { sit: true }, draw(c, cx, gy, t) {
        for (let i = 0; i < 12; i++) B(c, cx - 50 + i * 3 * P, gy - 28 * P, 3 * P, 3 * P, i % 2 ? "#f1efe9" : "#3f7f9a"); // awning
        chair(c, cx - 40, gy); chair(c, cx + 18, gy, true);
        table(c, cx - 12, cx + 22, gy, 8);
        cup(c, cx - 6, gy - 8 * P, t); cup(c, cx + 10, gy - 8 * P, t, 1);
        B(c, cx + 2, gy - 9 * P, 2 * P, P, "#e3b04b"); // a pastel de nata
        person(c, "woman", cx + 18, gy, { sit: true, flip: true, pal: { d: "#c0504a", h: "#222" } });
        person(c, "man", cx + 58, gy, { pal: { c: "#f1efe9", h: "#222" } }); // the waiter
        B(c, cx + 82, gy - 9 * P, 3 * P, P, "#c9c2b8");
      } },
    ],
    recital: [
      { cap: "the school recital", at: -64, you: { sit: true }, draw(c, cx, gy, t) {
        B(c, cx - 10, gy - 5 * P, 110, 5 * P, "#8a5a3a"); B(c, cx - 10, gy - 5 * P, 110, P, "#a07a52");
        B(c, cx - 14, gy - 34 * P, 6 * P, 29 * P, "#a33f3f"); B(c, cx + 88, gy - 34 * P, 6 * P, 29 * P, "#a33f3f"); B(c, cx - 14, gy - 35 * P, 120, 2 * P, "#a33f3f");
        person(c, "kid", cx + 22, gy - 5 * P, { pal: { c: "#e3c35a", b: "#e3c35a" } });
        person(c, "kid", cx + 48, gy - 5 * P, { hop: t * 2, pal: { c: "#8fb8c4", b: "#8fb8c4", h: "#8a5a3a" } });
        notes(c, cx + 30, gy - 24 * P, t);
        chair(c, cx - 64, gy); chair(c, cx - 92, gy);
        person(c, "woman", cx - 92, gy, { sit: true, pal: { d: "#bf6656" } });
        person(c, "man", cx - 120, gy, { sit: true, pal: SHIRT("#6f8a62") });
      } },
      { cap: "ice cream after", at: -46, draw(c, cx, gy, t) {
        B(c, cx + 40, gy - 11 * P, 16 * P, 9 * P, "#f1efe9"); B(c, cx + 40, gy - 8 * P, 16 * P, P, "#d98a9a"); // the cart
        B(c, cx + 44, gy - 2 * P, 2 * P, 2 * P, "#3b3a38"); B(c, cx + 50 + 6 * P, gy - 2 * P, 2 * P, 2 * P, "#3b3a38");
        B(c, cx + 47 + 3 * P, gy - 22 * P, P, 11 * P, "#8a6a48");
        for (let i = 0; i < 6; i++) B(c, cx + 41 + i * 3 * P, gy - 24 * P + Math.abs(i - 2.5) * 2, 3 * P, 2 * P, i % 2 ? "#f1efe9" : "#e0bf5c");
        person(c, "kid", cx - 10, gy, { hop: t * 3.5, pal: { c: "#e3c35a", b: "#e3c35a" } });
        const hy = gy - 10 * P - (Math.sin(t * 3.5) > 0.6 ? P : 0);
        B(c, cx - 10 + 9 * P, hy, P, 2 * P, "#c9a565"); B(c, cx - 10 + 8 * P, hy - 2 * P, 3 * P, 2 * P, "#e6a3b4"); // the cone
        person(c, "man", cx + 92, gy, { flip: true, pal: SHIRT("#f1efe9") });
      } },
    ],
    dinner: [
      { cap: "family dinners", at: -80, you: { sit: true }, draw(c, cx, gy, t) {
        B(c, cx - 30, gy - 32 * P, 60, 18 * P, "#e8dcc4"); B(c, cx - 28, gy - 30 * P, 56, 14 * P, "#9fb7c9"); // a window, evening
        B(c, cx - 2, gy - 34 * P, P, 2 * P, "#5a5650"); B(c, cx - 6, gy - 32 * P, 4 * P, 2 * P, flick(t, 0.5) ? "#f2d27a" : "#e0bf5c"); // the lamp
        chair(c, cx - 80, gy); chair(c, cx - 52, gy); chair(c, cx + 22, gy, true); chair(c, cx + 50, gy, true);
        table(c, cx - 26, cx + 30, gy, 8, "#7a5a3a");
        B(c, cx - 26, gy - 8 * P, 56, P, "#f1efe9"); // the cloth
        [["#c8503f", -18], ["#e39b3b", -2], ["#6f9a4f", 14]].forEach(([col, dx]) => B(c, cx + dx, gy - 10 * P, 3 * P, 2 * P, col));
        for (let i = 0; i < 3; i++) { const s = (t * 0.6 + i / 3) % 1; c.globalAlpha = 0.6 * (1 - s); B(c, cx - 14 + i * 14 + Math.sin(s * 6 + i) * 3, gy - 12 * P - s * 20, 2 * P, 2 * P, "#cfc8bd"); }
        c.globalAlpha = 1;
        person(c, "kid", cx - 52, gy, { sit: true, pal: { c: "#e3c35a", b: "#e3c35a" } });
        person(c, "woman", cx + 22, gy, { sit: true, flip: true, pal: { d: "#bf6656" } });
        person(c, "kid", cx + 50, gy, { sit: true, flip: true, hop: t * 2, pal: { c: "#8fb8c4", b: "#8fb8c4", h: "#8a5a3a" } });
      } },
      { cap: "Sunday coffee with Mom", at: -42, you: { sit: true }, draw(c, cx, gy, t) {
        B(c, cx - 28, gy - 30 * P, 56, 16 * P, "#e8dcc4"); B(c, cx - 26, gy - 28 * P, 52, 12 * P, "#f6dfc2"); // a morning window
        B(c, cx + 50, gy - 6 * P, 4 * P, 6 * P, "#a0574a"); B(c, cx + 48, gy - 12 * P, 8 * P, 6 * P, "#6f9a5a"); // a plant
        chair(c, cx - 42, gy); chair(c, cx + 18, gy, true);
        table(c, cx - 14, cx + 22, gy, 8, "#8a6a48");
        cup(c, cx - 8, gy - 8 * P, t); cup(c, cx + 10, gy - 8 * P, t, 1);
        person(c, "woman", cx + 18, gy, { sit: true, flip: true, pal: { d: "#8a7aa0", h: "#c4c0b8" } }); // Mom, gray now
        bubble(c, cx + 30, gy - 26 * P, t);
      } },
    ],
    cake: [
      { cap: "Dad's 80th", at: -72, draw(c, cx, gy, t) {
        const BAL = ["#c0504a", "#e0bf5c", "#8fb8c4", "#b48ac0"];
        for (let i = 0; i < 4; i++) { const bx = cx - 40 + i * 26, by = gy - 34 * P + Math.sin(t * 1.5 + i) * 3; B(c, bx, by, 3 * P, 4 * P, BAL[i]); B(c, bx + P, by + 4 * P, 1, 12, "#8a847c"); }
        table(c, cx - 14, cx + 26, gy, 8, "#7a5a3a");
        B(c, cx - 4, gy - 12 * P, 8 * P, 4 * P, "#f1efe9"); B(c, cx - 4, gy - 10 * P, 8 * P, P, "#d98a9a"); // the cake
        for (let i = 0; i < 4; i++) { B(c, cx - 1 + i * 2 * P, gy - 14 * P, 1, 2 * P, "#f1efe9"); B(c, cx - 1 + i * 2 * P, gy - 15 * P - flick(t, 6, i), 2, 2, "#e3a21a"); }
        c.font = "9px ui-monospace, Menlo, monospace"; c.fillStyle = "#a33f3f"; c.fillText("80", cx + 2, gy - 22 * P);
        person(c, "old", cx + 30, gy, { flip: true, hop: t * 1.4 }); // Dad
        person(c, "woman", cx + 58, gy, { flip: true, pal: { d: "#5b7a99", h: "#c4c0b8" } });
        person(c, "kid", cx - 40, gy, { hop: t * 3, pal: { c: "#d98a9a", b: "#d98a9a" } });
        person(c, "man", cx + 86, gy, { flip: true, pal: SHIRT("#6f8a62") });
      } },
      { cap: "his old stories", at: -30, you: { sit: true }, draw(c, cx, gy, t) {
        B(c, cx - 36, gy - 3 * P, 72, P, "#7a5a3a"); B(c, cx - 36, gy - 7 * P, 72, P, "#7a5a3a"); // a bench
        B(c, cx - 32, gy - 2 * P, P, 2 * P, "#7a5a3a"); B(c, cx + 30, gy - 2 * P, P, 2 * P, "#7a5a3a");
        CD.PROP.tree(c, cx + 60, gy, { k: 2 });
        person(c, "old", cx + 4, gy, { sit: true, flip: true });
        bubble(c, cx + 16, gy - 24 * P, t);
        for (let i = 0; i < 3; i++) { const bx = cx - 90 + ((t * 10 + i * 30) % 60), up = flick(t, 4, i); B(c, bx, gy - 4 + (up ? -2 : 0), 3, 2, "#6e6a63"); } // pigeons
      } },
    ],
    kite: [
      { cap: "their first bike ride", at: -70, you: { walk: true }, draw(c, cx, gy, t) {
        const kx = cx - 30 + Math.sin(t * 0.9) * 26; // wobbling along
        B(c, kx - 2, gy - 4 * P, 4 * P, 4 * P, "#3b3a38"); B(c, kx + 8 * P, gy - 4 * P, 4 * P, 4 * P, "#3b3a38"); B(c, kx + P, gy - 6 * P, 9 * P, P, "#c0504a");
        person(c, "kid", kx, gy - 5 * P, { pal: { c: "#8fb8c4", b: "#8fb8c4", h: "#8a5a3a" } });
        person(c, "woman", cx + 70, gy, { flip: true, hop: t * 2, pal: { d: "#bf6656" } });
        person(c, "kid", cx + 46, gy, { flip: true, hop: t * 3 + 1, pal: { c: "#e3c35a", b: "#e3c35a" } });
        B(c, cx - 170, gy - P, 340, P, "#a8b479");
      } },
      { cap: "flying the kite together", at: -50, draw(c, cx, gy, t) {
        B(c, cx - 170, gy - P, 340, P, "#a8b479");
        B(c, cx - 6, gy - P - 1, 22 * P, 2, "#c0504a"); B(c, cx + 10, gy - 4 * P, 5 * P, 3 * P, "#a07a52"); // blanket, basket
        person(c, "kid", cx + 34, gy, { hop: t * 2.5, pal: { c: "#e3c35a", b: "#e3c35a" } });
        const kx = Math.round(cx + 120 + Math.sin(t * 0.7) * 16), ky = Math.round(gy - 34 * P + Math.sin(t * 1.1) * 6);
        for (let i = 1; i < 20; i++) { const k = i / 20; B(c, cx + 34 + 8 * P + (kx - cx - 34 - 8 * P) * k, gy - 9 * P + (ky + 4 * P - gy + 9 * P) * k + Math.sin(k * Math.PI) * 6, 1, 1, "#6e6a63"); }
        for (let r = 0; r < 4; r++) { const w = (r < 2 ? r + 1 : 4 - r) * 2 * P; B(c, kx - w / 2, ky + r * P, w / 2, P, "#b8433b"); B(c, kx, ky + r * P, w / 2, P, "#e0bf5c"); }
        person(c, "woman", cx + 4, gy, { sit: true, pal: { d: "#bf6656" } });
      } },
    ],
  };

  // ---------- the strip ----------
  function active(d) {
    for (let i = 0; i < CD.EVENTS.length; i++) {
      const e = CD.EVENTS[i], s = CD.stageAt(e.d), L = s.d1 - s.d0;
      if (d >= e.d && d < e.d + SPAN * L) return { e, s, i, p: (d - e.d) / (SPAN * L), sec: (d - e.d) / s.speed };
    }
    return null;
  }
  const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const seg = (p, a, b) => CD.clamp((p - a) / (b - a), 0, 1);

  function draw(ctx, W, H, a, time) {
    const { e, s, p, sec } = a, t = sec, gy = H - 12, M = MOMENTS[e.scene], VW = Math.max(W, 420);
    const sky = CD.skyAt(CD.ageAt(e.d)).map((v) => Math.min(255, v + 6));
    B(ctx, 0, 0, W, H, `rgb(${sky.join(",")})`);
    // you: walk in, stay for the first moment, walk on to the second
    const pan = ease(seg(p, 0.5, 0.62)), cam = pan * VW, cx0 = W * 0.52, cx1 = cx0 + VW;
    const slot0 = cx0 + M[0].at, slot1 = cx1 + M[1].at;
    const wx = p < 0.12 ? CD.lerp(cam - 40, slot0, ease(seg(p, 0, 0.12))) : CD.lerp(slot0, slot1, pan);
    const moving = p < 0.12 || (p > 0.5 && p < 0.62);
    ctx.globalAlpha = 0.4; // a few quiet trees, further back
    for (let i = -2; i < 10; i++) { const x = i * 150 + 60 - cam * 0.5; if (x > -40 && x < W + 20) CD.PROP.tree(ctx, x, gy, { k: (i + 3) % 3 }); }
    ctx.globalAlpha = 1;
    B(ctx, 0, gy, W, 2, "#8a847c");
    const now = p < 0.56 ? 0 : 1;
    [0, 1].forEach((i) => { const cx = (i ? cx1 : cx0) - cam; if (cx > -220 && cx < W + 220) M[i].draw(ctx, cx, gy, t, H); });
    const me = (now ? M[1].you : M[0].you) || {}, here = !moving;
    const rows = SPR[s.sprite === "gray" ? "gray" : "suit"];
    let r = rows[moving || me.walk ? Math.floor(t * 8) % 2 : 0];
    if (here && me.sit) r = sit(r);
    const x = Math.round(wx - cam), lift = here && me.hop ? (Math.sin(t * 4 + me.hop) > 0.6 ? P : 0) : 0;
    if (here && me.sit) chair(ctx, x, gy);
    const base = gy - (here && me.sit ? 2 * P : 0) - lift;
    CD.drawSprite(ctx, r, x, base, { j: "#6f8fa8", t: "#6f8fa8" });
    const SP = [[-3, 2], [10, 4], [-2, 10], [11, 11], [4, -3], [12, -1]]; // all of the sparkle: nothing on this one's back
    ctx.fillStyle = "#e3a21a";
    SP.forEach(([px, py], i) => { ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 2.2 + i * 1.7)); ctx.fillRect(Math.round(x + px * P), Math.round(base - r.length * P + py * P), P, P); });
    ctx.globalAlpha = 1;
    // caption, crossfading between the two moments
    ctx.font = "11px ui-monospace, Menlo, Consolas, monospace";
    ctx.textBaseline = "top"; ctx.textAlign = "left";
    ctx.globalAlpha = p > 0.5 && p < 0.62 ? Math.abs(p - 0.56) / 0.06 : 1; // out, then in, while you walk on
    ctx.fillStyle = "#8a847c"; ctx.fillText("in another life", 12, 9);
    ctx.fillStyle = "#535353"; ctx.fillText(M[now].cap, 12, 23);
    ctx.globalAlpha = 1;
  }

  CD.fork = function (band) {
    const lane = document.createElement("div");
    lane.className = "lane";
    band.parentNode.insertBefore(lane, band);
    lane.appendChild(band);
    const cv = document.createElement("canvas"), thread = document.createElement("div");
    cv.className = "fork"; thread.className = "thread";
    lane.prepend(cv, thread);
    const ctx = cv.getContext("2d");
    const flip = Math.random() < 0.5; // which side the first fork opens on; then they alternate
    let W = 0, shown = null, keep = 0;
    function resize() {
      const dpr = window.devicePixelRatio || 1;
      W = band.clientWidth;
      cv.width = W * dpr; cv.height = FH * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      // a clear gap from the road, but never off screen
      const gap = Math.round(CD.clamp((innerHeight - band.clientHeight) / 2 - FH - 12, 14, 64));
      lane.style.setProperty("--gap", gap + "px");
    }
    resize();
    addEventListener("resize", resize);
    return function update(d, time, heroX) {
      const a = active(d);
      if (a) {
        const side = (a.i + (flip ? 1 : 0)) % 2 ? "down" : "up";
        if (!shown || shown.i !== a.i) { cv.classList.remove("up", "down"); thread.classList.remove("up", "down"); cv.classList.add(side); thread.classList.add(side); }
        shown = a; keep = time + 0.8;
        if (heroX != null) thread.style.left = heroX + 13 + "px";
      }
      cv.classList.toggle("open", !!a); thread.classList.toggle("open", !!a);
      if (shown && (a || time < keep)) draw(ctx, W, FH, a || shown, time);
    };
  };
})();
