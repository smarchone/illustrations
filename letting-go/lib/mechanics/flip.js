// Indecision. Two doors; first you weigh the two offers, then the doubts begin.
// Every press flips your mind and adds a doubt. The clock runs toward 9am anyway.
// The doubts come slowly at first, close around you, then faster until they pile up and spill over the page.
// Letting go: choose a door (click it, or ← → and press) and walk through.
(function () {
  const LG = (window.LG = window.LG || {}); LG.mechanics = LG.mechanics || {};
  const DW = 14, DH = 26, SIZE = 3.5;
  const doorsX = (W) => { const gap = Math.min(46, W * 0.24); return [W / 2 - gap - DW / 2, W / 2 + gap - DW / 2]; };
  LG.mechanics.flip = () => ({
    start(s) {
      Object.assign(this, {
        s, sel: 0, p: 0, t: 0, doubts: [], next: 2.6, fx: null, chosen: null, walked: 0, gone: 0, flash: 0,
        started: false, spiralT: 0, flips: 0, seen: [true, false], playHint: undefined,
      });
    },
    // doubts start few and slow, close around you and the doors; then they come faster and pile up.
    // They never overlap: each takes the nearest free spot to you, so they pack in tight around you,
    // fill the band, and only spill out over the page once there's no room left in it (near the end).
    doubt() {
      const g = LG.g, list = this.s.doubts, n = this.doubts.length;
      const txt = list[n % list.length];
      const w = g.measure(txt, SIZE, true) + 3, h = SIZE + 2;
      const cx = g.W / 2, cy = g.floor - DH / 2 - 2;
      const D = doorsX(g.W);
      // what must stay visible: you, the doors, the clock
      const keep = [
        { x: cx - 6, y: g.floor - 14, w: 12, h: 14 },
        { x: D[0] - 2, y: g.floor - DH - 2, w: DW + 4, h: DH + 8 },
        { x: D[1] - 2, y: g.floor - DH - 2, w: DW + 4, h: DH + 8 },
        { x: cx - 14, y: g.floor - DH - 9, w: 28, h: 6 },
      ];
      const hits = (r, o) => r.x < o.x + o.w && o.x < r.x + r.w && r.y < o.y + o.h && o.y < r.y + r.h;
      const free = (r) => !keep.some((o) => hits(r, o)) && !this.doubts.some((d) => hits(r, d.box));
      const inBand = (r) => r.y >= 1 && r.y + r.h <= g.H - 1 && r.x >= 1 && r.x + r.w <= g.W - 1;
      const onPage = (r) => r.y >= g.top + 1 && r.y + r.h <= g.bottom - 1 && r.x >= g.left + 1 && r.x + r.w <= g.right - 1;
      let best = null, bestInBand = null;
      for (let i = 0; i < 900; i++) {
        // candidates on widening ellipses around you (wider than tall, like the band)
        const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * (12 + i * 0.6);
        const x = cx + Math.cos(a) * rr * 2.4 - w / 2, y = cy + Math.sin(a) * rr - h / 2;
        const r = { x, y, w, h };
        if (!onPage(r) || !free(r)) continue;
        const dist = Math.hypot((x + w / 2 - cx) / 2.4, y + h / 2 - cy) + Math.random() * 3;
        if (!best || dist < best.dist) best = { r, dist };
        if (inBand(r) && (!bestInBand || dist < bestInBand.dist)) bestInBand = { r, dist };
      }
      // stay in the band while there's room (and it isn't the edge yet); then spill
      const pick = bestInBand && (this.p < 0.85 || Math.random() < 0.5) ? bestInBand : best;
      if (!pick) return; // the page is full
      const r = pick.r;
      this.doubts.push({ txt, x: r.x + r.w / 2, y: r.y + r.h / 2, box: r, a: 0, pop: 1 });
    },
    step(dt, inp) {
      this.t += dt; this.flash = Math.max(0, this.flash - dt * 4);
      const notes = this.s.doorNotes || ["", ""];
      // Phase 1 (context): let the player see and weigh both offers calmly before doubts begin
      if (!this.started) {
        if (inp.pressed || inp.dir) {
          this.sel = inp.dir ? (inp.dir < 0 ? 0 : 1) : (this.sel ^ 1);
          this.seen[this.sel] = true;
          this.flips++;
          this.flash = 1;
          LG.audio.tick();
          // once you've looked at both offers and wavered back, the doubts begin
          if (this.seen[0] && this.seen[1] && this.flips >= 2) {
            this.started = true;
            this.doubt();
            this.p = 0.04;
            this.playHint = this.s.hint;
            return this.p;
          }
        } else if (this.t > 6.5) {
          // even standing frozen in the doorway eventually starts the spiral
          this.started = true;
          this.doubt();
          this.p = 0.03;
          this.playHint = this.s.hint;
          return this.p;
        }
        if (!this.started) {
          const label = this.s.doors[this.sel], note = notes[this.sel];
          const prompt = !this.seen[1] ? "press to weigh the other offer" : "press to compare again";
          this.playHint = note ? `${label} — ${note} · ${prompt}` : prompt;
          return 0;
        }
      }
      // Phase 2 (spiral): doubts build and the clock starts running toward 9am
      this.spiralT += dt;
      this.playHint = this.spiralT < 4.5 ? this.s.hint : "";
      if (inp.pressed || inp.dir) { this.sel ^= 1; this.p += 0.03; this.flash = 1; this.doubt(); LG.audio.tick(); }
      this.next -= dt;
      // slow at first (one every ~2.8s), then faster and faster (several a second at the edge)
      if (this.next <= 0) { this.doubt(); this.next = 2.8 * Math.pow(1 - this.p, 2) + 0.12; }
      // pressure accelerates by itself: ~30s to the edge if you never press
      this.p = Math.min(1, this.p + dt * (0.014 + 0.05 * this.p));
      this.doubts.forEach((d) => { d.a = Math.min(1, d.a + dt * 2.5); d.pop = Math.max(0, d.pop - dt * 3); });
      return this.p;
    },
    letGo(dt, inp) {
      this.t += dt;
      const W = LG.g.W;
      if (this.fx == null) this.fx = W / 2 - 3.5;
      if (this.chosen == null) {
        if (inp.dir) this.sel = inp.dir < 0 ? 0 : 1;
        if (inp.pressed) { this.chosen = inp.x != null ? (inp.x < W / 2 ? 0 : 1) : this.sel; this.sel = this.chosen; this.hint = ""; }
        return false;
      }
      const target = doorsX(W)[this.chosen] + DW / 2 - 3.5;
      const d = target - this.fx;
      if (Math.abs(d) > 0.5) { this.fx += Math.sign(d) * Math.min(Math.abs(d), dt * 22); this.walked += dt; }
      else this.gone += dt;
      this.p = Math.max(0, this.p - dt * 0.4);
      this.doubts.forEach((x) => (x.a = Math.max(0, x.a - dt * 0.8)));
      return this.gone > 2.2;
    },
    draw(g) {
      const W = g.W, F = g.floor, DOORS = doorsX(W);
      if (this.fx == null || this.chosen == null) this.fx = W / 2 - 3.5;
      g.rect(0, F, W, 1, "#c9c2b8");
      // the clock: 11:40pm → 8:59am as pressure climbs, never back
      this.clock = Math.max(this.clock || 0, Math.min(1, this.p));
      const mins = 23 * 60 + 40 + Math.floor(this.clock * 559), h = Math.floor(mins / 60) % 24, m = mins % 60;
      const hh = h % 12 || 12, ap = h < 12 ? "am" : "pm";
      g.text(`${hh}:${String(m).padStart(2, "0")}${ap}`, W / 2, F - DH - 6, { size: 4, color: this.chosen == null && this.p > 0.7 ? "#a04a30" : "#535353" });
      // older doubts fade back, the newest is dark and slightly bigger as it lands; at the edge they tremble
      const N = this.doubts.length, jit = this.chosen == null ? Math.max(0, this.p - 0.6) * 1.2 : 0;
      this.doubts.forEach((d, i) => {
        const age = (N - 1 - i) / Math.max(1, N - 1), fresh = i === N - 1 ? 1 : 0;
        const jx = jit ? (Math.random() - 0.5) * jit : 0, jy = jit ? (Math.random() - 0.5) * jit : 0;
        g.text(d.txt, d.x + jx, d.y + jy, { size: SIZE + d.pop * 0.4, bold: true, color: fresh ? "#3a302a" : "#6a5f56", a: d.a * (0.95 - age * 0.4) });
      });
      DOORS.forEach((x, i) => {
        const sel = this.sel === i, other = this.chosen != null && this.chosen !== i;
        const a = other ? Math.max(0.15, 1 - this.walked) : 1;
        const open = this.chosen === i && this.gone > 0 ? Math.min(1, this.gone * 1.5) : 0;
        g.rect(x - 1, F - DH - 1, DW + 2, DH + 1, "#8a847c", a);
        g.rect(x, F - DH, DW, DH, open ? g.mix("#e9e3d6", "#fffdf6", open) : sel ? "#fbf7ee" : "#e3ddd0", a);
        if (open) g.rect(x - 4, F - DH - 4, DW + 8, DH + 4, "#fff8e0", open * 0.35);
        else {
          g.rect(x + DW - 4, F - DH / 2, 1, 1, "#8a847c", a);
          // small offer letter pinned to each door so the two choices read as the two letters immediately
          g.rect(x + 4, F - DH + 5, 6, 7, sel ? "#fffdf6" : "#f2ece0", a);
          g.rect(x + 5, F - DH + 7, 4, 1, "#9a948b", a * 0.8);
          g.rect(x + 5, F - DH + 9, 3, 1, "#9a948b", a * 0.65);
        }
        g.text(this.s.doors[i], x + DW / 2, F + 4.5, { size: 3.5, color: sel ? "#535353" : "#9a948b", a });
      });
      const walking = this.chosen != null && this.gone === 0 && this.walked > 0;
      g.person(this.fx, F, { walk: walking && Math.floor(this.t * 6) % 2 === 1, a: Math.max(0, 1 - this.gone) });
      if (this.chosen == null) g.text(this.sel ? "▸" : "◂", this.fx + 3.5 + (this.sel ? 7 : -7), F - 7, { size: 4, a: 0.6 + this.flash * 0.4 });
    },
  });
})();
