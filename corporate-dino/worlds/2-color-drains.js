// World 2 · Color drains: every regret takes some color out of the whole world.
(function () {
  const MAX_DRAIN = 0.95; // how gray the world is after the last regret
  CD.world({
    id: "color-drains", name: "Color drains", note: `each regret takes color out of the world (up to ${MAX_DRAIN * 100}%)`,
    after(e) {
      const k = (e.regrets / CD.EVENTS.length) * MAX_DRAIN;
      if (k <= 0) return;
      const c = e.ctx;
      c.save();
      c.globalCompositeOperation = "saturation";
      c.globalAlpha = k;
      c.fillStyle = "hsl(0, 0%, 50%)";
      c.fillRect(0, 0, e.W, e.H);
      c.restore();
    },
  });
})();
