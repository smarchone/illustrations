// Fear of loss. The phone drifts away. Every click pulls it back, and sends one more message.
// Letting go: stop reaching; the phone floats off and the room goes quiet.
(function () {
  const LG = (window.LG = window.LG || {}); LG.mechanics = LG.mechanics || {};
  const YOU = 8; // your left edge, art px
  LG.mechanics.reach = () => ({
    start(s) { Object.assign(this, { s, p: 0, t: 0, px: 34, rise: 0, sent: [], pulled: 0, idle: 0, floating: -1, typing: 0 }); },
    step(dt, inp) {
      this.t += dt; this.pulled = Math.max(0, this.pulled - dt);
      // the three dots come and go and never become a reply
      this.typing = this.t < 2 || Math.sin(this.t * 0.9) + Math.sin(this.t * 2.3) > 1.1 ? 1 : 0;
      // brief calm beat so you read "we need to talk." before it starts slipping away
      if (this.t < 2.0 && !inp.pressed) return 0;
      this.px = Math.min(LG.g.W - 10, this.px + dt * (3 + this.p * 9));
      if (inp.pressed) {
        this.px = Math.max(26, this.px - 18); this.pulled = 0.4;
        const msg = this.s.sent[this.sent.length % this.s.sent.length];
        if (this.sent.length > 60) this.sent.shift();
        this.sent.push({ msg, a: 1 }); LG.audio.send();
        this.p += 0.05;
      }
      this.p = Math.min(1, this.p + dt * 0.013);
      return this.p;
    },
    letGo(dt, inp) {
      this.t += dt; this.typing = 0;
      if (this.floating < 0) {
        this.idle = inp.down || inp.pressed ? 0 : this.idle + dt;
        if (this.idle > 1.8) { this.floating = 0; this.hint = ""; }
        return false;
      }
      this.floating += dt;
      this.px += dt * 6; this.rise += dt * (8 + this.floating * 10);
      this.p = Math.max(0, this.p - dt * 0.25);
      for (const m of this.sent) m.a = Math.max(0, m.a - dt * 0.4);
      return this.floating > 7;
    },
    draw(g) {
      const W = g.W, F = g.floor, py = F - 13 - this.rise;
      g.rect(0, F, W, 1, "#c9c2b8");
      // the thread grows up out of the band: their one message on top, every one of yours piling under it, newest lowest
      const X1 = W - 3, fade = this.floating < 0 ? 1 : Math.max(0, 1 - this.floating / 2.5);
      const n = this.sent.length, rowH = 7, base = 2 + Math.max(0, n - 3) * -rowH; // the stack pushes the top up and off the page
      const w0 = g.measure(this.s.incoming, 3) + 5, x0 = Math.max(YOU + 12, X1 - w0 - 24);
      const y0 = base - rowH;
      if (y0 > g.top - rowH) { g.rect(x0, y0 + 4, w0, 6, "#ddd6c8", fade); g.text(this.s.incoming, x0 + 2.5, y0 + 7, { size: 3, align: "left", a: fade }); }
      this.sent.forEach((m, i) => {
        const w = g.measure(m.msg, 3) + 5, y = base + i * rowH + 4;
        if (y < g.top - rowH) return;
        g.rect(X1 - w, y, w, 6, "#9cb3c4", m.a * fade); g.text(m.msg, X1 - 2.5, y + 3, { size: 3, align: "right", color: "#2c2a27", a: m.a * fade });
      });
      const reach = this.pulled > 0 ? Math.min(30, this.px - YOU - 7) : 0;
      g.person(YOU, F, { arms: reach ? "reach" : "down", reach });
      if (py > g.top - 16) {
        g.rect(this.px, py, 7, 12, "#2c2a27");
        g.rect(this.px + 1, py + 1, 5, 9, "#cfd6d8");
        if (this.typing) [1, 3, 5].forEach((dx, i) => g.rect(this.px + dx, py + 5, 1, 1, "#7a7268", 0.5 + 0.5 * Math.sin(this.t * 8 - i)));
      }
    },
  });
})();
