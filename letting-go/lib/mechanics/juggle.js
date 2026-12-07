// Overwhelm. Things keep falling, faster than you can keep them up. Click one to bounce it; dropped ones pile up.
// Letting go: one at a time. What's still up lands; then each press puts away the top of the pile,
// calmly, one thing. Three is enough to move on; you can keep going if you like.
(function () {
  const LG = (window.LG = window.LG || {}); LG.mechanics = LG.mechanics || {};
  const R = 4, COLORS = ["#c98b6b", "#8fa7b3", "#b5a26a", "#9b8bb0", "#8fb08f", "#c4a0a0"];
  LG.mechanics.juggle = () => ({
    // gravity scaled so a fall from the top of the page takes ~2.6s, whatever the screen
    grav() { const g = LG.g; return 2 * Math.max(40, g.floor - g.top) / (2.6 * 2.6); },
    start(s) { Object.assign(this, { s, p: 0, t: 0, balls: [], next: 1.1, n: 0, bump: 0, settle: 0, away: [], moving: null, cleared: 0, idle: 0, clearing: false }); this.hint = null; },
    spawn() {
      const W = LG.g.W, label = this.s.balls[this.n % this.s.balls.length];
      this.balls.push({ label, x: 10 + Math.random() * (W - 20), y: LG.g.top - R, vx: (Math.random() - 0.5) * 6, vy: 0, c: COLORS[this.n % COLORS.length], landed: false });
      this.n++;
    },
    physics(dt, grav = this.grav()) {
      const W = LG.g.W, F = LG.g.floor;
      for (const b of this.balls) {
        if (b.landed) continue;
        b.vy += grav * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < R || b.x > W - R) { b.vx *= -1; b.x = Math.max(R, Math.min(W - R, b.x)); }
        // land on the floor, or on top of what's already there: the pile grows
        let rest = F - R;
        for (const o of this.balls) if (o.landed && Math.abs(o.x - b.x) < R * 1.6) rest = Math.min(rest, o.y - 2 * R + 2);
        rest = Math.max(LG.g.top + R, rest); // the pile can rise out of the band
        if (b.vy > 0 && b.y >= rest) { b.y = rest; b.landed = true; b.vx = 0; if (!this.clearing) { this.p += 0.035; LG.audio.thud(); } }
      }
    },
    hit(inp, list) {
      if (inp.x != null) {
        let best = null, bd = 10;
        for (const b of list) { const d = Math.hypot(b.x - inp.x, b.y - inp.y); if (d < bd) { bd = d; best = b; } }
        return best;
      }
      return list.reduce((a, b) => (!a || b.y > a.y ? b : a), null); // keyboard: the lowest one
    },
    step(dt, inp) {
      this.t += dt; this.bump = Math.max(0, this.bump - dt);
      this.next -= dt;
      if (this.next <= 0) { this.spawn(); this.next = Math.max(0.65, 1.8 - this.t * 0.04); }
      if (inp.pressed) {
        const b = this.hit(inp, this.balls.filter((b) => !b.landed));
        if (b) { b.vy = -Math.sqrt(2 * this.grav() * Math.max(30, (LG.g.floor - LG.g.top) * 0.45)); b.vx = (Math.random() - 0.5) * 12; this.bump = 0.25; LG.audio.tick(); }
      }
      this.physics(dt);
      const air = this.balls.filter((b) => !b.landed).length;
      if (this.balls.length) this.p = Math.min(1, this.p + dt * (0.005 + air * 0.0035));
      return this.p;
    },
    // free: nothing resting on it
    free(b) { return !this.balls.some((o) => o !== b && o.landed && o.y < b.y - 1 && Math.abs(o.x - b.x) < R * 1.6); },
    // the one you can reach next: the top of a pile, the nearest to where you stand
    top() {
      const c = LG.g.W / 2;
      return this.balls.filter((b) => b.landed && this.free(b)).reduce((a, b) => (!a || b.y < a.y - 1 || (Math.abs(b.y - a.y) <= 1 && Math.abs(b.x - c) < Math.abs(a.x - c)) ? b : a), null);
    },
    letGo(dt, inp) {
      this.t += dt; this.clearing = true;
      this.physics(dt, this.grav() * 1.5);
      // what's still up comes down; nothing new falls
      if (this.balls.some((b) => !b.landed)) { this.hint = ""; return false; }
      this.settle += dt;
      if (this.settle < 1) return false;
      // the one being put away floats up and fades, slowly: a breath per thing
      if (this.moving) {
        const m = this.moving; m.k += dt / 1.1;
        if (m.k >= 1) { this.away.push(m.b.label); this.moving = null; this.cleared++; }
        return false;
      }
      const left = this.balls.length; let top = this.top();
      this.hint = this.cleared === 0 ? "one at a time" : !top ? "" : this.cleared >= 3 ? "that's enough for now. or keep going" : "next";
      this.idle += dt;
      if (inp.pressed && top) {
        // you may pick which one, as long as nothing is on top of it; otherwise the glowing one
        if (inp.x != null) { const h = this.hit(inp, this.balls.filter((b) => b.landed && this.free(b))); if (h) top = h; }
        this.balls.splice(this.balls.indexOf(top), 1);
        this.moving = { b: top, x: top.x, y: top.y, k: 0 };
        // anything resting on it settles down a little
        for (const o of this.balls) if (o.landed && o.y < top.y && Math.abs(o.x - top.x) < R * 2) o.landed = false;
        this.p = Math.max(0, this.p - 0.12);
        this.idle = 0;
        LG.audio.put(this.cleared);
      }
      // after three, it ends once you pause (or when the pile is gone)
      return (this.cleared >= 3 && this.idle > 3.5) || (left === 0 && !this.moving && this.idle > 1.2);
    },
    draw(g) {
      g.rect(0, g.floor, g.W, 1, "#c9c2b8");
      g.person(Math.round(g.W / 2 - 3.5), g.floor, { arms: this.bump > 0 ? "up" : "down" });
      const next = this.clearing && !this.moving && this.settle >= 1 && !this.balls.some((b) => !b.landed) ? this.top() : null;
      for (const b of this.balls) {
        if (b === next) g.circle(b.x, b.y, R + 2.5, "#fff4d6", 0.55 + 0.25 * Math.sin(this.t * 3));
        g.circle(b.x, b.y, R, b.c);
      }
      // labels in front of you, drawn last
      for (const b of this.balls) g.text(b.label, b.x, b.y - R - 2.5, { size: 3, color: "#535353", a: b === next || !next ? 0.9 : 0.45 });
      if (this.moving) {
        const m = this.moving, e = m.k * m.k * (3 - 2 * m.k);
        g.circle(m.x, m.y - e * 14, R * (1 - e * 0.4), m.b.c, 1 - e);
        g.text("✓ " + m.b.label, m.x, m.y - e * 14 - R - 2.5, { size: 3, color: "#535353", a: 1 - e * 0.8 });
      }
      // what you've put away: a short quiet list under the floor, out of the pile's way
      this.away.slice(-6).forEach((l, i) => g.text("✓ " + l, 4, g.H + 2 + i * 4, { size: 3, color: "#8a847c", align: "left", a: 0.8 }));
    },
  });
})();
