// Corporate Dino · the end: freeze → drain → dissolve → dark → eyes → hood → question → words → face.
(function () {
  const CD = (window.CD = window.CD || {});
  const QUESTION = "Tell me all about your life…\nWhat have you seen, and what have you done?";

  // ---------- the judge: words in, a face out ----------
  // Swap this one function for an LLM later (window.claude in a Claude artifact).
  // Contract: async (text) => { expression: open|soft|narrowed|closed|turned, line, pauseMs }
  const SETS = {
    people: "mom mother mum dad father parents parent wife husband partner kid kids son sons daughter daughters children child baby friend friends family love loved brother sister grandma grandpa grandmother grandfather dog cat home us we".split(" "),
    seen: "sunset sunrise sea ocean mountain mountains travel travelled traveled saw seen beach stars sky rain snow music song laughed laugh laughter walk walked garden book books art".split(" "),
    work: "vp svp director manager ceo cto promotion promoted title titles bonus salary money career office work worked job company deadline deadlines meeting meetings rich house car stock shares team boss raise".split(" "),
    regret: "missed miss regret regrets wish never didn't didnt lost sorry late forgot alone".split(" "),
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function keywordJudge(text) {
    const words = text.toLowerCase().split(/[^a-z']+/).filter(Boolean);
    const has = (k) => words.some((w) => SETS[k].includes(w));
    const people = has("people"), seen = has("seen"), work = has("work"), regret = has("regret");
    const pauseMs = 1400 + Math.min(2200, words.length * 25);
    let expression, lines;
    if (words.length < 6) { expression = "turned"; lines = ["So few words, for so many years.", "Silence is an answer too."]; }
    else if (people && regret) { expression = "closed"; lines = ["You remember who you missed. That is love, arriving late.", "The ones you missed are the ones you remember."]; }
    else if (people && work) { expression = "soft"; lines = ["You carried both. That was never light.", "The work, and the people. A full life."]; }
    else if (people || seen) { expression = "soft"; lines = ["You were here. You noticed. That counts.", "You looked up from the road. Good."]; }
    else if (work) { expression = "narrowed"; lines = ["A long climb. I hope you saw the view.", "Titles go quiet here. Who was with you?"]; }
    else if (regret) { expression = "closed"; lines = ["Regret means you knew what mattered."]; }
    else { expression = "open"; lines = ["Thank you. I'll keep it for you.", "Every life sounds like this, from here."]; }
    return { expression, line: pick(lines), pauseMs };
  }
  CD.judge = async (text) => keywordJudge(text);

  // ---------- the reaper, 40×48 art pixels ----------
  const RW = 40, RH = 48, CX = 19.5;
  const ROBE = (() => {
    const px = [];
    for (let y = 3; y < RH; y++) px.push([35, y, "#4d4a45"]); // staff
    for (let i = 0; i <= 12; i++) { // blade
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
    open:     { pat: ["###", "###"], alpha: 1 },
    soft:     { pat: [".#.", "#.#"], alpha: 1 },
    narrowed: { pat: ["...", "###"], alpha: 1 },
    closed:   { pat: ["...", "###"], alpha: 0.3 },
    turned:   { pat: ["##.", "##."], alpha: 0.8, dx: -2, one: true },
  };
  const EYES = [16, 21], EYE_Y = 14;

  // ---------- timing helpers ----------
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const tween = (ms, fn, from = 0, to = 1) =>
    new Promise((res) => {
      const t0 = performance.now();
      (function step(now) {
        const k = Math.min(1, (now - t0) / ms);
        fn(from + (to - from) * ease(k));
        k < 1 ? requestAnimationFrame(step) : res();
      })(t0);
    });
  async function type(el, text, ms) {
    el.textContent = "";
    for (const ch of text) {
      el.textContent += ch;
      await wait(ch === "\n" || ch === "…" ? ms * 10 : ms);
    }
  }

  // ---------- the scene ----------
  // band: the life canvas, frozen as it is · opts.hero: {x, y} in band css px (dissolves last)
  CD.ending = function (band, opts = {}) {
    const color = document.createElement("canvas");
    color.width = band.width; color.height = band.height;
    color.getContext("2d").drawImage(band, 0, 0);
    const gray = document.createElement("canvas");
    gray.width = band.width; gray.height = band.height;
    const g = gray.getContext("2d");
    g.drawImage(band, 0, 0);
    const img = g.getImageData(0, 0, gray.width, gray.height), px = img.data;
    for (let i = 0; i < px.length; i += 4) {
      const v = 0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2];
      px[i] = px[i + 1] = px[i + 2] = v * 0.85 + 12;
    }
    g.putImageData(img, 0, 0);

    const b0 = band.getBoundingClientRect(), BS = 6, blocks = [];
    const hero = opts.hero || { x: b0.width / 2, y: b0.height / 2 };
    for (let y = 0; y < b0.height; y += BS)
      for (let x = 0; x < b0.width; x += BS)
        blocks.push({ x, y, k: -Math.hypot(x - hero.x, y - hero.y) + Math.random() * 80 });
    blocks.sort((a, b) => a.k - b.k); // far from the person first, the person last

    const root = document.createElement("div");
    root.id = "end";
    root.innerHTML = `<canvas></canvas><div class="text">
      <div class="q"></div>
      <textarea rows="4" spellcheck="false" aria-label="your answer"></textarea>
      <div class="hint">Enter when you're done · Shift+Enter for a new line</div>
      <div class="float"></div><div class="line"></div>
      <a class="again" href="#">live again</a></div>`;
    document.body.appendChild(root);
    const cv = root.querySelector("canvas"), ctx = cv.getContext("2d");
    const $ = (s) => root.querySelector(s);
    const textBox = $(".text"), q = $(".q"), input = $("textarea"), hint = $(".hint");
    const float = $(".float"), line = $(".line"), again = $(".again");

    const st = { gray: 0, bg: 0, dissolve: 0, band: true, eyes: 0, hood: 0, dip: 0, eyeDim: 1, expr: "open" };
    let W, H, S, ox, oy;
    function resize() {
      const dpr = window.devicePixelRatio || 1;
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      S = Math.max(3, Math.floor(Math.min((W * 0.8) / RW, (H * 0.5) / RH)));
      ox = Math.round(W / 2 - (RW * S) / 2);
      oy = Math.round(H * 0.06);
      textBox.style.top = oy + RH * S + 22 + "px";
    }
    resize();
    addEventListener("resize", resize);

    (function render(now) {
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = st.bg;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      if (st.band) {
        const r = band.getBoundingClientRect();
        ctx.drawImage(color, r.left, r.top, r.width, r.height);
        ctx.globalAlpha = st.gray;
        ctx.drawImage(gray, r.left, r.top, r.width, r.height);
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#000";
        const n = Math.floor(st.dissolve * blocks.length);
        for (let i = 0; i < n; i++) ctx.fillRect(r.left + blocks[i].x, r.top + blocks[i].y, BS, BS);
      }
      const y0 = oy + Math.round(st.dip * S);
      if (st.hood > 0) {
        ctx.globalAlpha = st.hood;
        for (const [x, y, c] of ROBE) { ctx.fillStyle = c; ctx.fillRect(ox + x * S, y0 + y * S, S, S); }
      }
      if (st.eyes > 0) {
        const e = EXPR[st.expr], pulse = 0.8 + 0.2 * Math.sin((now / 1000) * Math.PI); // ~0.5 Hz
        ctx.globalAlpha = st.eyes * pulse * e.alpha * st.eyeDim;
        ctx.fillStyle = ctx.shadowColor = "#efe6cf";
        ctx.shadowBlur = S * 1.5;
        EYES.forEach((ex, i) => {
          if (e.one && i === 1) return;
          e.pat.forEach((row, ry) => [...row].forEach((ch, rx) => {
            if (ch === "#") ctx.fillRect(ox + (ex + rx + (e.dx || 0)) * S, y0 + (EYE_Y + ry) * S, S, S);
          }));
        });
        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(render);
    })(performance.now());

    async function submit() {
      const text = input.value.trim();
      if (!text) return;
      input.disabled = true;
      float.textContent = text;
      input.classList.remove("show"); hint.classList.remove("show"); q.classList.add("fade");
      float.classList.add("show");
      setTimeout(() => float.classList.add("rise"), 1400); // let the words sit, then drift up into the dark
      tween(1600, (v) => (st.dip = v));
      await tween(1400, (v) => (st.eyeDim = v), 1, 0.45);
      const verdict = await CD.judge(text);
      await wait(verdict.pauseMs);
      st.expr = EXPR[verdict.expression] ? verdict.expression : "open";
      tween(900, (v) => (st.eyeDim = v), 0.45, 1);
      if (st.expr !== "closed") tween(1200, (v) => (st.dip = v), 1, 0);
      await wait(1100);
      line.classList.add("show");
      await type(line, verdict.line, 65);
      await wait(7000);
      line.classList.add("fade");
      await tween(3500, (v) => { st.hood = v; st.eyes = v; }, 1, 0);
      await wait(1500);
      again.classList.add("show");
    }
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); }
    });
    again.addEventListener("click", (e) => { e.preventDefault(); (opts.onRestart || (() => location.reload()))(); });

    (async function run() {
      await tween(2200, (v) => (st.gray = v));
      await tween(1500, (v) => (st.bg = v));
      root.style.pointerEvents = "auto";
      await tween(3200, (v) => (st.dissolve = v));
      st.band = false;
      await wait(1400);
      await tween(2200, (v) => (st.eyes = v));
      await wait(800);
      await tween(2600, (v) => (st.hood = v));
      await wait(600);
      q.classList.add("show");
      await type(q, QUESTION, 45);
      await wait(500);
      input.classList.add("show"); hint.classList.add("show");
      input.focus();
    })();
  };
})();
