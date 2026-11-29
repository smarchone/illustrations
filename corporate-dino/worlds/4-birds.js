// World 4 · Birds: a flock flies over you as a child. With every regret one bird leaves. One stays to the end.
(function () {
  const { P, clamp } = CD;
  const FLOCK = 9;
  CD.world({
    id: "birds", name: "Birds", note: `a flock of ${FLOCK} over your childhood; one leaves with every regret; one stays`,
    behind(e) {
      const c = e.ctx, left = Math.max(1, Math.round(FLOCK - e.regrets * ((FLOCK - 1) / CD.EVENTS.length)));
      c.fillStyle = "#4a4642";
      for (let i = 0; i < FLOCK; i++) {
        const going = i >= left, away = going ? clamp(e.regrets * ((FLOCK - 1) / CD.EVENTS.length) - (FLOCK - 1 - i), 0, 1) : 0;
        if (away >= 1) continue;
        const bx = e.W * 0.35 + ((i * 37) % 120) - 60 + Math.sin(e.T * 0.7 + i) * 18 + away * e.W, by = 30 + ((i * 23) % 40) + Math.cos(e.T * 0.9 + i) * 5 - away * 30;
        const up = Math.floor(e.T * 4 + i) % 2;
        c.globalAlpha = 0.75 * (1 - away);
        c.fillRect(Math.round(bx), Math.round(by), P, P); // body
        c.fillRect(Math.round(bx - 2 * P), Math.round(by - (up ? P : -P * 0)), 2 * P, 2);
        c.fillRect(Math.round(bx + P), Math.round(by - (up ? P : -P * 0)), 2 * P, 2);
      }
      c.globalAlpha = 1;
    },
  });
})();
