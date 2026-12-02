// Corporate Dino · shared world: life timeline, the daily loop, pixel sprites, scenery, drawing.
// Classic script (no modules) so the pages open straight from file://.
(function () {
  const CD = (window.CD = window.CD || {});
  const P = 3; // one art pixel = 3 css px
  CD.P = P;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  CD.clamp = clamp;
  CD.rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // ---------- life timeline ----------
  // speed: px/s in the runner · dur: seconds at that speed · cost: the skipped event of this step
  const STAGES = [
    { age: 0,  title: "Baby",           sprite: "carried", speed: 90,  dur: 5,  props: ["tree", "house"] },
    { age: 5,  title: "School",         sprite: "kid",  speed: 75,  dur: 12, props: ["tree", "house"] },
    { age: 17, title: "University",     sprite: "grad", speed: 100, dur: 8,  props: ["tree", "apartment"] },
    { age: 22, title: "Intern",         sprite: "suit", speed: 140, dur: 10, cost: "a summer with friends", scene: "friends", boss: "Welcome aboard, intern!", props: ["apartment", "tower"] },
    { age: 23, title: "Analyst",        sprite: "suit", speed: 170, dur: 10, cost: "a friend's wedding", scene: "wedding", boss: "Great work. Congrats!", props: ["apartment", "tower"] },
    { age: 28, title: "Senior Analyst", sprite: "suit", speed: 210, dur: 10, cost: "a year in Lisbon", scene: "lisbon", boss: "Senior! Well deserved.", props: ["tower", "apartment", "car"] },
    { age: 32, title: "Manager",        sprite: "suit", speed: 250, dur: 11, cost: "the school recital", scene: "recital", boss: "Proud of you, Manager.", props: ["tower", "house", "car"] },
    { age: 39, title: "Director",       sprite: "suit", speed: 300, dur: 11, cost: "family dinners", scene: "dinner", boss: "Director! You earned it.", props: ["tower", "house", "car"] },
    { age: 46, title: "VP",             sprite: "gray", speed: 360, dur: 11, cost: "Dad's 80th", scene: "cake", boss: "Big year. Congrats, VP.", props: ["tower", "bighouse", "bigcar", "plane"] },
    { age: 54, title: "SVP",            sprite: "gray", speed: 420, dur: 10, cost: "watching them grow up", scene: "kite", boss: "SVP. What a run.", props: ["tower", "bighouse", "bigcar", "plane"] },
    { age: 62, title: "Retired",        sprite: "old",  speed: 240, dur: 8,  props: ["tree", "bench", "bighouse"] },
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

  // a skipped event sits beside the road; passing it, the bag quietly grows.
  // One thing at a time: a quiet beat after the promotion, then the boss (in at BOSS_IN, talks until BOSS_GO,
  // gone by BOSS_GO + 0.06), another quiet beat, then the event; its fork closes before the next promotion.
  const BOSS_IN = 0.12, BOSS_GO = 0.34;
  CD.EVENT_AT = 0.52;
  const EVENTS = STAGES.filter((s) => s.cost).map((s) => ({ label: s.cost, scene: s.scene, d: s.d0 + CD.EVENT_AT * (s.d1 - s.d0), mw: 0.3 * s.speed }));
  CD.EVENTS = EVENTS;
  CD.regretsAt = (d) => EVENTS.filter((e) => e.d <= d).length;


  // sky drifts from morning to dusk across a life; the day loop darkens it at night
  const SKY = [[0, [251, 243, 228]], [18, [240, 243, 242]], [40, [243, 238, 228]], [58, [238, 220, 196]], [71, [205, 196, 186]]];
  function skyAt(age) {
    for (let i = 0; i < SKY.length - 1; i++) {
      const [a0, c0] = SKY[i], [a1, c1] = SKY[i + 1];
      if (age <= a1) return c0.map((v, j) => Math.round(lerp(v, c1[j], clamp((age - a0) / (a1 - a0), 0, 1))));
    }
    return SKY[SKY.length - 1][1];
  }
  CD.skyAt = skyAt;

  // ---------- sprites (9 wide, facing right) ----------
  const PAL = {
    h: "#3b2f2a", g: "#c4c0b8", s: "#e2b48c", E: "#1d1d1d", y: "#e0bf5c", c: "#6f8fa8",
    j: "#3b4450", t: "#a8423e", p: "#2e333b", k: "#1b1b1b", b: "#b0643c", m: "#24242a",
    d: "#bf6656", r: "#6f8a62", a: "#7a5a3a",
  };
  CD.PAL = PAL;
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
  const cane = (rows, from) => rows.map((r, i) => (i >= from ? r.slice(0, 8) + "a" : r));
  const two = (top, legs) => [0, 1].map((f) => [...top, ...legs[f]]);
  const SPR = {
    kid: two([...HEAD, ...KID_T], KID_LEGS),
    grad: two([...CAP, ...GOWN], LEGS),
    suit: two([...HEAD, ...SUIT], LEGS),
    gray: two([...GRAY, ...SUIT], LEGS),
    old: two([...OLD_HEAD, ...OLD_T], LEGS).map((f) => cane(f, 8)),
    mom: two([...HEAD_LONG, ...DRESS], SKIN_LEGS),
    dad: two([...HEAD, ...SHIRT], LEGS),
    // mom carrying the baby: a yellow bundle in her arms
    carried: two([...HEAD_LONG, "..ddd.hh.", ".dddyssE.", ".sdyyyyys", "..dyyyyy.", DRESS[4], DRESS[5]], SKIN_LEGS),
  };
  CD.SPR = SPR;

  // opt: { lean: head pushed forward 1px, flip: whole sprite faces left }
  CD.drawSprite = function (ctx, rows, x, baseY, pal, opt = {}) {
    const top = baseY - rows.length * P;
    for (let r = 0; r < rows.length; r++) {
      let row = rows[r];
      if (opt.flip) row = [...row].reverse().join("");
      const lx = r < 6 && opt.lean ? opt.lean * P : 0;
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === ".") continue;
        ctx.fillStyle = (pal && pal[ch]) || PAL[ch];
        ctx.fillRect(Math.round(x + lx + c * P), Math.round(top + r * P), P, P);
      }
    }
  };

  // ---------- scenery, drawn in art pixels from the ground up ----------
  let HK = {}; // the hooks of the world being drawn (see drawWorld)
  const WIN = (c) => (HK.windowColor ? HK.windowColor(c) : c); // windows can light up
  CD.timeAt = (d) => { const s = CD.stageAt(d); return STAGES.slice(0, s.i).reduce((a, x) => a + x.dur, 0) + clamp((d - s.d0) / s.speed, 0, s.dur); };
  CD.lerp = lerp;
  let PROPPING = false; // true while background scenery draws, so worlds can recolor it
  function R(ctx, x, gy, px, py, pw, ph, color) {
    ctx.fillStyle = PROPPING && HK.propColor ? HK.propColor(color) : color;
    ctx.fillRect(Math.round(x + px * P), Math.round(gy - (py + ph) * P), Math.round(pw * P), ph * P);
  }
  CD.R = R;
  CD.WIN = WIN;
  // background scenery; p carries per-piece variation (w, h, colors) from the layout
  const PROP = {
    tree(c, x, g, p = {}) { const k = p.k || 1; R(c, x, g, 4, 0, 2, 5 + k, "#7a5a3a"); R(c, x, g, 1, 5 + k, 8, 5 + k, "#7f9c6b"); R(c, x, g, 2, 10 + 2 * k, 6, 2, "#7f9c6b"); },
    bush(c, x, g) { R(c, x, g, 0, 0, 7, 3, "#7f9c6b"); R(c, x, g, 1, 3, 5, 1, "#7f9c6b"); },
    fence(c, x, g, p = {}) { const w = p.w || 14; R(c, x, g, 0, 2, w, 1, "#b8a88a"); for (let i = 0; i < w; i += 3) R(c, x, g, i, 0, 1, 4, "#b8a88a"); },
    house(c, x, g, p = {}) {
      const body = p.body || "#d9b99b", roof = p.roof || "#a0574a", w = p.w || 12;
      R(c, x, g, 0, 0, w, 9, body);
      for (let i = 0; i < Math.ceil(w / 2) + 1; i++) R(c, x, g, i - 1, 9 + i, w + 2 - 2 * i, 1, roof);
      R(c, x, g, Math.floor(w / 2) - 1, 0, 2, 4, "#6b4a3a"); R(c, x, g, 1, 4, 3, 3, WIN("#9fb7c9")); R(c, x, g, w - 4, 4, 3, 3, WIN("#9fb7c9"));
    },
    bighouse(c, x, g) {
      R(c, x, g, 0, 0, 24, 12, "#e4d7c3");
      [[-1, 26], [0, 24], [2, 20], [4, 16]].forEach(([o, w], i) => R(c, x, g, o, 12 + i, w, 1, "#6d6a72"));
      R(c, x, g, 11, 0, 2, 5, "#5a4636");
      [2, 7, 15, 20].forEach((wx) => R(c, x, g, wx, 5, 3, 3, WIN("#9fb7c9")));
    },
    apartment(c, x, g, p = {}) {
      const w = p.w || 10, h = p.h || 20;
      R(c, x, g, 0, 0, w, h, p.body || "#b7b0a6");
      for (let r = 3; r < h - 2; r += 3) for (let k = 2; k < w - 2; k += 4) R(c, x, g, k, r, 2, 2, WIN("#e8e2c8"));
    },
    tower(c, x, g, p = {}) {
      const w = p.w || 14, h = p.h || 37, col = p.body || "#868f98";
      R(c, x, g, 0, 0, w, h, col);
      if (p.spire) R(c, x, g, Math.floor(w / 2) - 1, h, 2, 4, col);
      for (let r = 3; r < h - 1; r += 3) for (let k = 2; k < w - 1; k += 4) R(c, x, g, k, r, 2, 2, WIN("#cfd6dc"));
    },
    office(c, x, g, p = {}) { // glass bands
      const w = p.w || 16, h = p.h || 24;
      R(c, x, g, 0, 0, w, h, p.body || "#9aa3ab");
      for (let r = 3; r < h - 1; r += 4) R(c, x, g, 1, r, w - 2, 2, WIN("#c4ced6"));
    },
    shop(c, x, g, p = {}) {
      const w = p.w || 16;
      R(c, x, g, 0, 0, w, 8, p.body || "#cdb49a");
      for (let i = 0; i < w; i += 2) R(c, x, g, i, 8, 1, 2, i % 4 ? "#f1efe9" : p.awning || "#c0504a");
      R(c, x, g, 2, 2, w - 7, 4, WIN("#cfd6dc")); R(c, x, g, w - 4, 0, 2, 5, "#6b4a3a");
    },
    lamp(c, x, g) { R(c, x, g, 0, 0, 1, 15, "#5a5650"); R(c, x, g, -1, 15, 3, 1, "#5a5650"); },
    car(c, x, g) { R(c, x, g, 0, 2, 12, 3, "#7d8fa3"); R(c, x, g, 3, 5, 6, 2, "#7d8fa3"); R(c, x, g, 2, 0, 2, 2, "#222"); R(c, x, g, 8, 0, 2, 2, "#222"); },
    bigcar(c, x, g) { R(c, x, g, 0, 2, 16, 3, "#2f3a46"); R(c, x, g, 4, 5, 7, 2, "#2f3a46"); R(c, x, g, 2, 0, 3, 2, "#222"); R(c, x, g, 11, 0, 3, 2, "#222"); },
    plane(c, x, g) { R(c, x, g, 0, 34, 12, 2, "#8b929a"); R(c, x, g, 4, 36, 3, 1, "#8b929a"); R(c, x, g, 5, 33, 3, 1, "#8b929a"); R(c, x, g, 0, 36, 2, 2, "#8b929a"); },
    bench(c, x, g) { R(c, x, g, 0, 2, 8, 1, "#7a5a3a"); R(c, x, g, 1, 0, 1, 2, "#7a5a3a"); R(c, x, g, 6, 0, 1, 2, "#7a5a3a"); R(c, x, g, 0, 4, 8, 1, "#7a5a3a"); R(c, x, g, 0, 3, 1, 1, "#7a5a3a"); },
    stones(c, x, g) { R(c, x, g, 0, 0, 4, 5, "#a7a39c"); R(c, x, g, 1, 5, 2, 1, "#a7a39c"); R(c, x, g, 7, 0, 4, 5, "#a7a39c"); R(c, x, g, 8, 5, 2, 1, "#a7a39c"); },
    skyline(c, x, g, p) { R(c, x, g, 0, 0, p.w, p.h, "#9aa0a6"); if (p.spire) R(c, x, g, Math.floor(p.w / 2), p.h, 1, 5, "#9aa0a6"); },
  };


  CD.PROP = PROP;

  // ---------- people beside the road ----------
  // tiny people for the skipped-event scenes
  const mp = (c, x, g, px, color, h = 6, hair) => {
    R(c, x, g, px, 0, 2, h - 2, color); R(c, x, g, px, h - 2, 2, 2, "#e2b48c");
    if (hair) R(c, x, g, px, h - 1, 2, 1, hair);
  };
  const chair = (c, x, g, px) => { R(c, x, g, px, 0, 1, 5, "#6b4a3a"); R(c, x, g, px, 2, 3, 1, "#6b4a3a"); R(c, x, g, px + 2, 0, 1, 2, "#6b4a3a"); };
  const SCENE = {
    friends(c, x, g) { mp(c, x, g, 0, "#7a8fb0", 6, "#3b2f2a"); mp(c, x, g, 3, "#c07a5a", 6, "#8a5a3a"); mp(c, x, g, 6, "#6f9a6a", 6, "#222"); R(c, x, g, 9, 3, 1, 1, "#d9b23a"); },
    wedding(c, x, g) {
      R(c, x, g, 0, 0, 1, 10, "#c9b07a"); R(c, x, g, 9, 0, 1, 10, "#c9b07a"); R(c, x, g, 0, 10, 10, 1, "#c9b07a");
      [1, 4, 7].forEach((f) => R(c, x, g, f, 10, 2, 1, "#d98a9a"));
      mp(c, x, g, 3, "#cfc6e2", 7, "#8a5a3a"); mp(c, x, g, 5, "#2e333b", 7, "#222");
    },
    lisbon(c, x, g) {
      R(c, x, g, 0, 1, 12, 6, "#e0b030"); R(c, x, g, 1, 7, 10, 1, "#c9c2b8"); R(c, x, g, 6, 8, 1, 3, "#555");
      [1, 4, 7].forEach((w) => R(c, x, g, w, 4, 2, 2, "#9fb7c9"));
      R(c, x, g, 2, 0, 2, 1, "#333"); R(c, x, g, 8, 0, 2, 1, "#333");
    },
    recital(c, x, g) {
      R(c, x, g, 0, 0, 12, 2, "#8a5a3a"); R(c, x, g, 0, 2, 1, 9, "#a33f3f"); R(c, x, g, 11, 2, 1, 9, "#a33f3f"); R(c, x, g, 0, 11, 12, 1, "#a33f3f");
      mp(c, x, g, 5, "#e3c35a", 5, "#3b2f2a"); chair(c, x, g, 14); // the empty seat
    },
    dinner(c, x, g) {
      mp(c, x, g, 1, "#c07a5a", 7, "#3b2f2a"); mp(c, x, g, 4, "#7a8fb0", 6, "#8a5a3a");
      R(c, x, g, 0, 3, 13, 1, "#7a5a3a"); R(c, x, g, 1, 0, 1, 3, "#7a5a3a"); R(c, x, g, 11, 0, 1, 3, "#7a5a3a");
      [2, 5, 9].forEach((p) => R(c, x, g, p, 4, 2, 1, "#f1efe9")); chair(c, x, g, 13);
    },
    cake(c, x, g) {
      R(c, x, g, 0, 2, 8, 1, "#7a5a3a"); R(c, x, g, 1, 0, 1, 2, "#7a5a3a"); R(c, x, g, 6, 0, 1, 2, "#7a5a3a");
      R(c, x, g, 2, 3, 4, 2, "#e6c9b0"); R(c, x, g, 2, 5, 1, 1, "#d9b23a"); R(c, x, g, 4, 5, 1, 1, "#d9b23a");
      mp(c, x, g, 9, "#5b7a99", 7, "#c4c0b8");
    },
    kite(c, x, g) {
      mp(c, x, g, 0, "#e3c35a", 5, "#3b2f2a");
      [[2, 5], [3, 6], [4, 7], [5, 8], [6, 9], [7, 10]].forEach(([a, b]) => R(c, x, g, a, b, 1, 1, "#9a948a"));
      R(c, x, g, 8, 11, 2, 2, "#c0504a"); R(c, x, g, 9, 13, 1, 1, "#c0504a");
    },
  };


  CD.SCENE = SCENE;

  // ---------- layout, deterministic so scrolling back shows the same life ----------
  const PAR = 0.5; // background parallax
  // suburbs for childhood and retirement, a town at university, the city through the career.
  // Uneven on purpose: clusters, gaps, mixed heights. Laid out once per camera mapping, deterministic.
  const zoneOf = (s) => (s.age < 17 || s.age >= 62 ? "suburb" : s.age < 22 ? "town" : "city");
  const LAYOUTS = new Map();
  function propsFor(cam) {
    if (LAYOUTS.has(cam)) return LAYOUTS.get(cam);
    const near = [], far = [], rnd = CD.rng(7), pick = (a) => a[Math.floor(rnd() * a.length)], between = (a, b) => a + rnd() * (b - a);
    const BODIES = ["#868f98", "#7d8a96", "#9aa3ab", "#8b8f99", "#a3a8ad", "#7a828c"], HOUSES = ["#d9b99b", "#cbb79f", "#e0c9a6", "#c9a896", "#d6c2a8"], ROOFS = ["#a0574a", "#8a5a4a", "#6d6a72", "#9a6a4a"];
    const put = (type, x, p = {}) => { near.push({ type, x, ...p }); };
    for (const s of STAGES) {
      const zone = zoneOf(s), end = cam(s.d1) * PAR, extras = s.props.filter((t) => ["car", "bigcar", "plane", "bench", "bighouse"].includes(t));
      let x = s.i === 0 ? -1600 : cam(s.d0) * PAR;
      while (x < end) {
        if (zone === "city") { // a block of 2–5 buildings, tight, mixed heights; then a street gap
          const n = 1 + Math.floor(rnd() * 3) + (rnd() < 0.3 ? 1 : 0);
          for (let i = 0; i < n; i++) {
            const r = rnd(), body = pick(BODIES);
            if (r < 0.45) { const w = 12 + Math.floor(rnd() * 7); put("tower", x, { w, h: 28 + Math.floor(rnd() * 14), body, spire: rnd() < 0.25 }); x += w * P; }
            else if (r < 0.7) { const w = 14 + Math.floor(rnd() * 6); put("office", x, { w, h: 18 + Math.floor(rnd() * 10), body }); x += w * P; }
            else if (r < 0.85) { const w = 9 + Math.floor(rnd() * 4); put("apartment", x, { w, h: 14 + Math.floor(rnd() * 10) }); x += w * P; }
            else { const w = 14 + Math.floor(rnd() * 5); put("shop", x, { w, body: pick(HOUSES), awning: pick(["#c0504a", "#3f7f9a", "#5f8f5a"]) }); x += w * P; }
            x += between(2, 12);
          }
          x += between(10, 30);
          if (rnd() < 0.5) put("lamp", x);
          if (extras.length && rnd() < 0.5) put(pick(extras), x + between(8, 30));
          x += between(90, 260);
        } else if (zone === "suburb") { // houses with yards, trees in ones and threes, the odd fence
          const r = rnd();
          if (r < 0.5) { const w = 11 + Math.floor(rnd() * 4); put(s.age >= 62 && rnd() < 0.4 ? "bighouse" : "house", x, { w, body: pick(HOUSES), roof: pick(ROOFS) }); x += (w + 2) * P; if (rnd() < 0.4) { put("fence", x, { w: 9 + Math.floor(rnd() * 8) }); x += 18 * P; } }
          else if (r < 0.85) { const n = rnd() < 0.4 ? 3 : 1; for (let i = 0; i < n; i++) { put("tree", x, { k: Math.floor(rnd() * 3) }); x += between(14, 30); } }
          else { put(rnd() < 0.5 ? "bush" : (s.age >= 62 ? "bench" : "bush"), x); x += 30; }
          if (extras.length && rnd() < 0.15) put(pick(extras), x + 10);
          x += between(20, 110);
        } else { // town: low apartments, shops, trees
          const r = rnd();
          if (r < 0.35) { const w = 9 + Math.floor(rnd() * 4); put("apartment", x, { w, h: 12 + Math.floor(rnd() * 8) }); x += w * P; }
          else if (r < 0.6) { const w = 14 + Math.floor(rnd() * 5); put("shop", x, { w, body: pick(HOUSES), awning: pick(["#c0504a", "#3f7f9a"]) }); x += w * P; }
          else { put("tree", x, { k: Math.floor(rnd() * 3) }); x += 30; }
          x += between(20, 90);
        }
      }
      if (zone === "city") { // a far skyline behind the city
        let fx = cam(s.d0) * 0.25;
        while (fx < cam(s.d1) * 0.25) { const w = 8 + Math.floor(rnd() * 12); far.push({ type: "skyline", x: fx, w, h: 26 + Math.floor(rnd() * 24), spire: rnd() < 0.2 }); fx += w * P + between(6, 60); }
      }
    }
    near.push({ type: "stones", x: cam(CD.distAtAge(59)) * PAR }); // parents, quietly
    const out = { near, far };
    LAYOUTS.set(cam, out);
    return out;
  }
  const IDENT = (d) => d;

  // other runners, always moving: passers overtake you, fallers drop behind
  const RUNNERS = [];
  STAGES.forEach((s) => {
    if (s.i === 0) return;
    const L = s.d1 - s.d0;
    RUNNERS.push({ d0: s.d0 + 0.5 * L, rel: 0.35, phase: 0.3 });
    if (s.i < STAGES.length - 1) RUNNERS.push({ d0: s.d0 + 0.65 * L, rel: -0.4, phase: 0.7 });
  });
  const SIL = Object.fromEntries([..."hgsEycjtpkbmdra"].map((c) => [c, "#4a4642"])); // silhouette palette

  // a flock flies over you as a child; with every regret one bird leaves; one stays to the end.
  // Part of every world (it was its own world, Birds, until 2026-11-30).
  const FLOCK = 9;
  function birds(e) {
    const c = e.ctx, gone = e.regrets * ((FLOCK - 1) / EVENTS.length), left = Math.max(1, Math.round(FLOCK - gone));
    c.fillStyle = HK.text ? HK.text("#4a4642") : "#4a4642";
    for (let i = 0; i < FLOCK; i++) {
      const away = i >= left ? clamp(gone - (FLOCK - 1 - i), 0, 1) : 0;
      if (away >= 1) continue;
      const bx = e.W * 0.35 + ((i * 37) % 120) - 60 + Math.sin(e.T * 0.7 + i) * 18 + away * e.W, by = 30 + ((i * 23) % 40) + Math.cos(e.T * 0.9 + i) * 5 - away * 30;
      const up = Math.floor(e.T * 4 + i) % 2;
      c.globalAlpha = 0.75 * (1 - away);
      c.fillRect(Math.round(bx), Math.round(by), P, P);
      c.fillRect(Math.round(bx - 2 * P), Math.round(by - (up ? P : 0)), 2 * P, 2);
      c.fillRect(Math.round(bx + P), Math.round(by - (up ? P : 0)), 2 * P, 2);
    }
    c.globalAlpha = 1;
  }

  // ---------- one frame of a life ----------
  // o: { heroX, frame (0|1), started, time, world }
  // world hooks (all optional), each gets env = { ctx, W, H, d, cam, gy, heroX, T, s, age, f, sky }:
  //   cam(d) → camera distance · sky(env) paints the sky · windowColor(c) · behind(env) after the ground
  //   road(env) before the hero · heroVisible(env) → false hides the hero · after(env) over the scene, under the HUD
  //   text(c) recolors captions/HUD · propColor(c) recolors background scenery
  //   propType(type, d, env) swaps a scenery piece (d: where it stands in life) · env.regrets: 0..7, smooth
  CD.drawWorld = function (ctx, W, H, d, o) {
    HK = o.world || {};
    const age = CD.ageAt(d), s = CD.stageAt(d), gy = H - 24, T = o.time || 0;
    const f = (d - s.d0) / (s.d1 - s.d0), camOf = HK.cam || IDENT, cam = camOf(d);
    const nR = CD.regretsAt(d), lastR = EVENTS[nR - 1];
    const regrets = nR - 1 + (lastR ? clamp((d - lastR.d) / lastR.mw, 0, 1) : 1); // smooth, 0..7
    const env = { ctx, W, H, d, cam, gy, heroX: o.heroX, T, s, age, f, sky: skyAt(age), frame: o.frame, regrets: Math.max(0, regrets) };
    const TX = (c) => (HK.text ? HK.text(c) : c);
    if (HK.sky) HK.sky(env);
    else { ctx.fillStyle = `rgb(${env.sky.join(",")})`; ctx.fillRect(0, 0, W, H); }

    PROPPING = true;
    const L = propsFor(camOf);
    ctx.globalAlpha = 0.14;
    for (const p of L.far) {
      const x = p.x - cam * 0.25 + W;
      if (x > -80 && x < W + 20) PROP.skyline(ctx, x, gy, p);
    }
    ctx.globalAlpha = 0.55;
    for (const p of L.near) {
      const x = p.x - cam * PAR + W;
      if (x > -120 && x < W + 20) PROP[HK.propType ? HK.propType(p.type, p.x / PAR, env) : p.type](ctx, x, gy, p);
    }
    PROPPING = false;
    ctx.globalAlpha = 1;

    ctx.fillStyle = "#6b6660";
    ctx.fillRect(0, gy, W, 2);
    const span = W + 40;
    for (let i = 0; i < 60; i++) {
      const x = ((((i * 137 - cam) % span) + span) % span) - 20;
      ctx.fillRect(Math.round(x), gy + 6 + (i % 4) * 4, ((i % 3) + 1) * P, 2);
    }
    birds(env);
    if (HK.behind) HK.behind(env);

    // skipped events: little scenes beside the road, caption under the road; it fades gray once passed
    ctx.font = "11px ui-monospace, Menlo, Consolas, monospace";
    ctx.textBaseline = "top";
    ctx.textAlign = "center";
    for (const e of EVENTS) {
      const x = o.heroX + camOf(e.d) - cam;
      if (x < -80 || x > W + 40) continue;
      ctx.globalAlpha = 0.85;
      SCENE[e.scene](ctx, x - 12, gy);
      const k = clamp((d - e.d) / e.mw, 0, 1);
      ctx.globalAlpha = lerp(0.9, 0.6, k);
      ctx.fillStyle = TX(k < 1 ? "#8a847c" : "#b3ab9f");
      ctx.fillText(e.label, x, gy + 10);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = "left";

    if (age < 18) { // carried at first; then they walk beside you and fall behind
      const drift = Math.max(0, age - 5) * 16, step = clamp((age - 5) / 0.6, 0, 1);
      CD.drawSprite(ctx, SPR.dad[o.frame], o.heroX - 30 - 40 * step - drift, gy);
      if (age >= 5) CD.drawSprite(ctx, SPR.mom[o.frame], o.heroX - 40 * step - drift, gy);
    }

    // other runners in the same race, as silhouettes
    const look = s.sprite === "carried" ? "kid" : s.sprite;
    ctx.globalAlpha = 0.42;
    for (const r of RUNNERS) {
      if (d < r.d0) continue;
      const t = d - r.d0, x = r.rel > 0 ? -40 + t * r.rel : W + 20 + t * r.rel;
      if (x < -40 || x > W + 40) continue;
      CD.drawSprite(ctx, SPR[look][Math.floor(t / 16 + r.phase * 2) % 2], x, gy, SIL);
    }
    ctx.globalAlpha = 1;

    // the boss walks in, keeps pace, congratulates, and falls behind
    // (fractions of the stage: walks in BOSS_IN..+0.04, talks until BOSS_GO, gone by BOSS_GO + 0.06)
    let bubble = null;
    if (s.boss && f > BOSS_IN && f < BOSS_GO + 0.06) {
      const enter = clamp((BOSS_IN + 0.04 - f) / 0.04, 0, 1), leave = clamp((f - BOSS_GO) / 0.06, 0, 1);
      const bx = o.heroX + 30 + enter * W - leave * (o.heroX + 80);
      const hair = ["#3b2f2a", "#8a6a4a", "#222", "#6b4a3a", "#b0a89c", "#c4c0b8", "#888"][s.i % 7];
      CD.drawSprite(ctx, SPR.suit[o.frame], bx, gy, { h: hair, j: "#2a2f38", t: "#3f6aa8" });
      if (f > BOSS_IN + 0.04 && f < BOSS_GO) bubble = { x: bx, text: s.boss };
    }

    if (HK.road) HK.road(env);

    // hero, bag, sparkle
    const n = CD.regretsAt(d), rows = SPR[s.sprite][o.frame];
    const last = EVENTS[n - 1], grow = last ? clamp((d - last.d) / last.mw, 0, 1) : 1; // the newest stone settles in
    const lean = s.sprite === "old" ? 0 : n >= 5 ? 1 : 0, hy = gy;
    if (!HK.heroVisible || HK.heroVisible(env)) {
      CD.drawSprite(ctx, rows, o.heroX, hy, null, { lean });
      if (n > 0) {
        // a sack slung over the shoulders, growing up and back
        const SIZES = [[0, 0], [2, 2], [2, 3], [3, 4], [3, 5], [4, 5], [4, 6], [5, 7]];
        const [w0, h0] = SIZES[Math.min(7, n - 1)], [w1, h1] = SIZES[Math.min(7, n)];
        const bw = Math.round(lerp(w0, w1, grow)), bh = Math.round(lerp(h0, h1, grow));
        if (bw > 0) {
          const bx = Math.round(o.heroX + 2 * P - bw * P + lean * P), by = Math.round(hy - rows.length * P + 6 * P - (bh - 2) * P);
          ctx.fillStyle = "#7a6f62";
          ctx.fillRect(bx, by + P, bw * P, (bh - 1) * P);
          ctx.fillRect(bx + P, by, Math.max(1, bw - 2) * P, P);
          ctx.fillStyle = "#5a5047";
          ctx.fillRect(bx, by + bh * P - P, bw * P, P);
          ctx.fillRect(bx + bw * P - P, by + 2 * P, P, P);
        }
      }
      // the sparkle: ~6 at the start, 1 by SVP
      const shown = n - 1 + grow;
      const count = Math.max(1, 6 - Math.round((shown * 5) / 7));
      const SP = [[-3, 2], [10, 4], [-2, 10], [11, 11], [4, -3], [12, -1]];
      ctx.fillStyle = "#e3a21a";
      for (let i = 0; i < count; i++) {
        const tw = Math.abs(Math.sin(T * 2.2 + i * 1.7));
        ctx.globalAlpha = (0.35 + 0.65 * tw) * (1 - Math.max(0, shown) * 0.08);
        const sx = Math.round(o.heroX + SP[i][0] * P), sy = Math.round(hy - rows.length * P + SP[i][1] * P);
        ctx.fillRect(sx, sy, P, P);
        if (tw > 0.6) { ctx.globalAlpha *= 0.6; ctx.fillRect(sx - P, sy + 1, P * 3, 1); ctx.fillRect(sx + 1, sy - P, 1, P * 3); }
      }
      ctx.globalAlpha = 1;
    }

    if (HK.after) HK.after(env);

    // HUD: the title glows briefly on a promotion
    ctx.font = "12px ui-monospace, Menlo, Consolas, monospace";
    ctx.textBaseline = "top";
    ctx.fillStyle = TX("#535353");
    ctx.fillText(`${s.title} · age ${Math.floor(age)}`, 14, 12);
    if (s.boss && f < 0.3) {
      ctx.globalAlpha = 1 - f / 0.3;
      ctx.fillStyle = "#c0504a";
      ctx.fillText(s.title, 14, 12);
      ctx.globalAlpha = 1;
    }

    if (bubble) { // pixel speech bubble above the boss, opening rightward (away from the hero)
      ctx.font = "11px ui-monospace, Menlo, Consolas, monospace";
      const tw = Math.ceil(ctx.measureText(bubble.text).width), bw = tw + 12, bh = 18;
      const head = Math.round(bubble.x + 14); // the boss's head, where the tail points
      const bx = Math.round(Math.max(head - 14, Math.min(W - bw - 4, head - 8))), by = gy - 16 * P - bh - 10;
      ctx.fillStyle = "#535353";
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = "#fbf8f1";
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = "#535353"; // tail: steps down onto the boss's head
      ctx.fillRect(head, by + bh + 1, P, P);
      ctx.fillRect(head, by + bh + 1 + P, P, P);
      ctx.fillText(bubble.text, bx + 6, by + 4);
    }
  };

  CD.heroRows = (d) => SPR[CD.stageAt(d).sprite][0].length;
})();
