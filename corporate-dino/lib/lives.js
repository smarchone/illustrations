// Corporate Dino · other lives: opens by itself once the reaper has gone.
// The same person, six lanes, six lives they could have walked instead of the one narrow line.
// Each lane is { caption, draw(ctx, W, H, t, heroX) }; add one to LANES and it shows up.
(function () {
  const CD = (window.CD = window.CD || {});
  const P = 3;
  const q = (v) => Math.round(v / P) * P;
  const box = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const draw = (ctx, rows, x, base, pal) => CD.drawSprite(ctx, rows, x, base, pal);

  // ---------- the same face, other clothes (9 wide, facing right) ----------
  const FACE = ["..hssss..", "..sssEs..", "..sssss..", "...sss..."];
  const HEAD = ["...hhh...", "..hhhhh..", ...FACE];
  const LEGS = [
    ["..pp.pp..", "..pp.pp..", ".pp...pp.", ".kk...kk."],
    ["...ppp...", "...pp....", "...pp....", "...kkk..."],
  ];
  const two = (top, legs = LEGS) => [0, 1].map((f) => [...top, ...legs[f]]);
  const staff = (rows, from) => rows.map((r, i) => (i >= from ? r.slice(0, 8) + "a" : r));
  const SPR = {
    climber: two(["...RRR...", "..RRRRR..", ...FACE,
      "BBOOOOO..", "BBOOOOOO.", "BBOOOOOs.", "BBOOOOO..", "..ppppp.."]).map((f) => staff(f, 7)),
    traveler: two([...HEAD,
      "BBTTTTT..", "BBTTTTTT.", "BBTTTTTs.", "BBTTTTT..", "..ppppp.."]),
    photographer: two([...HEAD,
      "..cccKc..", ".ccKcccc.", ".ccKKKKs.", "..ccKKK..", "..ppppp.."]),
    astronaut: two([".WWWWWW..", "WWWWWWWW.", "WWWVVVVW.", "WWWVVVVW.", "WWWWWWWW.", ".WWWWWW..",
      "GWWWWWWW.", "GWWWRWWW.", "GWWWWWWG.", "GWWWWWW..", "..WWWWW.."],
      LEGS.map((f) => f.map((r) => r.replace(/p/g, "W").replace(/k/g, "G")))),
    cook: two(["..WWWWW..", "..WWWWW..", "...WWW...", ...FACE,
      "..WWWWW..", ".WWWkWWW.", ".WWWWWWW.", ".sWWkWWs.", "..AAAAA..", "..AAAAA.."]),
    parent: two([...HEAD, "..ccccc..", ".ccccccc.", ".cccccccs", ".sccccc..", "..ccccc..", "..ppppp.."]),
  };
  const PAL = { R: "#b8433b", O: "#d9823b", B: "#6b5137", T: "#3f8a86", K: "#222226", W: "#f1efe9", V: "#2b3a55",
    G: "#8d8f96", A: "#c9b79a" };

  // ---------- scenery helpers ----------
  // things that repeat along the road: fn(x, k, r) for every slot of width `gap` on screen
  function each(W, cam, gap, fn, seed = 1, pad = 120) {
    for (let k = Math.floor((cam - pad) / gap); k * gap - cam < W + pad; k++) fn(k * gap - cam, k, CD.rng(k * 7919 + seed)());
  }
  function peak(ctx, cx, base, h, w, color, snow) {
    for (let i = -w; i <= w; i += P) {
      const hh = q(h * (1 - Math.abs(i) / w));
      if (hh <= 0) continue;
      box(ctx, cx + i, base - hh, P, hh, color);
      if (snow && hh > h * 0.7) box(ctx, cx + i, base - hh, P, q(hh - h * 0.7) + P, snow);
    }
  }
  function disc(ctx, cx, cy, r, color) {
    for (let y = -r; y <= r; y += P)
      for (let x = -r; x <= r; x += P) if (x * x + y * y <= r * r) box(ctx, cx + x, cy + y, P, P, color);
  }
  const label = (ctx, text, x, y, c = "#8a847c") => { ctx.fillStyle = c; ctx.font = "10px ui-monospace, Menlo, monospace"; ctx.fillText(text, Math.round(x), Math.round(y)); };
  const walk = (t, hz = 6) => Math.floor(t * hz) % 2;

  // ---------- the lanes ----------
  const LANES = [
    { caption: "climbed the long way up", draw(ctx, W, H, t, hx) {
      const gy = H - 4, cam = t * 38;
      box(ctx, 0, 0, W, H, "#dde6ea");
      each(W, cam * 0.15, 150, (x, k, r) => peak(ctx, x, gy - 16, 34 + r * 26, 60 + r * 30, "#b9c5cb", "#f5f7f7"), 3);
      each(W, cam * 0.4, 210, (x, k, r) => peak(ctx, x, gy - 8, 20 + r * 20, 70 + r * 30, "#97a59d", r > 0.5 ? "#eef0ee" : null), 5);
      const terr = (wx) => q(14 + 8 * Math.sin(wx * 0.006) + 5 * Math.sin(wx * 0.017 + 1));
      for (let x = 0; x < W; x += P) {
        const top = gy - terr(cam + x);
        box(ctx, x, top, P, H - top, "#7f7b73");
        box(ctx, x, top, P, P * 2, "#f2f1ec");
      }
      each(W, cam, 170, (x, k, r) => { // pines on the ridge
        if (r < 0.35) return;
        const base = gy - terr(cam + x) + P;
        box(ctx, x + 5, base - 6, P, 6, "#5a4a3a");
        for (let i = 0; i < 4; i++) box(ctx, x + 6 - (4 - i) * P / 1.5, base - 9 - i * 5, (4 - i) * P * 1.4, 5, "#4f6b55");
      }, 9);
      each(W, cam, 900, (x) => { // a flag, somewhere up there
        const base = gy - terr(cam + x);
        box(ctx, x, base - 24, P, 24, "#4d4a45");
        box(ctx, x + P, base - 24, 12, 8, "#b8433b");
      }, 11);
      draw(ctx, SPR.climber[walk(t, 4)], hx, gy - terr(cam + hx + 13) + P, PAL);
    } },

    { caption: "saw Lisbon after all", draw(ctx, W, H, t, hx) {
      const gy = H - 8, cam = t * 46;
      box(ctx, 0, 0, W, H, "#f4ead9");
      const px = ((t * 55) % (W + 260)) - 120; // a plane, always going somewhere
      for (let i = 1; i < 14; i++) box(ctx, px - i * 9, 16, 5, 2, "#e2d6c2");
      box(ctx, px, 14, 18, 4, "#8a847c"); box(ctx, px + 6, 10, 4, 12, "#8a847c"); box(ctx, px - 2, 11, 3, 4, "#8a847c");
      const SIGHTS = [
        ["Lisbon", (x) => { // a yellow tram on its rail
          box(ctx, x - 10, gy - 2, 70, 2, "#8a847c");
          box(ctx, x, gy - 26, 48, 21, "#e0b23c"); box(ctx, x - 2, gy - 28, 52, 3, "#b98a2a");
          for (let i = 0; i < 4; i++) box(ctx, x + 4 + i * 11, gy - 22, 7, 7, "#f7efd9");
          box(ctx, x + 22, gy - 40, 2, 12, "#6e6a63");
          box(ctx, x + 6, gy - 6, 6, 6, "#3b3a38"); box(ctx, x + 36, gy - 6, 6, 6, "#3b3a38");
        }],
        ["Paris", (x) => { // the iron lattice
          for (let i = 0; i < 20; i++) {
            const w = q(30 * Math.pow(1 - i / 20, 1.8)) + P, y = gy - (i + 1) * P;
            box(ctx, x - w / 2, y, P, P, "#6b5a4a"); box(ctx, x + w / 2 - P, y, P, P, "#6b5a4a");
            if (i === 4 || i === 10) box(ctx, x - w / 2, y, w, P, "#6b5a4a");
          }
          box(ctx, x - 1, gy - 66, 2, 6, "#6b5a4a");
        }],
        ["Kyoto", (x) => { // a pagoda, three roofs
          for (let i = 0; i < 3; i++) {
            const y = gy - 14 - i * 15, w = 40 - i * 8;
            box(ctx, x - (w - 12) / 2, y, w - 12, 12, "#efe3cc");
            box(ctx, x - w / 2, y - 3, w, 4, "#a8423e"); box(ctx, x - w / 2 - 2, y - 1, 3, 2, "#a8423e"); box(ctx, x + w / 2 - 1, y - 1, 3, 2, "#a8423e");
          }
          box(ctx, x - 1, gy - 60, 2, 10, "#6b5a4a");
        }],
        ["Cairo", (x) => { peak(ctx, x, gy, 42, 42, "#d8b878"); peak(ctx, x + 46, gy, 27, 27, "#c9a565"); }],
        ["Agra", (x) => { // a white dome and its minarets
          box(ctx, x - 22, gy - 18, 44, 18, "#efece6"); box(ctx, x - 6, gy - 12, 12, 12, "#d8d2c4");
          disc(ctx, x, gy - 26, 12, "#efece6"); box(ctx, x - 1, gy - 44, 2, 6, "#b9b2a4");
          for (const m of [-34, 32]) { box(ctx, x + m, gy - 44, 3, 44, "#e6e1d8"); box(ctx, x + m - 1, gy - 47, 5, 3, "#d8d2c4"); }
        }],
        ["Bali", (x) => { // sea and a palm
          box(ctx, x - 50, gy - 6, 110, 6, "#8fb8c4");
          for (let i = 0; i < 12; i++) box(ctx, x + Math.round(Math.sin(i / 4) * 6), gy - 3 - i * P, P, P, "#8a6a48");
          const tx = x + Math.round(Math.sin(3) * 6), ty = gy - 39;
          for (const [dx, dy] of [[-12, 3], [-7, 0], [0, -2], [7, 0], [12, 3], [-3, 2], [4, 2]]) box(ctx, tx + dx - 2, ty + dy, 7, 3, "#5e8a5a");
        }],
      ];
      box(ctx, 0, gy, W, H - gy, "#e4dccb"); box(ctx, 0, gy, W, 1, "#cfc5b1");
      each(W, cam, 300, (x, k) => {
        const [name, fn] = SIGHTS[((k % SIGHTS.length) + SIGHTS.length) % SIGHTS.length];
        fn(x + 120);
        label(ctx, name.toLowerCase(), x + 104, H - 1);
      });
      draw(ctx, SPR.traveler[walk(t)], hx, gy, PAL);
    } },

    { caption: "stopped for the light", draw(ctx, W, H, t, hx) {
      // walk, stop, raise the camera, click, walk on
      const C = 3.6, WALK = 2.6, v = 40, n = Math.floor(t / C), ph = t % C;
      const cam = n * WALK * v + Math.min(ph, WALK) * v, gy = H - 6;
      box(ctx, 0, 0, W, H, "#f6dfc2");
      disc(ctx, Math.round(W * 0.72), H - 34, 18, "#f2b866");
      each(W, cam * 0.25, 160, (x, k, r) => peak(ctx, x, gy, 18 + r * 14, 120, "#cdb98c"), 7);
      box(ctx, 0, gy - 4, W, H, "#a8b479");
      each(W, cam, 23, (x, k, r) => { if (r > 0.45) box(ctx, x, gy - 4 - P, P, P, ["#d4685a", "#f2d27a", "#efe6cf", "#b48ac0"][Math.floor(r * 40) % 4]); }, 13);
      for (let i = 0; i < 3; i++) { // birds
        const bx = ((t * (18 + i * 5) + i * 140) % (W + 60)) - 30, by = 14 + i * 9 + Math.sin(t * 2 + i) * 3, up = Math.floor(t * 3 + i) % 2;
        box(ctx, bx, by + up, 3, 2, "#6e6a63"); box(ctx, bx + 3, by + 2, 2, 2, "#6e6a63"); box(ctx, bx + 5, by + up, 3, 2, "#6e6a63");
      }
      const shooting = ph > WALK + 0.15, base = gy - 4;
      draw(ctx, SPR.photographer[ph < WALK ? walk(t) : 0], hx, base, PAL);
      if (shooting) box(ctx, hx + 6 * P, base - 16 * P + 3 * P, 4 * P, 2 * P, "#222226"); // camera up to the eye
      const shots = t > WALK + 0.45 ? Math.floor((t - WALK - 0.45) / C) + 1 : 0;
      const since = (t - WALK - 0.45) % C;
      if (shots && since < 0.18) { ctx.globalAlpha = 0.7 * (1 - since / 0.18); box(ctx, 0, 0, W, H, "#fffdf6"); ctx.globalAlpha = 1; }
      if (shots && since < 0.02 && !this.clicked) { this.clicked = true; if (CD.audio) CD.audio.blip(); }
      if (since > 0.02) this.clicked = false;
      const TINTS = ["#f2b866", "#a8b479", "#d4685a", "#8fb8c4", "#b48ac0", "#cdb98c"];
      for (let i = 0; i < Math.min(shots, 6); i++) { // the photos, pinned along the top
        const s = shots - 1 - i, x = W - 34 - i * 28, drop = i === 0 ? Math.min(1, since / 0.5) : 1;
        box(ctx, x, 6 + (1 - drop) * -20, 22, 22, "#fffdf6");
        box(ctx, x + 3, 9 + (1 - drop) * -20, 16, 12, TINTS[s % TINTS.length]);
      }
    } },

    { caption: "walked on the moon", draw(ctx, W, H, t, hx) {
      const gy = H - 10, cam = t * 26;
      box(ctx, 0, 0, W, H, "#0d0f1c");
      each(W, cam * 0.04, 19, (x, k, r) => {
        const y = 4 + Math.floor(r * 997) % Math.max(10, H - 30);
        ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.5 + r) + k));
        box(ctx, x, y, r > 0.85 ? 2 : 1, r > 0.85 ? 2 : 1, "#e8e4da");
        ctx.globalAlpha = 1;
      }, 17, 20);
      const ex = Math.round(W * 0.8), ey = 30; // home, small and blue
      disc(ctx, ex, ey, 15, "#4f7fb5");
      box(ctx, ex - 9, ey - 6, 9, 6, "#6f9a62"); box(ctx, ex + 3, ey + 3, 6, 6, "#6f9a62"); box(ctx, ex - 3, ey - 12, 12, 3, "#eef0f2");
      box(ctx, 0, gy, W, H - gy, "#9c9a96"); box(ctx, 0, gy, W, P, "#bdbab4");
      each(W, cam, 110, (x, k, r) => { box(ctx, x, gy + 4, 18 + r * 12, 3, "#85837f"); box(ctx, x + 3, gy + 3, 12 + r * 12, 1, "#77756f"); }, 19);
      const hop = Math.abs(Math.sin(t * 1.7)) * 16;
      each(W, cam, 24, (x) => { if (x < hx - 6) box(ctx, x, gy + 1, 4, 2, "#7b7974"); }, 23, 0); // footprints, only behind
      draw(ctx, SPR.astronaut[hop > 5 ? 1 : 0], hx, gy - Math.round(hop), PAL);
    } },

    { caption: "fed everyone they loved", draw(ctx, W, H, t, hx) {
      const gy = H - 6, cam = t * 34;
      box(ctx, 0, 0, W, H, "#f3e6d4");
      const AWN = [["#b8433b", "#f4ead9"], ["#5e8a5a", "#f4ead9"], ["#3f6aa8", "#f4ead9"], ["#d9823b", "#f4ead9"]];
      const FOOD = ["#c8503f", "#e39b3b", "#6f9a4f", "#6b4a6e", "#e0bf5c"];
      each(W, cam, 130, (x, k, r) => { // market stalls
        const [a, b] = AWN[((k % 4) + 4) % 4];
        box(ctx, x + 2, gy - 50, 3, 50, "#8a6a48"); box(ctx, x + 63, gy - 50, 3, 50, "#8a6a48");
        for (let i = 0; i < 8; i++) box(ctx, x + i * 9, gy - 54, 9, 10, i % 2 ? b : a);
        box(ctx, x, gy - 18, 68, 18, "#a07a52"); box(ctx, x, gy - 18, 68, 2, "#8a6a48");
        for (let i = 0; i < 10; i++) box(ctx, x + 4 + i * 6, gy - 24 + (i % 2) * 2, 5, 5, FOOD[(k + i + Math.floor(r * 5)) % FOOD.length]);
      }, 29);
      box(ctx, 0, gy, W, H - gy, "#d9c7ad");
      draw(ctx, SPR.cook[walk(t, 5)], hx, gy, PAL);
      const panX = hx + 8 * P, panY = gy - 9 * P;
      box(ctx, panX, panY, 3 * P, 2, "#3b3a38"); box(ctx, panX + 3 * P, panY - 1, 6 * P, P, "#2b2b2b");
      const fp = (t % 2.2) / 0.8, fy = fp < 1 ? Math.sin(fp * Math.PI) * 22 : 0; // a flip, now and then
      box(ctx, panX + 4 * P, panY - P - Math.round(fy), 4 * P, P, "#e3b04b");
      for (let i = 0; i < 3; i++) { // steam
        const s = (t * 0.7 + i / 3) % 1;
        ctx.globalAlpha = 0.6 * (1 - s);
        box(ctx, panX + 4 * P + Math.sin(s * 6 + i) * 4, panY - 8 - s * 26, P * 2, P * 2, "#cfc8bd");
        ctx.globalAlpha = 1;
      }
    } },

    { caption: "flew the kite with them", draw(ctx, W, H, t, hx) {
      const gy = H - 6, cam = t * 42;
      box(ctx, 0, 0, W, H, "#e3ecf0");
      each(W, cam * 0.15, 180, (x, k, r) => { box(ctx, x, 14 + r * 14, 30, 6, "#f7f9f9"); box(ctx, x + 6, 10 + r * 14, 16, 4, "#f7f9f9"); }, 31);
      each(W, cam * 0.3, 200, (x, k, r) => peak(ctx, x, gy, 16 + r * 10, 140, "#b5c99a"), 37);
      box(ctx, 0, gy - 3, W, H, "#8fae6e");
      each(W, cam, 240, (x, k, r) => { if (r < 0.4) return; box(ctx, x + 8, gy - 18, 4, 16, "#6b5137"); disc(ctx, x + 10, gy - 26, 10, "#6f9a5a"); }, 41);
      const base = gy - 3, kidX = hx + 38;
      draw(ctx, SPR.parent[walk(t)], hx, base, PAL);
      draw(ctx, CD.SPR.kid[walk(t + 0.1, 7)], kidX, base - Math.round(Math.abs(Math.sin(t * 7)) * 3));
      const kx = Math.round(hx + 130 + Math.sin(t * 0.7) * 22), ky = Math.round(14 + Math.sin(t * 1.1) * 7);
      const handX = hx + 8 * P, handY = base - 9 * P;
      for (let i = 1; i < 24; i++) { // the string, sagging a little
        const k = i / 24;
        box(ctx, handX + (kx - handX) * k, handY + (ky + 12 - handY) * k + Math.sin(k * Math.PI) * 8, 1, 1, "#6e6a63");
      }
      for (let i = 0; i < 5; i++) box(ctx, kx - i * P, ky + 12 + i * 4 + Math.sin(t * 4 + i) * 2, 2, 3, i % 2 ? "#e0bf5c" : "#b8433b");
      for (let r = 0; r < 4; r++) { // a diamond kite
        const w = (r < 2 ? r + 1 : 4 - r) * 2 * P;
        box(ctx, kx - w / 2, ky + r * P, w / 2, P, "#b8433b"); box(ctx, kx, ky + r * P, w / 2, P, "#e0bf5c");
      }
    } },
  ];
  CD.LIVES = LANES;

  // ---------- the scene ----------
  CD.lives = function () {
    if (document.getElementById("lives")) return;
    const root = document.createElement("div");
    root.id = "lives";
    root.innerHTML = `<div class="head"></div><div class="lanes"></div><div class="foot"><div class="more"></div><a class="again" href="#">live again</a></div>`;
    document.body.appendChild(root);
    const head = root.querySelector(".head"), wrap = root.querySelector(".lanes"), more = root.querySelector(".more"), again = root.querySelector(".again");
    const lanes = LANES.map((L) => {
      const el = document.createElement("section");
      el.className = "life";
      el.innerHTML = `<canvas></canvas><span>${L.caption}</span>`;
      wrap.appendChild(el);
      return { L, el, cv: el.querySelector("canvas") };
    });
    function resize() {
      const dpr = window.devicePixelRatio || 1;
      // fit every lane between the heading and "live again", which always stay on screen;
      // on very short screens the lanes scroll between them
      const room = root.clientHeight - head.offsetHeight - root.querySelector(".foot").offsetHeight - 8;
      const h = Math.max(72, Math.min(124, Math.floor(room / LANES.length - 8)));
      for (const b of lanes) {
        b.cv.style.height = h + "px";
        b.W = b.cv.clientWidth; b.H = h;
        b.cv.width = b.W * dpr; b.cv.height = h * dpr;
        b.ctx = b.cv.getContext("2d");
        b.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        b.ctx.imageSmoothingEnabled = false;
      }
    }
    resize();
    addEventListener("resize", resize);
    const t0 = performance.now();
    (function frame(now) {
      const t = Math.max(0, (now - t0) / 1000); // a frame's timestamp can come before t0
      for (const b of lanes) {
        b.ctx.clearRect(0, 0, b.W, b.H);
        b.L.draw.call(b.L, b.ctx, b.W, b.H, t, Math.round(Math.min(110, b.W * 0.22)));
      }
      requestAnimationFrame(frame);
    })(t0);

    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    async function type(el, text, ms) {
      for (const ch of text) { el.textContent += ch; if (/\S/.test(ch) && CD.audio) CD.audio.blip(); await wait(ms); }
    }
    again.addEventListener("click", (e) => { e.preventDefault(); location.reload(); });
    (async function run() {
      requestAnimationFrame(() => root.classList.add("in")); // over the dark
      await wait(1400);
      root.classList.add("dawn"); // the dark lifts into morning
      document.getElementById("end")?.remove();
      if (CD.audio) { CD.audio.setSpeed(90); CD.audio.music(true); }
      await wait(1800);
      await type(head, "Same you. Other lives.", 55);
      await wait(900);
      for (const b of lanes) { b.el.classList.add("show"); b.el.scrollIntoView({ behavior: "smooth", block: "nearest" }); await wait(1100); }
      await wait(2200);
      await type(more, "Life could be more.", 75);
      await wait(1600);
      again.classList.add("show");
    })();
  };
})();
