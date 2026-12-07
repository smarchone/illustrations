// Letting Go · the loop: card → situation → pressure → (reaper) → let go → calm → next card … → the hot plate.
(function () {
  const LG = window.LG, g = LG.g, A = LG.audio, SITS = LG.SITUATIONS;

  // ---------- the screenplay ----------
  function parse(text) {
    const out = {}; let cur = null;
    for (const raw of text.split("\n")) {
      const l = raw.trim();
      if (!l) continue;
      const sec = l.match(/^##\s*(\S+)/);
      if (sec) { cur = out[sec[1]] = { lines: [], release: "let go" }; continue; }
      if (l.startsWith("#") || !cur) continue;
      const m = l.match(/^(reaper|pause|release)\s*(?:\((\w+)\))?\s*:\s*(.*)$/i);
      if (!m) { console.warn("screenplay.js: skipped a line I couldn't read →", l); continue; }
      const k = m[1].toLowerCase();
      if (k === "pause") cur.lines.push({ pause: parseFloat(m[3]) || 1 });
      else if (k === "release") cur.release = m[3];
      else cur.lines.push({ say: m[3], face: (m[2] || "open").toLowerCase() });
    }
    return out;
  }
  const SCRIPT = parse(LG.SCREENPLAY || "");

  // ---------- input: one button (pointer, space or enter), plus ← → ----------
  const inp = (LG.input = { down: false, pressed: false, dir: 0, x: null, y: null });
  addEventListener("pointerdown", (e) => {
    if (e.target.closest && e.target.closest("a, button")) return;
    const p = g.toStage(e.clientX, e.clientY);
    Object.assign(inp, { down: true, pressed: true, x: p.x, y: p.y });
  });
  addEventListener("pointerup", () => (inp.down = false));
  addEventListener("pointercancel", () => (inp.down = false));
  addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) Object.assign(inp, { down: true, pressed: true, x: null, y: null }); }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { if (!e.repeat) inp.dir = e.key === "ArrowLeft" ? -1 : 1; inp.x = null; }
  });
  addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") inp.down = false; });
  addEventListener("blur", () => (inp.down = false));
  addEventListener("contextmenu", (e) => e.preventDefault());

  // ---------- lessons & scene collections ----------
  // Each slot in LG.SITUATIONS is either one scene or a lesson with `scenes: [...]`.
  function scenesOf(slot) {
    if (!slot) return [];
    if (!Array.isArray(slot.scenes)) return [slot];
    const base = Object.assign({}, slot);
    delete base.scenes;
    return slot.scenes.map((sc) => Object.assign({}, base, sc));
  }
  const lastPicked = {};
  function pickScene(n, which) {
    const pool = scenesOf(SITS[n]);
    if (!pool.length) return null;
    if (which != null) {
      if (typeof which === "number") return pool[Math.max(0, Math.min(pool.length - 1, which - 1))];
      const q = String(which).toLowerCase();
      return pool.find((s) => s.id.toLowerCase() === q || s.mechanic.toLowerCase() === q)
        || pool.find((s) => s.id.toLowerCase().includes(q)) || pool[0];
    }
    const choices = pool.length > 1 && lastPicked[n] ? pool.filter((s) => s.id !== lastPicked[n]) : pool;
    const picked = choices[Math.floor(Math.random() * choices.length)];
    lastPicked[n] = picked.id;
    return picked;
  }
  function findScene(query) {
    const q = String(query).toLowerCase();
    let partial = null;
    for (let n = 0; n < SITS.length; n++) {
      for (const sc of scenesOf(SITS[n])) {
        if (sc.id.toLowerCase() === q || sc.mechanic.toLowerCase() === q) return { n, sit: sc };
        if (!partial && sc.id.toLowerCase().includes(q)) partial = { n, sit: sc };
      }
    }
    return partial;
  }
  const scriptFor = (s) => (s && (SCRIPT[s.id] || (s.lesson && SCRIPT[s.lesson]))) || { lines: [], release: "let go" };

  // ---------- state ----------
  let phase = "title", T = 0, round = 0, sit = null, mech = null, P = 0, speed = 1;
  let st = {};
  const links = document.getElementById("links");
  const go = (ph) => { phase = ph; T = 0; };
  function card(n, which) {
    round = n; sit = typeof which === "object" && which ? which : pickScene(n, which);
    lastPicked[n] = sit.id;
    mech = LG.mechanics[sit.mechanic](); mech.start(sit);
    P = 0; st = { dark: 0, reaper: 0, li: 0, shown: 0, hold: 0, face: "open", eyes: 1 };
    A.pressure(0);
    go("card");
  }

  // ---------- update ----------
  function update(dt) {
    T += dt;
    if (phase === "title") { if (inp.pressed) { A.start(); const s = startTarget(); card(s.n, s.sit); } return; }
    if (phase === "card") { if ((T > 1.4 && inp.pressed) || T > 5.5) go("play"); return; }
    if (phase === "play") {
      P = mech.step(dt, inp);
      A.pressure(P);
      if (sit.reaperAt != null && P >= sit.reaperAt) { A.drone(true); go("reset"); }
      if (mech.done) { A.pressure(0); A.chord(); go("end"); }
      return;
    }
    if (phase === "reset") {
      A.pressure(P * 0.5);
      st.dark = Math.min(0.88, T / 1.5 * 0.88);
      st.reaper = Math.max(0, Math.min(1, (T - 1) / 1.5));
      if (T < 2.8) return;
      const lines = scriptFor(sit).lines, L = lines[st.li];
      if (!L) { A.drone(false); go("release"); return; }
      if (L.pause) { st.hold += dt; if (st.hold > L.pause) next(); return; }
      st.face = L.face;
      if (st.shown < L.say.length) {
        const before = Math.floor(st.shown);
        st.shown = Math.min(L.say.length, st.shown + dt / 0.058);
        for (let i = before; i < Math.floor(st.shown); i++) if (/\S/.test(L.say[i])) A.blip();
      } else { st.hold += dt; if (st.hold > 1.4 + L.say.length * 0.035) next(); }
      return;
    }
    if (phase === "release") {
      st.dark = Math.max(0, st.dark - dt * 0.6); st.reaper = Math.max(0, st.reaper - dt * 0.8);
      const done = mech.letGo(dt, inp);
      P = mech.p; A.pressure(P * 0.6);
      if (done) { A.pressure(0); A.chord(); go("after"); }
      return;
    }
    if (phase === "after") { if (T > 2.8) card(round + 1); return; }
    if (phase === "end") {
      if (T > 9 && links.hidden) links.hidden = false;
    }
  }
  function next() { st.li++; st.shown = 0; st.hold = 0; }

  // ---------- draw ----------
  // the band is the scene; words live above it (#top) and below it (#cap), as in Corporate Dino
  const CALM = "#f4f1ea", DARK = "#0d0c0b";
  const elN = document.getElementById("n"), elTop = document.getElementById("top"), elCap = document.getElementById("cap");
  const memo = new Map();
  function put(el, html, op = 1) {
    const m = memo.get(el) || {};
    if (m.html !== html) { el.innerHTML = html; m.html = html; }
    const o = Math.round(op * 100) / 100;
    if (m.op !== o) { el.style.opacity = o; m.op = o; }
    memo.set(el, m);
  }
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  const hint = (t, a = 1) => put(elCap, t ? `<span class="hint">${esc(t)}</span>` : "", a);
  // the page and the band share one background, as in Corporate Dino: no box around the scene.
  // page(k) darkens toward the reaper; page(k, base) starts from the scene's own color (heat, the evening sky)
  let pageBg = "";
  const lum = (c) => { const m = c.match(/\d+/g); return m ? (+m[0] * 0.3 + +m[1] * 0.59 + +m[2] * 0.11) : 240; };
  function page(k, base = CALM) {
    const bg = k > 0 ? g.mix(base.startsWith("#") ? base : toHex(base), DARK, Math.min(1, k)) : base;
    if (bg === pageBg) return; pageBg = bg;
    document.body.style.background = bg;
    document.body.style.color = lum(bg) < 120 ? "#c9c2b8" : "#535353";
  }
  const toHex = (c) => "#" + c.match(/\d+/g).slice(0, 3).map((v) => (+v).toString(16).padStart(2, "0")).join("");
  // the scene's background: the mechanic's own if it has one, else calm warming to hot (mech.mild: never warms)
  const sceneBg = () => mech.bg ? mech.bg(g) : !mech.mild ? g.mix(toHex(g.mix(CALM, "#f2c9a8", P)), "#e0603a", P * P * 0.22) : CALM;

  function draw() {
    if (phase === "title") {
      page(0);
      g.begin(CALM);
      g.rect(0, g.floor, g.W, 1, "#c9c2b8");
      g.person(Math.round(g.W / 2 - 3.5), g.floor);
      put(elN, "");
      put(elTop, "LETTING GO<br><span style=\"font-size:12px;opacity:.55\">four hard nights, and a hot plate</span>");
      hint("press, hold or tap to begin", 0.55 + 0.45 * Math.sin(T * 2.5));
      return;
    }
    const hot = !mech.mild;
    if (phase === "card") {
      page(0);
      const a = Math.min(1, T / 1.2);
      g.begin(CALM);
      mech.draw(g);
      g.wash(CALM, 1 - a * 0.65);
      put(elN, `${round + 1} / ${SITS.length}`, a);
      put(elTop, esc(sit.card), a);
      hint(T > 1.5 ? "press to begin" : "", T > 1.5 ? Math.min(0.65, (T - 1.5) * 0.6) : 0);
      return;
    }
    const amp = phase === "play" ? P * P * (hot ? 1.5 : 0.8) : 0;
    const bg = sceneBg();
    g.begin(bg, (Math.random() - 0.5) * 2 * amp, (Math.random() - 0.5) * 2 * amp);
    mech.draw(g);
    if (hot) g.heat(phase === "reset" || phase === "release" ? P * (1 - st.dark / 0.88) : P);

    if (phase === "play") {
      page(0, bg);
      put(elN, `${round + 1} / ${SITS.length}`, 0.6);
      put(elTop, esc(sit.card), Math.max(0.45, 1 - T / 14));
      if (mech.say) put(elCap, `<span>${esc(mech.say)}</span>`);
      else if (mech.playHint !== undefined) hint(mech.playHint, mech.playHint ? 0.85 : 0);
      else hint(sit.hint, T < 6 ? Math.min(1, 6 - T) : 0);
    }

    if (phase === "reset" || phase === "release") {
      page(st.dark, bg);
      put(elN, "", 0); put(elTop, esc(sit.card), Math.max(0, 0.35 - st.dark));
      g.wash(DARK, st.dark);
      // he is too big for the band: feet on its floor, the rest of him rising out over the page
      if (st.reaper > 0) {
        const k = Math.max(1, Math.min(3, Math.floor((g.floor - g.top - 12) / 48 * 2) / 2));
        g.reaper(Math.round(g.W / 2 - 20 * k), Math.round(g.floor + 2 - 48 * k), k, { face: st.face, a: st.reaper });
      }
      const L = scriptFor(sit).lines[st.li];
      if (phase === "reset") put(elCap, L && L.say ? `<span class="say">${esc(L.say.slice(0, Math.floor(st.shown)))}</span>` : "");
      if (phase === "release") {
        const h = mech.hint != null ? mech.hint : scriptFor(sit).release || "let go";
        hint(h, 0.55 + 0.45 * Math.sin(T * 2.2));
      }
    }
    if (phase === "after") { const a = Math.min(1, T / 2.4); page(0, g.mix(bg, CALM, a)); put(elTop, "", 0); hint("", 0); g.wash(CALM, a); }
    if (phase === "end") {
      const kMax = mech.endDark != null ? mech.endDark : 0.55, k = Math.min(kMax, T / 2 * kMax);
      page(k, bg);
      g.wash(DARK, k);
      const nod = (T > 4 && T < 4.5) || (T > 5 && T < 5.5) ? 1 : 0;
      const tx = mech.tableEnd != null ? mech.tableEnd + 4 : g.W - 26;
      g.reaper(Math.round(Math.min(g.W - 21, tx)), Math.round(g.floor - 24), 0.5, { face: "soft", a: Math.max(0, Math.min(1, (T - 1) / 2)), nod });
      put(elN, "", 0);
      put(elTop, mech.endLine || (mech.broke ? "You let go. On your own, this time." : "You let go before he came."), Math.max(0, Math.min(1, (T - 6) / 1.5)));
      put(elCap, "<span class=\"hint\" style=\"opacity:.8\">the only deadline is his. the rest, you can put down.</span>", Math.max(0, Math.min(1, (T - 7.5) / 1.5)));
    }
  }

  // ---------- loop ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000) * speed; last = now;
    update(dt); draw();
    inp.pressed = false; inp.dir = 0;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- dev: ?night=3 or ?scene=the-hot-plate in the address, or Game.dev.help() in the console (LG.dev is the same thing) ----------
  function startTarget() {
    const qs = new URLSearchParams(location.search);
    const sc = qs.get("scene");
    if (sc) { const hit = findScene(sc); if (hit) return hit; }
    const n = parseInt(qs.get("night"), 10);
    return { n: n >= 1 && n <= SITS.length ? n - 1 : 0, sit: null };
  }
  let before = 1;
  const night = (n, which) => {
    links.hidden = true; A.drone(false);
    const idx = Math.max(0, Math.min(SITS.length - 1, (n || 1) - 1));
    card(idx, which);
    return `night ${round + 1} · ${sit.id}`;
  };
  const scenes = () => {
    const list = SITS.map((slot, i) => `night ${i + 1}: ${scenesOf(slot).map((s) => `${s.id} (${s.mechanic})`).join(", ")}`);
    console.log(list.join("\n"));
    return SITS.flatMap((slot, i) => scenesOf(slot).map((s) => ({ night: i + 1, id: s.id, mechanic: s.mechanic })));
  };
  const scene = (id) => {
    if (!id) return scenes();
    const hit = findScene(id);
    if (!hit) { console.warn(`unknown scene "${id}". Available:`); return scenes(); }
    links.hidden = true; A.drone(false);
    card(hit.n, hit.sit);
    return `night ${round + 1} · ${sit.id}`;
  };
  LG.dev = {
    help() {
      console.log([
        "Game.dev.night(3)          jump to a night (1-5); randomizes if the night has multiple scenes",
        "Game.dev.night(5, 'plate')  jump to a specific scene within a night (by id, mechanic, or 1-based index)",
        "Game.dev.scene('two-offers') jump directly to any scene by id or mechanic (no args lists all)",
        "Game.dev.scenes()          list all scenes grouped by night",
        "Game.dev.speed(4)          play faster or slower (1 = normal, 0.5 = half)",
        "Game.dev.fast()            toggle 4x",
        "Game.dev.pause() / play()",
        "Game.dev.skip()            skip ahead one beat: the card, the pressure (straight to the break),",
        "                           the reaper's next line, the letting go, the pause between nights",
        "Game.dev.next()            the next night",
        "Game.dev.end()             the ending (as if you let go on the last night)",
        "Game.dev.state()           where you are",
        "Game.dev.mech()            the current night's mechanic, to poke at",
      ].join("\n"));
      return "?night=3 or ?scene=the-hot-plate in the address starts there";
    },
    night,
    round: night,
    scene,
    scenes,
    next: () => night(round + 2),
    speed(x = 1) { speed = Math.max(0, +x || 0); return speed; },
    fast() { speed = speed === 1 ? 4 : 1; return speed; },
    pause() { if (speed) before = speed; speed = 0; return "paused"; },
    play() { speed = before || 1; return speed; },
    skip() {
      if (phase === "title") { A.start(); const s = startTarget(); card(s.n, s.sit); return "card"; }
      if (phase === "card") { go("play"); return "play"; }
      if (phase === "play") {
        // straight to the break: the reaper, or on the last night the end
        if (sit.reaperAt == null) { A.pressure(0); A.chord(); go("end"); return "end"; }
        mech.p = P = Math.max(P, sit.reaperAt); A.drone(true); go("reset"); return "reset";
      }
      if (phase === "reset") {
        const lines = scriptFor(sit).lines;
        if (T < 2.8) { T = 2.8; st.dark = 0.88; st.reaper = 1; return "the reaper is here"; }
        if (st.li < lines.length) { next(); return st.li < lines.length ? "line " + (st.li + 1) : "letting go"; }
        A.drone(false); go("release"); return "release";
      }
      if (phase === "release") { A.pressure(0); A.chord(); go("after"); return "after"; }
      if (phase === "after") { card(round + 1); return `night ${round + 1} · ${sit.id}`; }
      if (phase === "end") { links.hidden = false; return "links"; }
    },
    end() { if (round !== SITS.length - 1) night(SITS.length); A.pressure(0); go("end"); return "end"; },
    mech: () => mech,
    state: () => ({ phase, night: round + 1, id: sit && sit.id, mechanic: sit && sit.mechanic, P: +P.toFixed(2), T: +T.toFixed(1), speed }),
  };
  window.Game = LG;
  document.getElementById("again").addEventListener("click", (e) => { e.preventDefault(); links.hidden = true; card(0); });
})();
