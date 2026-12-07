// Letting Go · sound. All synthesized with Web Audio; no files. Starts only after a key or tap.
// Pressure plays as a heartbeat that quickens and a thin tone that rises; the reaper brings a drone.
(function () {
  const LG = (window.LG = window.LG || {});
  let ac = null, master = null, muted = false, whine = null, whineG = null, drone = null;
  let p = 0, nextBeat = 0;

  function tone(freq, t, dur, type, gain, to) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  // the heartbeat: lub-dub, 62 bpm calm → ~150 at the edge
  function beat() {
    if (!ac || p < 0.04) { if (ac) nextBeat = ac.currentTime + 0.1; return; }
    const ahead = ac.currentTime + 0.12;
    while (nextBeat < ahead) {
      const v = 0.18 * Math.min(1, p * 1.4);
      tone(80, nextBeat, 0.16, "sine", v, 42);
      tone(70, nextBeat + 0.2, 0.14, "sine", v * 0.7, 40);
      nextBeat += 60 / (62 + p * 90);
    }
  }

  function label() { button.textContent = !ac || ac.state !== "running" ? "♪ tap for sound" : muted ? "♪ off" : "♪ on"; }

  const audio = {
    start() {
      const ua = navigator.userActivation;
      if (ua && !ua.hasBeenActive) return;
      if (ac) { if (ac.state === "suspended") ac.resume().then(label); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(ac.destination);
      whine = ac.createOscillator(); whineG = ac.createGain();
      whine.type = "sine"; whine.frequency.value = 520; whineG.gain.value = 0;
      whine.connect(whineG).connect(master); whine.start();
      nextBeat = ac.currentTime + 0.1;
      setInterval(beat, 25);
      ac.onstatechange = label;
      label();
    },
    // 0..1; 0 is quiet
    pressure(x) {
      p = x;
      if (!ac) return;
      const t = ac.currentTime;
      whineG.gain.setTargetAtTime(x * x * 0.014, t, 0.25);
      whine.frequency.setTargetAtTime(520 + x * 420, t, 0.3);
    },
    blip() { if (ac) tone(660 + Math.random() * 120, ac.currentTime, 0.04, "square", 0.022); },
    tick() { if (ac) tone(1200 + Math.random() * 300, ac.currentTime, 0.03, "square", 0.02); },
    send() { if (ac) tone(500, ac.currentTime, 0.12, "triangle", 0.05, 1100); },
    thud() { if (ac) tone(120, ac.currentTime, 0.18, "triangle", 0.12, 50); },
    crash() {
      if (!ac) return;
      for (let i = 0; i < 6; i++) tone(1800 + Math.random() * 2400, ac.currentTime + i * 0.025, 0.08, "square", 0.025);
    },
    laugh() {
      if (!ac) return;
      const t = ac.currentTime, f = 500 + Math.random() * 300;
      for (let i = 0; i < 3; i++) tone(f - i * 40, t + i * 0.11, 0.07, "triangle", 0.03);
    },
    // one thing put away: a soft note that climbs a pentatonic step each time
    put(i) {
      if (!ac) return;
      const f = [392, 440, 523.3, 587.3, 659.3, 784, 880][Math.min(6, i)];
      tone(f, ac.currentTime, 1.2, "triangle", 0.045);
    },
    // a hot pan: a short burst of filtered noise; v 0..1
    hiss(v = 0.5, dur = 0.35) {
      if (!ac) return;
      const t = ac.currentTime, n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = buf; f.type = "highpass"; f.frequency.value = 3200;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035 * v, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g).connect(master); src.start(t);
    },
    clink() { if (ac) { tone(1568, ac.currentTime, 0.25, "triangle", 0.04); tone(2093, ac.currentTime + 0.02, 0.2, "sine", 0.02); } },
    // relief: a slow open chord, C E G C
    chord() {
      if (!ac) return;
      const t = ac.currentTime;
      [261.6, 329.6, 392, 523.3].forEach((f, i) => tone(f, t + i * 0.18, 2.6, "triangle", 0.04));
    },
    drone(on) {
      if (!ac) return;
      const t = ac.currentTime;
      if (on && !drone) {
        const g = ac.createGain(), f = ac.createBiquadFilter(), lfo = ac.createOscillator(), lg = ac.createGain();
        f.type = "lowpass"; f.frequency.value = 320;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.06, t + 3);
        const oscs = [55, 55.4, 82.4].map((fr) => {
          const o = ac.createOscillator();
          o.type = "sawtooth"; o.frequency.value = fr;
          o.connect(f); o.start(t);
          return o;
        });
        lfo.frequency.value = 0.12; lg.gain.value = 120;
        lfo.connect(lg).connect(f.frequency); lfo.start(t);
        f.connect(g).connect(master);
        drone = { g, oscs: [...oscs, lfo] };
      }
      if (!on && drone) {
        const d = drone; drone = null;
        d.g.gain.cancelScheduledValues(t);
        d.g.gain.setValueAtTime(d.g.gain.value, t);
        d.g.gain.linearRampToValueAtTime(0, t + 2.5);
        d.oscs.forEach((o) => o.stop(t + 2.6));
      }
    },
  };
  LG.audio = audio;

  const button = document.createElement("button");
  button.className = "mute";
  button.textContent = "♪ tap for sound";
  button.addEventListener("pointerdown", (e) => e.stopPropagation());
  button.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!ac || ac.state !== "running") { muted = false; audio.start(); }
    else muted = !muted;
    if (master) master.gain.value = muted ? 0 : 1;
    label();
    button.blur();
  });
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(button));

  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  const unlock = () => {
    if (!ac) return;
    const done = () => ["touchend", "click", "keydown"].forEach((t) => removeEventListener(t, unlock, true));
    if (ac.state === "running") return done();
    ac.resume().then(() => { if (ac.state === "running") done(); }, () => {});
  };
  ["touchend", "click", "keydown"].forEach((t) => addEventListener(t, unlock, true));
})();
