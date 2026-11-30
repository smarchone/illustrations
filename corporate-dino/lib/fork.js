// Corporate Dino · the fork: at each skipped event, a parallel world splits off above the road
// and shows another you who stayed. The main life still runs past; the bag still grows.
// CD.fork(band) → update(d, time). Timing is in distance, so scrolling back rewinds it too.
(function () {
  const CD = (window.CD = window.CD || {});
  const P = CD.P;
  const FH = 96; // fork height, css px
  // what the other you did; `at` is where they stand in the scene (art px; the empty seat when there is one)
  const STAYED = {
    friends: { text: "another you took the summer", at: -10 },
    wedding: { text: "another you danced at the wedding", at: -10 },
    lisbon:  { text: "another you lived a year in Lisbon", at: -10 },
    recital: { text: "another you was in the front row", at: 13 },
    dinner:  { text: "another you came home for dinner", at: 12 },
    cake:    { text: "another you was there for Dad's 80th", at: -10 },
    kite:    { text: "another you watched them grow up", at: -10 },
  };
  const OPEN = 0, CLOSE = 0.5; // stage fractions after the event: open on passing it, close half a stage later
  const SHIRT = { j: "#6f8fa8", t: "#6f8fa8" }; // off the suit

  // the event the fork is showing at distance d, or null
  function active(d) {
    for (const e of CD.EVENTS) {
      const s = CD.stageAt(e.d), L = s.d1 - s.d0;
      if (d >= e.d + OPEN * L && d < e.d + CLOSE * L) return { e, s };
    }
    return null;
  }

  function draw(ctx, W, H, d, time, { e, s }) {
    const t = (d - e.d) / s.speed; // seconds since the fork, in this life's clock
    const age = CD.ageAt(e.d), gy = H - 14;
    const sky = CD.skyAt(age).map((v) => Math.min(255, v + 4));
    ctx.fillStyle = `rgb(${sky.join(",")})`;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.45; // a few quiet trees, slowing to a stop as you arrive
    const drift = Math.min(t, 1.4) * 40;
    for (let i = 0; i < 6; i++) CD.PROP.tree(ctx, ((i * 173 + 40 - drift) % (W + 60) + W + 60) % (W + 60) - 30, gy, { k: i % 3 });
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#8a847c";
    ctx.fillRect(0, gy, W, 2);

    const sx = Math.round(W * 0.56), st = STAYED[e.scene];
    CD.SCENE[e.scene](ctx, sx, gy);
    const stop = sx + st.at * P, arrive = Math.min(1, t / 1.3);
    const hx = Math.round(CD.lerp(-30, stop, 1 - Math.pow(1 - arrive, 2)));
    const rows = CD.SPR[s.sprite === "gray" ? "gray" : "suit"];
    const walking = arrive < 1, frame = walking ? Math.floor(t * 8) % 2 : 0;
    const hop = !walking && (t % 1.6) < 0.25 ? P : 0; // a little hop now and then: glad to be here
    CD.drawSprite(ctx, rows[frame], hx, gy - hop, SHIRT);

    if (!walking) { // hearts rising from the scene
      for (let i = 0; i < 4; i++) {
        const k = ((t - 1.3) * 0.45 + i / 4) % 1;
        if (k < 0) continue;
        const x = sx + 10 + Math.sin(k * 6 + i * 2) * 8 + i * 6, y = gy - 36 - k * 40;
        ctx.globalAlpha = 0.8 * (1 - k);
        ctx.fillStyle = "#c0504a";
        ctx.fillRect(Math.round(x), Math.round(y), 2, 2); ctx.fillRect(Math.round(x) + 3, Math.round(y), 2, 2);
        ctx.fillRect(Math.round(x), Math.round(y) + 2, 5, 2); ctx.fillRect(Math.round(x) + 1, Math.round(y) + 4, 3, 1);
      }
      ctx.globalAlpha = 1;
    }
    // the sparkle, all of it: nothing on this one's back
    const SP = [[-3, 2], [10, 4], [-2, 10], [11, 11], [4, -3], [12, -1]];
    ctx.fillStyle = "#e3a21a";
    SP.forEach(([px, py], i) => {
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(time * 2.2 + i * 1.7));
      ctx.fillRect(Math.round(hx + px * P), Math.round(gy - hop - rows[0].length * P + py * P), P, P);
    });
    ctx.globalAlpha = 1;

    ctx.font = "11px ui-monospace, Menlo, Consolas, monospace";
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillStyle = "#6f6a62";
    ctx.fillText(st.text, 12, 9);
  }

  CD.fork = function (band) {
    const lane = document.createElement("div");
    lane.className = "lane";
    band.parentNode.insertBefore(lane, band);
    lane.appendChild(band);
    const cv = document.createElement("canvas");
    cv.className = "fork";
    lane.prepend(cv);
    const ctx = cv.getContext("2d");
    let W = 0, shown = null, keep = 0;
    function resize() {
      const dpr = window.devicePixelRatio || 1;
      W = band.clientWidth;
      cv.width = W * dpr; cv.height = FH * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    }
    resize();
    addEventListener("resize", resize);
    return function update(d, time) {
      const a = active(d);
      cv.classList.toggle("open", !!a);
      if (a) { shown = a; keep = time + 0.8; } // keep drawing the last one while it closes
      if (shown && (a || time < keep)) draw(ctx, W, FH, a ? d : Math.max(d, shown.e.d), time, shown);
    };
  };
})();
