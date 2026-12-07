// Control. Five plates on poles, everyone's work. Hold to run between them and steady the worst one.
// Holding is the hot plate: pressure climbs fast while you grip. Letting go: stop holding; the team takes over.
(function () {
  const LG = (window.LG = window.LG || {}); LG.mechanics = LG.mechanics || {};
  const TEAM = [{ t: "#7d6a8f", h: "#2b2522" }, { t: "#6f8a74", h: "#5a3b28" }, { t: "#9a6b55", h: "#1f1c1a" }, { t: "#5f7a8f", h: "#4a3a2a" }];
  // plates spread across the band; poles 22 art px tall
  const lay = (W) => { const span = Math.min(W - 20, 240), x0 = (W - span) / 2; return [0, 1, 2, 3, 4].map((i) => x0 + span * (i + 0.5) / 5); };
  LG.mechanics.grip = () => ({
    start(s) {
      this.s = s; this.p = 0; this.t = 0; this.fx = null; this.idle = 0; this.anim = -1;
      this.plates = [0, 1, 2, 3, 4].map((i) => ({ w: 0.15 + Math.random() * 0.2, r: 0.04 + Math.random() * 0.05, ph: i * 1.7, dy: 0, vy: 0, broke: false }));
      this.team = [];
    },
    xs() { return lay(LG.g.W); },
    step(dt, inp) {
      this.t += dt;
      const XS = this.xs(); if (this.fx == null) this.fx = LG.g.W / 2 - 3.5;
      // brief calm breath so you can read the five plates before pressure starts
      if (this.t < 1.5 && !inp.down) return 0;
      let wi = 0; this.plates.forEach((pl, i) => { if (pl.w > this.plates[wi].w) wi = i; });
      const worst = this.plates[wi];
      for (const pl of this.plates) pl.w = Math.min(1, pl.w + pl.r * dt * (1 + this.t * 0.03));
      if (inp.down) {
        const d = XS[wi] - 3.5 - this.fx;
        this.fx += Math.sign(d) * Math.min(Math.abs(d), dt * 80);
        if (Math.abs(d) < 2) worst.w = Math.max(0.05, worst.w - dt * 0.9);
        this.p += dt * 0.05;
      } else this.p += dt * 0.006;
      this.p += worst.w * dt * 0.012;
      this.p = Math.min(1, this.p);
      return this.p;
    },
    letGo(dt, inp) {
      this.t += dt;
      const XS = this.xs(), W = LG.g.W, F = LG.g.floor, TOP = F - 22;
      if (this.anim < 0) {
        this.idle = inp.down ? 0 : this.idle + dt;
        for (const pl of this.plates) pl.w = Math.min(1, pl.w + pl.r * dt);
        if (this.idle > 1.4) {
          this.anim = 0; this.hint = "";
          this.team = [0, 1, 2, 4].map((pi, i) => ({ pi, x: W + 6 + i * 10, pal: TEAM[i] }));
        }
        return false;
      }
      this.anim += dt;
      this.p = Math.max(0, this.p - dt * 0.3);
      const falling = this.plates[3];
      if (this.anim > 1.2 && !falling.broke) {
        falling.vy += dt * 60; falling.dy += falling.vy * dt;
        if (TOP + falling.dy >= F - 1) { falling.broke = true; LG.audio.crash(); }
      }
      // you step back out of the way; they each take one
      if (this.fx > 4) this.fx -= Math.min(this.fx - 4, dt * 16);
      for (const m of this.team) {
        const target = XS[m.pi] - 3.5 + 4, d = target - m.x;
        m.x += Math.sign(d) * Math.min(Math.abs(d), dt * 45);
        m.there = Math.abs(d) < 1;
        if (m.there) this.plates[m.pi].w = Math.max(0.08, this.plates[m.pi].w - dt * 0.6);
      }
      return this.anim > 7.5;
    },
    draw(g) {
      const XS = this.xs(), F = g.floor, TOP = F - 22, half = Math.max(4, Math.min(8, (XS[1] - XS[0]) * 0.32));
      if (this.fx == null) this.fx = g.W / 2 - 3.5;
      g.rect(0, F, g.W, 1, "#c9c2b8");
      this.plates.forEach((pl, i) => {
        const x = XS[i];
        g.rect(x, TOP + 2, 1, F - TOP - 2, "#8a847c");
        // on a narrow band the labels take turns on two rows so they don't run together
        const tight = XS[1] - XS[0] < 34;
        g.text(this.s.plates[i], x, F + (tight && i % 2 ? 6.5 : 3.5), { size: 3, color: "#7a7268" });
        if (pl.broke) {
          [-6, -3, -1, 2, 4, 7].forEach((dx, k) => g.rect(x + dx, F - 1 - (k % 2), 1, 1, "#d8cfbe"));
          return;
        }
        const y0 = TOP + pl.dy, slope = pl.w * 0.32 * Math.sin(this.t * (3 + pl.w * 9) + pl.ph);
        for (let dx = -half; dx <= half; dx++) {
          const y = y0 + Math.round(dx * slope);
          g.rect(x + dx, y, 1, 1, "#efe6cf"); g.rect(x + dx, y + 1, 1, 1, "#9a948b");
        }
        const sx = Math.round(Math.sin(this.t * 8 + pl.ph) * (half - 2));
        g.rect(x + sx, y0 + Math.round(sx * slope), 1, 1, "#535353");
      });
      const atPlate = XS.some((x) => Math.abs(x - 3.5 - this.fx) < 2);
      const holding = LG.input.down && this.anim < 0, stepping = this.anim >= 0 && this.fx > 4;
      const step = Math.floor(this.t * 8) % 2 === 1;
      g.person(this.fx, F, { arms: holding && atPlate ? "up" : "down", walk: (holding && !atPlate || stepping) && step });
      for (const m of this.team) g.person(m.x, F, { pal: { t: m.pal.t, h: m.pal.h }, arms: m.there ? "up" : "down", walk: !m.there && step });
    },
  });
})();
