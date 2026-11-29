// World 3 · Seasons: a life as one year. Spring blossoms as a child, summer green when young,
// autumn through the career (leaves fall), winter in retirement (snow).
(function () {
  const { clamp, lerp } = CD;
  // [from age, season]
  const SEASON = (age) => (age < 17 ? "spring" : age < 30 ? "summer" : age < 62 ? "autumn" : "winter");
  const CROWN = { spring: "#e7a9b9", summer: "#6f9c5b", autumn: "#c9783a", winter: "#e6e6ec" };
  const FALL = { spring: ["#f2c4d0", 14], summer: [null, 0], autumn: ["#c9783a", 22], winter: ["#f4f4f8", 60] }; // particle color, count
  const TINT = { spring: [255, 236, 240], summer: [236, 244, 236], autumn: [246, 228, 206], winter: [226, 230, 238] };
  let season = "spring", age = 0;
  CD.world({
    id: "seasons", name: "Seasons", note: "a life as one year: blossoms, green, falling leaves, snow",
    sky(e) {
      season = SEASON(e.age); age = e.age;
      const t = TINT[season];
      e.ctx.fillStyle = `rgb(${e.sky.map((v, i) => Math.round(lerp(v, t[i], 0.6))).join(",")})`;
      e.ctx.fillRect(0, 0, e.W, e.H);
    },
    propColor: (c) => (c === "#7f9c6b" ? CROWN[season] : c),
    after(e) {
      const [col, n] = FALL[season];
      if (!col) return;
      const c = e.ctx, snow = season === "winter";
      c.fillStyle = col;
      for (let i = 0; i < n; i++) {
        const sp = snow ? 26 + (i % 4) * 8 : 30 + (i % 3) * 12;
        const y = (i * 41 + e.T * sp) % (e.gy + 8) - 8, x = (i * 89 + Math.sin(e.T * 1.3 + i) * 12 - (snow ? 0 : e.T * 20)) % e.W;
        c.fillRect(Math.round((x + e.W) % e.W), Math.round(y), snow ? 2 : 3, 2);
      }
      if (snow) { c.fillStyle = "#f4f4f8"; c.fillRect(0, e.gy - 2, e.W, 3); } // snow on the road
    },
  });
})();
