// Corporate Dino · the end: freeze → drain → dissolve → dark → eyes → hood → question → words → face.
(function () {
  const CD = (window.CD = window.CD || {});
  // the conversation lives in conversation.js (a screenplay you can edit); this is the fallback
  const FALLBACK = `
reaper (open): Hey. Sit with me a minute…
question: So what was it like? What did you see?`;
  // parse "reaper (face): …", "you: …", "pause: 2", "question: …", "# note"
  function parseScript(text) {
    const lines = [], FACES = ["open", "soft", "tilted", "closed", "narrowed", "turned"];
    let question = "So what was it like? What did you see?";
    for (const raw of text.split("\n")) {
      const l = raw.trim();
      if (!l || l.startsWith("#")) continue;
      const m = l.match(/^(reaper|you|pause|question)\s*(?:\((\w+)\))?\s*:\s*(.*)$/i);
      if (!m) { console.warn("conversation.js: skipped a line I couldn't read →", l); continue; }
      const [, who, face, say] = m, k = who.toLowerCase();
      if (k === "question") question = say;
      else if (k === "pause") lines.push({ pause: parseFloat(say) || 1 });
      else if (k === "you") lines.push({ y: say });
      else lines.push({ r: say, e: FACES.includes((face || "").toLowerCase()) ? face.toLowerCase() : null });
    }
    return { lines, question };
  }
  let INTRO, QUESTION; // read when the ending starts
  let FAST = false; // a tap or key during the intro speeds it up

  // ---------- the judge: words in, a face out ----------
  // The reaper is a curious friend: warm, echoes a word you wrote, speaks once.
  // Swap this one function for an LLM later (window.claude in a Claude artifact).
  // Contract: async (text) => { expression: open|soft|narrowed|closed|turned|tilted, line, pauseMs }
  const SETS = {
    family: "mom mother mum dad father parents wife husband partner kids son daughter children brother sister grandma grandpa grandmother grandfather family".split(" "),
    people: "friend friends love loved baby dog cat team".split(" "),
    places: "lisbon paris rome tokyo london india japan italy greece mexico bali spain portugal iceland kyoto barcelona berlin".split(" "),
    seen: "sunset sunrise sea ocean mountains mountain beach stars sky rain snow music song garden".split(" "),
    titles: "vp svp ceo cto cfo director manager".split(" "),
    work: "promotion promoted title bonus salary money career office work worked job company deadline deadlines meeting meetings house car stock shares boss raise".split(" "),
    regret: "missed miss regret regrets wish never didn't didnt lost sorry late forgot alone".split(" "),
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const cap = (w) => w[0].toUpperCase() + w.slice(1);
  const fill = (t, w) => t.replace("{}", w).replace(/^./, (c) => c.toUpperCase());
  function keywordJudge(text) {
    const words = text.toLowerCase().split(/[^a-z']+/).filter(Boolean);
    const find = (k) => words.find((w) => SETS[k].includes(w));
    const family = find("family"), person = family || find("people"), place = find("places");
    const sight = find("seen"), title = find("titles"), work = title || find("work"), regret = find("regret");
    const pauseMs = 1400 + Math.min(2200, words.length * 25);
    const who = family ? "your " + family : person === "friends" || person === "friend" ? "your " + person : person;
    let expression, line;
    if (words.length < 6) {
      expression = "turned";
      line = pick(["Short version, huh? It always goes faster than people think.", "That's all? Ah… I know. It goes fast."]);
    } else if (person && regret) {
      expression = "closed";
      line = fill(pick(["{}… you still carry that. That's love, arriving late.", "{}. You still think about it, don't you?"]), who);
    } else if (place) {
      expression = "tilted";
      line = fill(pick(["{}, huh? I'd have liked to see that.", "{}… tell me it was worth stopping for."]), cap(place));
    } else if (person && work) {
      expression = "soft";
      line = fill(pick(["A whole career and {}? You carried a lot, friend.", "The work, and {}. That's a full life."]), who);
    } else if (person) {
      expression = "soft";
      line = fill(pick(["{}… I bet that's the part you'd keep.", "{}. Yeah. That's the good stuff."]), who);
    } else if (sight) {
      expression = "tilted";
      line = fill(pick(["The {}… tell me it was worth stopping for.", "A {}, huh? Those never get old."]), sight);
    } else if (work) {
      expression = "tilted";
      line = title
        ? fill(pick(["{}! Long climb. Was the view good from up there?", "{}, huh? And who did you celebrate with?"]), title.length <= 3 ? title.toUpperCase() : cap(title))
        : pick(["All that work… what did you love about it?", "Busy life. Did any of it make you laugh?"]);
    } else if (regret) {
      expression = "closed";
      line = "We all carry something. Yours says what mattered.";
    } else {
      expression = "open";
      line = pick(["Huh. Never heard it told quite like that. Thank you.", "I'll remember that one. Truly."]);
    }
    return { expression, line, pauseMs };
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
    tilted:   { pat: ["###", "###"], alpha: 1, raise: [0, -1], tilt: 1 }, // hood tips, one eye up: curious
  };
  const EYES = [16, 21], EYE_Y = 14;
  const SCYTHE = new Set(["#4d4a45", "#8a867e", "#6e6a63"]); // the scythe stays still when the hood tilts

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
      if (/\S/.test(ch) && CD.audio) CD.audio.blip();
      await wait((ch === "\n" || ch === "…" ? ms * 10 : ms) * (FAST ? 0.12 : 1));
    }
  }

  // ---------- the scene ----------
  // band: the life canvas, frozen as it is · opts.hero: {x, y} in band css px (dissolves last)
  CD.ending = function (band, opts = {}) {
    ({ lines: INTRO, question: QUESTION } = parseScript(CD.CONVERSATION || FALLBACK));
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
    root.innerHTML = `<canvas></canvas><div class="bubble you"><span></span></div><div class="text">
      <div class="bubble reaper"><span></span></div>
      <div class="q"></div>
      <textarea rows="4" spellcheck="false" autocapitalize="sentences" enterkeyhint="done" aria-label="your answer"></textarea>
      <div class="hint"></div>
      <button class="send" type="button">done</button>
      <div class="float"></div><div class="line"></div></div>`;
    document.body.appendChild(root);
    const touch = matchMedia("(pointer: coarse)").matches;
    if (touch) root.classList.add("touch");
    const cv = root.querySelector("canvas"), ctx = cv.getContext("2d");
    const $ = (s) => root.querySelector(s);
    const rb = $(".bubble.reaper"), yb = $(".bubble.you"), textBox = $(".text"), q = $(".q"), input = $("textarea"), hint = $(".hint");
    const float = $(".float"), line = $(".line"), send = $(".send");
    hint.textContent = touch ? "" : "Enter when you're done · Shift+Enter for a new line";
    if (touch) { input.placeholder = "tap here to write"; input.rows = 3; hint.style.display = "none"; }

    const st = { gray: 0, bg: 0, dissolve: 0, band: true, eyes: 0, hood: 0, dip: 0, eyeDim: 1, expr: "open", me: 1 };
    let W, H, S, ox, oy, compact = false;
    // fit the visible area: on phones the keyboard takes half the screen, so follow the visual
    // viewport and, while typing, shrink the reaper until the question and the box fit above it
    const vv = window.visualViewport;
    function resize() {
      const dpr = window.devicePixelRatio || 1;
      W = innerWidth; H = Math.round(vv ? vv.height : innerHeight);
      root.style.top = (vv ? vv.offsetTop : 0) + "px";
      root.style.height = H + "px";
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      const typing = input.classList.contains("show") && !input.disabled;
      compact = typing && touch; // on phones the box and the keyboard take the bottom: you step out of frame
      oy = Math.round(H * (compact ? 0.03 : 0.06));
      const gap = compact ? 12 : 22, room = typing ? (H - oy - gap - textBox.offsetHeight - 8) / RH : Infinity;
      S = Math.max(typing ? 2 : 3, Math.floor(Math.min((W * 0.8) / RW, (H * 0.5) / RH, room)));
      ox = Math.round(W / 2 - (RW * S) / 2);
      textBox.style.top = oy + RH * S + gap + "px";
      me.ps = Math.max(3, Math.round(S * 0.75));
      me.x = Math.round(Math.max(24, W * 0.1)); me.base = H - 34;
      yb.style.left = me.x - 6 + "px";
      yb.style.bottom = H - me.base + me.rows.length * me.ps + 14 + "px";
    }
    const me = { rows: CD.SPR ? CD.SPR.old[0] : [] };
    resize();
    addEventListener("resize", resize);
    if (vv) { vv.addEventListener("resize", resize); vv.addEventListener("scroll", resize); }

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
        const tilt = EXPR[st.expr].tilt || 0;
        for (const [x, y, c] of ROBE) { ctx.fillStyle = c; ctx.fillRect(ox + (x + (y < 22 && !SCYTHE.has(c) ? tilt : 0)) * S, y0 + y * S, S, S); }
        ctx.globalAlpha = st.hood * 0.9 * st.me * (compact ? 0 : 1); // you, at the bottom left, facing him (out of frame while typing on a phone)
        me.rows.forEach((row, r) => [...row].forEach((ch, c) => {
          if (ch === ".") return;
          ctx.fillStyle = CD.PAL[ch];
          ctx.fillRect(me.x + c * me.ps, me.base - (me.rows.length - r) * me.ps, me.ps, me.ps);
        }));
      }
      if (st.eyes > 0) {
        const e = EXPR[st.expr], pulse = 0.8 + 0.2 * Math.sin((now / 1000) * Math.PI); // ~0.5 Hz
        ctx.globalAlpha = st.eyes * pulse * e.alpha * st.eyeDim;
        ctx.fillStyle = ctx.shadowColor = "#efe6cf";
        ctx.shadowBlur = S * 1.5;
        EYES.forEach((ex, i) => {
          if (e.one && i === 1) return;
          e.pat.forEach((row, ry) => [...row].forEach((ch, rx) => {
            if (ch === "#") ctx.fillRect(ox + (ex + rx + (e.dx || 0) + (e.tilt || 0)) * S, y0 + (EYE_Y + ry + (e.raise ? e.raise[i] : 0)) * S, S, S);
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
      input.blur(); // drop the keyboard: his answer gets the whole screen
      float.textContent = text;
      input.classList.remove("show"); hint.classList.remove("show"); send.classList.remove("show"); q.classList.add("fade");
      resize();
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
      if (CD.audio) CD.audio.drone(false);
      await tween(3500, (v) => { st.hood = v; st.eyes = v; }, 1, 0);
      await wait(1500);
      (opts.onRestart || CD.lives || (() => location.reload()))(); // straight on to the other lives (lives.js)
    }
    if (CD.devPage) CD.devPage({
      skip() { FAST = true; return "skipping the intro"; },
      answer(text) { input.value = text; submit(); return "said it"; },
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); }
    });
    send.addEventListener("click", submit);
    input.addEventListener("focus", () => setTimeout(resize, 250)); // after the keyboard has slid up
    input.addEventListener("blur", () => setTimeout(resize, 250));

    (async function run() {
      await tween(2200, (v) => (st.gray = v));
      await tween(1500, (v) => (st.bg = v));
      root.style.pointerEvents = "auto";
      await tween(3200, (v) => (st.dissolve = v));
      st.band = false;
      await wait(1400);
      if (CD.audio) CD.audio.drone(true);
      await tween(2200, (v) => (st.eyes = v));
      await wait(800);
      await tween(2600, (v) => (st.hood = v));
      await wait(600);
      // the intro: his lines in a bubble under him, yours in a bubble over you. Unhurried.
      // taps and keys never rush it; only the dev page's skip() does
      const beat = (ms) => wait(ms * (FAST ? 0.15 : 1));
      for (const line of INTRO) {
        if (line.pause) { await beat(line.pause * 1000); continue; }
        const mine = !!line.y, b = mine ? yb : rb, other = mine ? rb : yb, text = mine ? line.y : line.r;
        if (mine) await beat(700); // a breath before you answer
        other.classList.add("dim");
        b.classList.remove("dim");
        b.classList.add("show");
        if (line.e) st.expr = line.e;
        await type(b.firstChild, text, mine ? 50 : 58);
        await beat(mine ? 1500 : Math.min(3600, 1500 + text.length * 32)); // time to read, and to sit with it
      }
      st.expr = "open";
      yb.classList.remove("show"); rb.classList.remove("show");
      await wait(1400);
      rb.style.display = "none";
      q.classList.add("show");
      await type(q, QUESTION, 45);
      await wait(500);
      input.classList.add("show"); hint.classList.add("show"); send.classList.add("show");
      resize();
      if (!touch) input.focus(); // on phones, let them tap: a keyboard springing up covers him
    })();
  };
})();
