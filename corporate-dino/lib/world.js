// Corporate Dino · shared world: life timeline, pixel sprites, scenery, drawing.
// Classic script (no modules) so the pages open straight from file://.
(function () {
  const CD = (window.CD = window.CD || {});
  const P = 3; // one art pixel = 3 css px
  CD.P = P;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  CD.clamp = clamp;
  CD.rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // ---------- life timeline ----------
  // speed: px/s in the runner · dur: seconds at that speed · cost: what this step asked for
  const STAGES = [
    { age: 0,  title: "Baby",           sprite: "baby", speed: 50,  dur: 9,  props: ["tree", "house"], obstacles: [] },
    { age: 5,  title: "School",         sprite: "kid",  speed: 75,  dur: 11, props: ["tree", "house", "school"], obstacles: ["books"] },
    { age: 17, title: "University",     sprite: "grad", speed: 100, dur: 7,  props: ["tree", "school"], obstacles: ["books", "exam"] },
    { age: 22, title: "Intern",         sprite: "suit", speed: 140, dur: 3,  cost: "an unpaid summer", props: ["apartment", "office"], obstacles: ["mail"] },
    { age: 23, title: "Analyst",        sprite: "suit", speed: 170, dur: 6,  cost: "late nights", props: ["apartment", "office"], obstacles: ["mail", "deadline"] },
    { age: 28, title: "Senior Analyst", sprite: "suit", speed: 210, dur: 6,  cost: "moved to a new city", props: ["office", "apartment", "car"], obstacles: ["mail", "deadline"] },
    { age: 32, title: "Manager",        sprite: "suit", speed: 250, dur: 7,  cost: "missed the recital", props: ["office", "house", "car"], obstacles: ["deadline", "mail", "coffee"] },
    { age: 39, title: "Director",       sprite: "suit", speed: 300, dur: 7,  cost: "weekends on email", props: ["tower", "house", "car"], obstacles: ["deadline", "mail", "coffee"] },
    { age: 46, title: "VP",             sprite: "gray", speed: 360, dur: 7,  cost: "Dad's birthday, by video call", props: ["tower", "bighouse", "bigcar", "plane"], obstacles: ["deadline", "mail", "coffee"] },
    { age: 54, title: "SVP",            sprite: "gray", speed: 420, dur: 6,  cost: "a year of airports", props: ["tower", "bighouse", "bigcar", "plane"], obstacles: ["deadline", "mail"] },
    { age: 62, title: "Retired",        sprite: "old",  speed: 240, dur: 8,  props: ["tree", "bench", "bighouse"], obstacles: [] },
  ];
  const END_AGE = 71;
  let acc = 0;
  STAGES.forEach((s, i) => {
    s.i = i;
    s.d0 = acc;
    acc += s.speed * s.dur;
    s.d1 = acc;
    s.ageEnd = i + 1 < STAGES.length ? STAGES[i + 1].age : END_AGE;
  });
  CD.STAGES = STAGES;
  CD.TOTAL = acc;
  CD.stageAt = (d) => STAGES.find((s) => d < s.d1) || STAGES[STAGES.length - 1];
  CD.ageAt = (d) => {
    const s = CD.stageAt(d);
    return s.age + clamp((d - s.d0) / (s.d1 - s.d0), 0, 1) * (s.ageEnd - s.age);
  };
  CD.distAtAge = (a) => {
    for (const s of STAGES)
      if (a < s.ageEnd) return s.d0 + ((a - s.age) / (s.ageEnd - s.age)) * (s.d1 - s.d0);
    return CD.TOTAL;
  };

  // sky drifts from morning to dusk across a life
  const SKY = [[0, [251, 243, 228]], [18, [240, 243, 242]], [40, [243, 238, 228]], [58, [238, 220, 196]], [71, [205, 196, 186]]];
  function skyAt(age) {
    for (let i = 0; i < SKY.length - 1; i++) {
      const [a0, c0] = SKY[i], [a1, c1] = SKY[i + 1];
      if (age <= a1) {
        const k = clamp((age - a0) / (a1 - a0), 0, 1);
        return `rgb(${c0.map((v, j) => Math.round(v + (c1[j] - v) * k)).join(",")})`;
      }
    }
    return "rgb(205,196,186)";
  }

  // ---------- sprites (9 wide, facing right) ----------
  const PAL = {
    h: "#3b2f2a", g: "#c4c0b8", s: "#e2b48c", E: "#1d1d1d", y: "#e0bf5c", c: "#6f8fa8",
    j: "#3b4450", t: "#a8423e", p: "#2e333b", k: "#1b1b1b", b: "#b0643c", m: "#24242a",
    d: "#bf6656", r: "#6f8a62", a: "#7a5a3a",
  };
  const HEAD = ["...hhh...", "..hhhhh..", "..hssss..", "..sssEs..", "..sssss..", "...sss..."];
  const HEAD_LONG = ["...hhh...", "..hhhhh..", ".hhssss..", ".hsssEs..", ".hsssss..", ".h.sss..."];
  const CAP = ["mmmmmmmm.", "..mmmmm..", ...HEAD.slice(2)];
  const GRAY = HEAD.map((r) => r.replace(/h/g, "g"));
  const OLD_HEAD = GRAY.map((r) => "." + r.slice(0, 8)); // head pushed forward: a stoop
  const SUIT = ["..jjtjj..", ".jjjtjjj.", ".jjjtjjj.", ".sjjjjjs.", "..jjjjj..", "..ppppp.."];
  const SHIRT = SUIT.map((r) => r.replace(/[jt]/g, "c"));
  const GOWN = ["..mmmmm..", ".mmmmmmm.", ".mmmmmmm.", ".smmmmms.", "..mmmmm..", "..mmmmm.."];
  const DRESS = ["..ddddd..", ".ddddddd.", ".ddddddd.", ".sddddds.", "..ddddd..", ".ddddddd."];
  const KID_T = ["bbccccc..", "bbccccc..", "bbccccc..", "..ppppp.."];
  const OLD_T = ["..rrrrrr.", ".rrrrrrr.", ".rrrrrrs.", "..rrrrr..", "..ppppp.."];
  const LEGS = [
    ["..pp.pp..", "..pp.pp..", ".pp...pp.", ".kk...kk."],
    ["...ppp...", "...pp....", "...pp....", "...kkk..."],
  ];
  const KID_LEGS = [
    ["..pp.pp..", ".pp...pp.", ".kk...kk."],
    ["...ppp...", "...pp....", "...kkk..."],
  ];
  const SKIN_LEGS = LEGS.map((f) => f.map((r) => r.replace(/p/g, "s")));
  const BABY = [
    ["......hhh.", ".....hssss", "..yyyyssEs", ".yyyyyssss", ".ss.yy.ss.", ".s.....s.."],
    ["......hhh.", ".....hssss", "..yyyyssEs", ".yyyyyssss", "..s.yy..s.", "..s....s.."],
  ];
  const cane = (rows, from) => rows.map((r, i) => (i >= from ? r.slice(0, 8) + "a" : r));
  const two = (top, legs) => [0, 1].map((f) => [...top, ...legs[f]]);
  const SPR = {
    baby: BABY,
    kid: two([...HEAD, ...KID_T], KID_LEGS),
    grad: two([...CAP, ...GOWN], LEGS),
    suit: two([...HEAD, ...SUIT], LEGS),
    gray: two([...GRAY, ...SUIT], LEGS),
    old: two([...OLD_HEAD, ...OLD_T], LEGS).map((f) => cane(f, 8)),
    mom: two([...HEAD_LONG, ...DRESS], SKIN_LEGS),
    dad: two([...HEAD, ...SHIRT], LEGS),
  };
  CD.SPR = SPR;

  CD.drawSprite = function (ctx, rows, x, baseY, pal) {
    const top = baseY - rows.length * P;
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === ".") continue;
        ctx.fillStyle = (pal && pal[ch]) || PAL[ch];
        ctx.fillRect(Math.round(x + c * P), Math.round(top + r * P), P, P);
      }
    }
  };

  // ---------- scenery + obstacles, drawn in art pixels from the ground up ----------
  function R(ctx, x, gy, px, py, pw, ph, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x + px * P), Math.round(gy - (py + ph) * P), pw * P, ph * P);
  }
  const PROP = {
    tree(c, x, g) { R(c, x, g, 4, 0, 2, 6, "#7a5a3a"); R(c, x, g, 1, 6, 8, 6, "#7f9c6b"); R(c, x, g, 2, 12, 6, 2, "#7f9c6b"); },
    house(c, x, g) {
      R(c, x, g, 0, 0, 12, 9, "#d9b99b");
      [[-1, 14], [0, 12], [1, 10], [2, 8], [3, 6], [4, 4]].forEach(([o, w], i) => R(c, x, g, o, 9 + i, w, 1, "#a0574a"));
      R(c, x, g, 5, 0, 2, 4, "#6b4a3a"); R(c, x, g, 1, 4, 3, 3, "#9fb7c9"); R(c, x, g, 8, 4, 3, 3, "#9fb7c9");
    },
    school(c, x, g) {
      R(c, x, g, 0, 0, 18, 12, "#c9a27e"); R(c, x, g, 0, 12, 18, 2, "#8a4b3b");
      R(c, x, g, 16, 14, 1, 8, "#555"); R(c, x, g, 17, 19, 4, 3, "#b04a4a");
      for (let i = 0; i < 4; i++) R(c, x, g, 2 + i * 4, 6, 2, 3, "#9fb7c9");
      R(c, x, g, 8, 0, 2, 4, "#6b4a3a");
    },
    apartment(c, x, g) {
      R(c, x, g, 0, 0, 10, 20, "#b7b0a6");
      for (let r = 0; r < 5; r++) for (let k = 0; k < 2; k++) R(c, x, g, 2 + k * 4, 3 + r * 3, 2, 2, "#e8e2c8");
    },
    office(c, x, g) {
      R(c, x, g, 0, 0, 12, 28, "#9aa3ab");
      for (let r = 0; r < 8; r++) for (let k = 0; k < 3; k++) R(c, x, g, 1 + k * 4, 3 + r * 3, 2, 2, "#d7dde2");
    },
    tower(c, x, g) {
      R(c, x, g, 0, 0, 14, 37, "#868f98"); R(c, x, g, 6, 37, 2, 3, "#868f98");
      for (let r = 0; r < 11; r++) for (let k = 0; k < 3; k++) R(c, x, g, 2 + k * 4, 3 + r * 3, 2, 2, "#cfd6dc");
    },
    car(c, x, g) { R(c, x, g, 0, 2, 12, 3, "#7d8fa3"); R(c, x, g, 3, 5, 6, 2, "#7d8fa3"); R(c, x, g, 2, 0, 2, 2, "#222"); R(c, x, g, 8, 0, 2, 2, "#222"); },
    bigcar(c, x, g) { R(c, x, g, 0, 2, 16, 3, "#2f3a46"); R(c, x, g, 4, 5, 7, 2, "#2f3a46"); R(c, x, g, 2, 0, 3, 2, "#222"); R(c, x, g, 11, 0, 3, 2, "#222"); },
    bighouse(c, x, g) {
      R(c, x, g, 0, 0, 24, 12, "#e4d7c3");
      [[-1, 26], [0, 24], [2, 20], [4, 16]].forEach(([o, w], i) => R(c, x, g, o, 12 + i, w, 1, "#6d6a72"));
      R(c, x, g, 11, 0, 2, 5, "#5a4636");
      [2, 7, 15, 20].forEach((wx) => R(c, x, g, wx, 5, 3, 3, "#9fb7c9"));
    },
    plane(c, x, g) { R(c, x, g, 0, 34, 12, 2, "#8b929a"); R(c, x, g, 4, 36, 3, 1, "#8b929a"); R(c, x, g, 5, 33, 3, 1, "#8b929a"); R(c, x, g, 0, 36, 2, 2, "#8b929a"); },
    bench(c, x, g) { R(c, x, g, 0, 2, 8, 1, "#7a5a3a"); R(c, x, g, 1, 0, 1, 2, "#7a5a3a"); R(c, x, g, 6, 0, 1, 2, "#7a5a3a"); R(c, x, g, 0, 4, 8, 1, "#7a5a3a"); R(c, x, g, 0, 3, 1, 1, "#7a5a3a"); },
    stones(c, x, g) { R(c, x, g, 0, 0, 4, 5, "#a7a39c"); R(c, x, g, 1, 5, 2, 1, "#a7a39c"); R(c, x, g, 7, 0, 4, 5, "#a7a39c"); R(c, x, g, 8, 5, 2, 1, "#a7a39c"); },
  };
  const OBS = {
    books: { w: 6, h: 6, draw(c, x, g) { R(c, x, g, 0, 0, 6, 2, "#8a3b3b"); R(c, x, g, 1, 2, 5, 2, "#3b5a8a"); R(c, x, g, 0, 4, 6, 2, "#b8963e"); } },
    exam: { w: 5, h: 7, draw(c, x, g) { R(c, x, g, 0, 0, 5, 7, "#5a5650"); R(c, x, g, 1, 1, 3, 5, "#efebe2"); R(c, x, g, 1, 4, 2, 1, "#b33a3a"); R(c, x, g, 1, 2, 3, 1, "#999"); } },
    mail: { w: 8, h: 5, draw(c, x, g) { R(c, x, g, 0, 0, 8, 5, "#5a5650"); R(c, x, g, 1, 1, 6, 3, "#e6e0d2"); R(c, x, g, 2, 3, 1, 1, "#5a5650"); R(c, x, g, 3, 2, 2, 1, "#5a5650"); R(c, x, g, 5, 3, 1, 1, "#5a5650"); } },
    deadline: { w: 7, h: 7, draw(c, x, g) { R(c, x, g, 0, 0, 7, 7, "#333"); R(c, x, g, 1, 1, 5, 5, "#e9e5da"); R(c, x, g, 3, 3, 1, 3, "#333"); R(c, x, g, 3, 3, 2, 1, "#b33a3a"); } },
    coffee: { w: 6, h: 6, draw(c, x, g) { R(c, x, g, 0, 0, 5, 6, "#6b4a3a"); R(c, x, g, 5, 2, 1, 3, "#6b4a3a"); R(c, x, g, 1, 7, 1, 1, "#a9a49b"); R(c, x, g, 3, 8, 1, 1, "#a9a49b"); } },
  };
  CD.OBS = OBS;

  // scenery is laid out once, deterministically, so scrolling back shows the same life
  const PAR = 0.5; // background parallax
  const PROPS = [];
  (function layout() {
    const rnd = CD.rng(7);
    for (const s of STAGES) {
      let x = s.i === 0 ? -1600 : s.d0 * PAR;
      while (x < s.d1 * PAR) {
        PROPS.push({ type: s.props[Math.floor(rnd() * s.props.length)], x });
        x += 90 + rnd() * 170;
      }
    }
    PROPS.push({ type: "stones", x: CD.distAtAge(59) * PAR }); // parents, quietly
  })();

  // ---------- one frame of a life ----------
  // o: { heroX, heroY (px above ground), frame (0|1), blink, obstacles: [{type,x}], started }
  CD.drawWorld = function (ctx, W, H, d, o) {
    const age = CD.ageAt(d), s = CD.stageAt(d), gy = H - 24;
    ctx.fillStyle = skyAt(age);
    ctx.fillRect(0, 0, W, H);

    ctx.globalAlpha = 0.55;
    for (const p of PROPS) {
      const x = p.x - d * PAR + W;
      if (x > -120 && x < W + 20) PROP[p.type](ctx, x, gy);
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = "#6b6660";
    ctx.fillRect(0, gy, W, 2);
    const span = W + 40;
    for (let i = 0; i < 60; i++) {
      const x = ((((i * 137 - d) % span) + span) % span) - 20;
      ctx.fillRect(Math.round(x), gy + 6 + (i % 4) * 4, ((i % 3) + 1) * P, 2);
    }

    if (age < 18) { // parents walk beside you, then fall behind
      const drift = Math.max(0, age - 5) * 16;
      CD.drawSprite(ctx, SPR.dad[o.frame], o.heroX - 70 - drift, gy);
      CD.drawSprite(ctx, SPR.mom[o.frame], o.heroX - 40 - drift, gy);
    }

    for (const ob of o.obstacles || []) {
      const x = o.heroX + ob.x - d;
      if (x > -40 && x < W + 40) OBS[ob.type].draw(ctx, x, gy);
    }

    if (!o.blink) CD.drawSprite(ctx, SPR[s.sprite][o.frame], o.heroX, gy - o.heroY);

    ctx.font = "12px ui-monospace, Menlo, Consolas, monospace";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#535353";
    ctx.fillText(`${s.title} · age ${Math.floor(age)}`, 14, 12);

    const f = (d - s.d0) / (s.d1 - s.d0);
    if (s.i > 0 && f < 0.35 && o.started !== false) {
      ctx.globalAlpha = 1 - f / 0.35;
      ctx.fillText("→ " + s.title, o.heroX + 36, gy - 92);
      if (s.cost) {
        ctx.fillStyle = "#8a847c";
        ctx.fillText(s.cost, o.heroX + 36, gy - 76);
      }
      ctx.globalAlpha = 1;
    }
  };

  CD.heroRows = (d) => SPR[CD.stageAt(d).sprite][0].length;
})();
