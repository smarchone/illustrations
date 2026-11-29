// Parallel worlds: each file in worlds/ registers one variant of the run.
// A world is { id, name, note, ...hooks } — hooks are documented above CD.drawWorld in lib/world.js.
(function () {
  const CD = (window.CD = window.CD || {});
  CD.worlds = [];
  CD.world = (w) => CD.worlds.push(w);
})();

// Combine registered worlds into one: the first sky/cam wins, layers stack in order, color hooks chain.
CD.compose = (id, name, note, ids) => {
  const ws = ids.map((i) => CD.worlds.find((w) => w.id === i)).filter(Boolean), w = { id, name, note };
  const first = (k) => { const x = ws.find((v) => v[k]); if (x) w[k] = x[k]; };
  ["sky", "cam", "propType"].forEach(first);
  ["behind", "road", "after"].forEach((k) => { const fs = ws.filter((v) => v[k]).map((v) => v[k]); if (fs.length) w[k] = (e) => fs.forEach((f) => f(e)); });
  ["windowColor", "propColor", "text"].forEach((k) => { const fs = ws.filter((v) => v[k]).map((v) => v[k]); if (fs.length) w[k] = (c) => fs.reduce((v, f) => f(v), c); });
  const hv = ws.filter((v) => v.heroVisible); if (hv.length) w.heroVisible = (e) => hv.every((v) => v.heroVisible(e));
  CD.world(w);
};
