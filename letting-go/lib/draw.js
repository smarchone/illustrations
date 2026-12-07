// Letting Go · drawing. The same narrow format as Corporate Dino: one band, min(960px, 100%) × 160px,
// one art pixel = 3 css px. W follows the band's width (320 art px on desktop, ~130 on a phone); H is ~53.
// The canvas covers the whole page, with the band's top-left as the origin: people stay in 0..W × 0..H,
// anything else may spill out (g.top/g.bottom/g.left/g.right are the page's edges in art px).
(function () {
  const LG = (window.LG = window.LG || {});
  const P = 3;
  const cv = document.getElementById("c"), ctx = cv.getContext("2d"), band = document.getElementById("band");
  let W = 320, H = 53, S = 3, dpr = 1, bx = 0, by = 0, vw = 0, vh = 0;
  function resize() {
    dpr = window.devicePixelRatio || 1;
    vw = innerWidth; vh = innerHeight;
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    S = P * dpr;
    measure();
  }
  function measure() { const r = band.getBoundingClientRect(); bx = r.left; by = r.top; W = r.width / P; H = r.height / P; }
  addEventListener("resize", resize); resize();

  const FONT = "ui-monospace, Menlo, Consolas, monospace";
  const lerp = (a, b, k) => a + (b - a) * k;
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, k) => { if (!a.startsWith("#")) a = "#" + a.match(/\d+/g).slice(0, 3).map((v) => (+v).toString(16).padStart(2, "0")).join(""); const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`; };

  // a person, 7×12 art px, no arms (arms are drawn by pose)
  const PERSON = [
    "..hhh..", ".hhhhh.", ".hssss.", "..sss..", ".ttttt.", ".ttttt.",
    ".ttttt.", "..ttt..", "..lll..", "..l.l..", "..l.l..", ".ll.ll.",
  ];
  const WALK = ["..lll..", ".l...l.", "l.....l"]; // legs, second frame
  const YOU = { h: "#3b3330", s: "#d9b08c", t: "#535353", l: "#3a3a3a" };

  // the reaper, 40×48 art px (same figure as Corporate Dino)
  const RW = 40, RH = 48, CX = 19.5;
  const ROBE = (() => {
    const px = [];
    for (let y = 3; y < RH; y++) px.push([35, y, "#4d4a45"]);
    for (let i = 0; i <= 12; i++) {
      const bx = 35 - i, by = 3 + Math.round((i * i) / 36);
      px.push([bx, by, "#8a867e"], [bx, by + 1, "#6e6a63"]);
    }
    for (let y = 0; y < RH; y++)
      for (let x = 0; x < RW; x++) {
        const hx = (x - CX) / 10.5, hy = (y - 13) / 12.5;
        const fx = (x - CX) / 5.5, fy = (y - 15) / 6.5;
        const half = 8 + (y - 16) * 0.3;
        const hood = hx * hx + hy * hy <= 1 && y <= 20;
        const robe = y >= 16 && Math.abs(x - CX) <= half;
        const face = fx * fx + fy * fy <= 1 && y <= 21;
        const hem = y >= 44 && (x * 7 + y * 3) % 5 === 0;
        if ((hood || robe) && !face && !hem) {
          const edge = x - CX < -(robe ? half : 10.5 * Math.sqrt(Math.max(0, 1 - hy * hy))) + 2;
          px.push([x, y, edge ? "#3d3a35" : "#2c2a27"]);
        }
      }
    return px;
  })();
  const EXPR = {
    open: { pat: ["###", "###"], a: 1 },
    soft: { pat: [".#.", "#.#"], a: 1 },
    narrowed: { pat: ["...", "###"], a: 1 },
    closed: { pat: ["...", "###"], a: 0.3 },
    tilted: { pat: ["###", "###"], a: 1, raise: [0, -1] },
  };
  const SCYTHE = new Set(["#4d4a45", "#8a867e", "#6e6a63"]);

  const g = {
    get W() { return W; }, get H() { return H; }, get floor() { return H - 8; }, ctx, lerp, mix,
    get top() { return -by / P; }, get bottom() { return (vh - by) / P; }, get left() { return -bx / P; }, get right() { return (vw - bx) / P; },
    // a point in art px, band-relative (it may be off the band: things spill)
    toStage(clientX, clientY) { measure(); return { x: (clientX - bx) / P, y: (clientY - by) / P }; },
    begin(bg, sx = 0, sy = 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = bg; ctx.fillRect(0, 0, cv.width, cv.height);
      measure();
      ctx.setTransform(S, 0, 0, S, (bx + sx * P) * dpr, (by + sy * P) * dpr);
      ctx.imageSmoothingEnabled = false;
    },
    // cover the whole screen, letterbox included
    wash(color, a) {
      if (a <= 0) return;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = color; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.restore();
    },
    rect(x, y, w, h, c, a = 1) { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); ctx.globalAlpha = 1; },
    circle(x, y, r, c, a = 1) { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; },
    text(s, x, y, o = {}) {
      ctx.globalAlpha = o.a == null ? 1 : o.a;
      ctx.fillStyle = o.color || "#535353";
      ctx.font = `${o.bold ? "bold " : ""}${o.size || 4}px ${FONT}`;
      ctx.textAlign = o.align || "center"; ctx.textBaseline = "middle";
      ctx.fillText(s, x, y);
      ctx.globalAlpha = 1;
    },
    measure(s, size, bold) { ctx.font = `${bold ? "bold " : ""}${size}px ${FONT}`; return ctx.measureText(s).width; },
    wrap(s, maxW, size) {
      const out = [];
      for (const para of s.split("\n")) {
        let line = "";
        for (const w of para.split(" ")) {
          const t = line ? line + " " + w : w;
          if (g.measure(t, size) > maxW && line) { out.push(line); line = w; } else line = t;
        }
        out.push(line);
      }
      return out;
    },
    // heat: the page's edges darken with pressure, tunnel vision (the warm wash itself is the background color, see play.js)
    heat(p) {
      if (p <= 0.01) return;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      const cx = (bx + W * P / 2) * dpr, cy = (by + H * P / 2) * dpr, R = Math.hypot(cv.width, cv.height) / 2;
      const r = ctx.createRadialGradient(cx, cy, R * 0.25, cx, cy, R);
      r.addColorStop(0, "rgba(90,20,10,0)"); r.addColorStop(1, `rgba(90,20,10,${p * p * 0.55})`);
      ctx.fillStyle = r; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.restore();
    },
    // a person standing on `floor`, left edge at x. o: {pal, arms: down|up|reach, reach, walk, sit, a}
    person(x, floor, o = {}) {
      const pal = Object.assign({}, YOU, o.pal || {}), a = o.a == null ? 1 : o.a;
      const rows = o.sit ? PERSON.slice(0, 9) : PERSON.slice();
      if (o.walk && !o.sit) rows.splice(9, 3, ...WALK);
      const top = floor - rows.length;
      rows.forEach((row, y) => [...row].forEach((c, xx) => { if (c !== ".") g.rect(x + xx, top + y, 1, 1, pal[c], a); }));
      const arms = o.arms || "down";
      if (arms === "down") { g.rect(x, top + 5, 1, 3, pal.t, a); g.rect(x + 6, top + 5, 1, 3, pal.t, a); g.rect(x, top + 8, 1, 1, pal.s, a); g.rect(x + 6, top + 8, 1, 1, pal.s, a); }
      if (arms === "up") { g.rect(x, top + 1, 1, 4, pal.t, a); g.rect(x + 6, top + 1, 1, 4, pal.t, a); g.rect(x, top, 1, 1, pal.s, a); g.rect(x + 6, top, 1, 1, pal.s, a); }
      if (arms === "reach") {
        g.rect(x, top + 5, 1, 3, pal.t, a);
        const len = Math.max(1, Math.round(o.reach || 4));
        g.rect(x + 7, top + 5, len, 1, pal.t, a); g.rect(x + 7 + len, top + 5, 1, 1, pal.s, a);
      }
    },
    // the reaper at (x, y) top-left; k = art px size; nod moves the hood down
    reaper(x, y, k, o = {}) {
      const a = o.a == null ? 1 : o.a, nod = o.nod || 0;
      for (const [px, py, c] of ROBE) {
        const dy = py <= 21 && !SCYTHE.has(c) ? nod : 0;
        ctx.globalAlpha = a; ctx.fillStyle = c;
        ctx.fillRect(x + px * k, y + (py + dy) * k, k + 0.02, k + 0.02);
      }
      const e = EXPR[o.face] || EXPR.open, ea = (o.eyes == null ? 1 : o.eyes) * e.a * a;
      [16, 21].forEach((ex, i) => {
        const ry = (e.raise && e.raise[i]) || 0;
        e.pat.forEach((row, r) => [...row].forEach((c, col) => {
          if (c !== "#") return;
          ctx.globalAlpha = ea; ctx.fillStyle = "#efe6cf";
          ctx.fillRect(x + (ex - 1 + col) * k, y + (14 + r + ry + nod) * k, k, k);
        }));
      });
      ctx.globalAlpha = 1;
    },
  };
  LG.g = g;
})();
