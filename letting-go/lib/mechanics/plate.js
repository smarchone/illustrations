// The last night: the hot plate. One held moment in the dark.
// Press: two hands come up into a small circle of light and a plate is set into them from above. Everything else is
// black, and the black below looks like a drop: letting go looks like losing it. While you hold, the words of the
// nights before rise off the plate (situations.js: carries), and your hands burn. The plate itself never changes.
// Let go: it falls two pixels and clinks onto a table. The light comes up on a table that was there all along, with
// people around it, and they reach in. Your hands stay open, empty, cooling.
// Hold until it burns and your hands open for you: it lands the same, on the same table. Only your hands paid.
// No reaper comes either way.
(function () {
  const LG = (window.LG = window.LG || {}); LG.mechanics = LG.mechanics || {};
  const PW = 16; // the plate, art px wide
  const SKIN = "#d9b08c", BURN = "#d0402a", SLEEVE = "#535353", NIGHT = "#141210", ROOM = "#f4f1ea";
  const PEOPLE = [
    { t: "#9a6b55", h: "#1f1c1a" }, { t: "#6f8a74", h: "#5a3b28" }, { t: "#7d6a8f", h: "#2b2522" },
    { t: "#5f7a8f", h: "#4a3a2a" }, { t: "#b08a5a", h: "#3b3330" },
  ];
  LG.mechanics.plate = () => ({
    start(s) {
      Object.assign(this, { s, p: 0, t: 0, held: false, reach: 0, come: 0, at1: 0,
        down: false, burned: false, endAt: 0, sink: 0, reveal: 0, hurt: 0, broke: false, done: false,
        nextHiss: 0, nextLaugh: 1.2, steam: [], words: [], wi: 0, nextWord: 0.6, say: "", playHint: undefined, endLine: undefined });
    },
    layout(g) {
      // people sit either side of the plate's place, never behind it
      const W = g.W, F = g.floor, cx = Math.round(W / 2), m = W > 200 ? 2 : 1, x0 = Math.round(cx - PW / 2), TT = F - 6;
      const seats = [];
      for (let k = 0; k < m; k++) seats.push(x0 - 11 - k * 11, x0 + PW + 4 + k * 11);
      const tl = Math.min(...seats) - 4, tr = Math.max(...seats) + 11;
      return { W, F, cx, seats, TT, tl, tr, x0, y0: TT - 7 };
    },
    // the dark you hold it in (warming a little as you burn), and the room the light comes up on
    bg(g) { return g.mix(g.mix(NIGHT, "#2a1410", this.p * 0.8), ROOM, this.reveal); },
    step(dt, inp) {
      this.t += dt;
      this.rise(dt, this.down ? 1.2 : 0);
      if (this.down) {
        // let go (or burned open): it lands; the light comes up; they reach in; your hands stay, empty, cooling
        const e = this.t - this.endAt;
        this.sink = Math.min(1, this.sink + dt * 7);
        if (e > 0.6) this.reveal = Math.min(1, this.reveal + dt / 2.5);
        this.p = Math.max(0, this.p - dt * 0.3);
        this.hurt = Math.max(this.burned ? 0.45 : 0, this.hurt - dt * (this.burned ? 0.05 : 0.15));
        if (this.reveal > 0.6) { this.nextLaugh -= dt; if (this.nextLaugh <= 0) { LG.audio.laugh(); this.nextLaugh = 1.8 + Math.random() * 2; } }
        if (e > 8) this.done = true;
        return this.p;
      }
      this.held = inp.down;
      // your hands come up into the light while you hold, and drop away when you don't
      this.reach = this.held ? Math.min(1, this.reach + dt * 4) : Math.max(0, this.reach - dt * 3);
      // the plate is set into them from above (and taken back up if your hands go before it arrives)
      if (this.come < 1) {
        this.come = this.reach > 0.9 ? Math.min(1, this.come + dt / 1.2) : Math.max(0, this.come - dt * 2);
        return this.p;
      }
      if (this.held) {
        this.p = Math.min(1, this.p + dt * 0.07);
        this.hurt = this.p;
        this.nextHiss -= dt;
        if (this.nextHiss <= 0) { LG.audio.hiss(0.2 + this.p * 0.9); this.nextHiss = 1.5 - this.p * 1.1; }
        const carries = this.s.carries || [];
        if (this.wi < carries.length) {
          this.nextWord -= dt;
          if (this.nextWord <= 0) { this.words.push({ w: carries[this.wi++], u: Math.random(), y: 0, a: 0 }); this.nextWord = 1.15; }
        }
        // too long: your hands open on their own
        if (this.p >= 1) { this.at1 += dt; if (this.at1 > 0.6) this.release(true); }
      } else this.release(false);
      return this.p;
    },
    // the words drift up and fade; fast: how quickly they go (after you let go)
    rise(dt, fast) {
      for (const w of this.words) { w.y += dt * 3; w.a = fast ? Math.max(0, w.a - dt * fast) : w.y < 3 ? Math.min(1, w.y / 3) : Math.max(0, 1 - (w.y - 3) / 24); }
      this.words = this.words.filter((w) => w.a > 0 || w.y < 3);
    },
    release(burned) {
      this.down = true; this.burned = burned; this.broke = burned; this.endAt = this.t; this.playHint = "";
      LG.audio.clink();
      this.endLine = burned ? "It would have landed anyway." : "You let go before he came.";
    },
    letGo() { return true; },
    endDark: 0.2, // the ending stays in the room's light
    draw(g) {
      const L = this.layout(g), F = L.F, TT = L.TT, x0 = L.x0, y0 = L.y0, rv = this.reveal;
      this.tableEnd = L.tr;
      const grip = this.held && !this.down && this.come >= 1;
      const shake = grip ? (Math.random() - 0.5) * this.p * 1.6 : 0;
      const hand = g.mix(SKIN, BURN, Math.min(1, this.hurt * 1.2));

      // the room that was there all along: floor, people round a table. Unseen until you let go
      if (rv > 0.01) {
        g.rect(g.left, F, g.right - g.left, 1, "#c9c2b8", rv);
        L.seats.forEach((x, i) => {
          const pal = PEOPLE[i % PEOPLE.length];
          g.person(x, TT, { sit: true, pal, a: rv, arms: rv > 0.6 && i % 2 === 0 ? "up" : "down" });
          g.rect(x + 2, TT - 1, 3, 1, "#efe6cf", rv); // their plates, waiting
        });
        g.rect(L.tl, TT, L.tr - L.tl, 2, "#7a5f48", rv);
        g.rect(L.tl + 3, TT + 2, 1, F - TT - 2, "#6a5240", rv); g.rect(L.tr - 4, TT + 2, 1, F - TT - 2, "#6a5240", rv);
      }

      // the small circle of light you hold it in
      const lit = (1 - rv) * Math.max(this.reach, this.down ? 1 : 0);
      if (lit > 0.01) { g.circle(L.cx, y0 + 2, 16, "#f4e6d0", 0.05 * lit); g.circle(L.cx, y0 + 2, 10, "#f4e6d0", 0.07 * lit); }

      // the plate: set in from above, held, then down on the table. It never changes, however long you hold it
      const ease = 1 - Math.pow(1 - this.come, 3);
      const py = Math.round(y0 - (1 - ease) * 40 + this.sink * 2), px = x0 + shake;
      if (this.come > 0 || this.down) {
        g.rect(px + 3, py, PW - 6, 1, "#efe6cf");
        g.rect(px + 1, py + 1, PW - 2, 1, "#efe6cf");
        g.rect(px + 5, py + 1, PW - 10, 1, "#d8cfbe");
        g.rect(px, py + 2, PW, 1, "#efe6cf");
        g.rect(px + 1, py + 3, PW - 2, 1, "#9a948b");
        g.rect(px + 4, py + 4, PW - 8, 1, "#7a746b");
      }

      // your hands at its rim, thumbs over the top while you grip; the arms come up from below the frame.
      // let go, they open and stay a while, empty, cooling, then lower away
      let o = (1 - this.reach) * 6, d = (1 - this.reach) * 40;
      if (this.down) { const e = this.t - this.endAt; o = Math.min(3, e * 6); d = Math.max(0, e - 4) * 12; }
      if (d < 45) {
        [-1, 1].forEach((side) => {
          const hx = Math.round((side < 0 ? x0 - 2 : x0 + PW) + side * o + shake), hy = Math.round(y0 + 1 + d);
          for (let y = hy + 3; y < g.bottom; y++) g.rect(hx + side * Math.round((y - hy - 3) * 0.12), y, 2, 1, SLEEVE);
          g.rect(hx, hy, 2, 3, hand);
          if (grip) g.rect(side < 0 ? hx + 1 : hx - 1, hy - 1, 2, 1, hand);
          if (grip && this.p > 0.35) g.text("!", hx + 1 + side * 3, hy - 4, { size: 4, color: "#c0402a", a: Math.min(1, (this.p - 0.35) * 3) });
        });
      }

      // what you've been carrying, rising off it
      const wc = g.mix("#c9c2b8", "#7a7268", rv);
      for (const w of this.words) g.text(w.w, x0 + 4 + w.u * (PW - 8), y0 - 3 - w.y, { size: 3, color: wc, a: w.a * 0.9 });
      // steam, while it's in your hands
      if (grip && Math.random() < 1 / 60 * (2 + this.p * 8)) this.steam.push({ u: Math.random(), y: 0, a: 1 });
      this.steam.forEach((s) => { s.y += 0.3; s.a -= 0.02; });
      this.steam = this.steam.filter((s) => s.a > 0);
      for (const s of this.steam) g.rect(x0 + 2 + s.u * (PW - 4) + Math.sin(s.y * 0.5 + s.u * 6), py - 1 - s.y, 1, 1, "#b8b0a4", s.a * 0.5);
    },
  });
})();
