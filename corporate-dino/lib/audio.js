// Corporate Dino · sound. Everything is synthesized with Web Audio; no files.
// Browsers allow sound only after a key or tap, so start() is called from the first gesture.
(function () {
  const CD = (window.CD = window.CD || {});
  let ac = null, master = null, muted = false, timer = null, drone = null;
  let bpm = 80, step = 0, nextAt = 0, playing = false, wanted = false;

  // C major pentatonic, gentle and a little hopeful; 16 eighth-notes per loop (0 = rest)
  const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const LEAD = [72, 0, 76, 79, 0, 76, 74, 0, 72, 0, 74, 76, 79, 0, 81, 79];
  const BASS = [48, 0, 48, 0, 43, 0, 43, 0, 45, 0, 45, 0, 41, 0, 43, 0];

  function tone(freq, t, dur, type, gain) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function schedule() {
    const ahead = ac.currentTime + 0.12;
    while (playing && nextAt < ahead) {
      const len = 60 / bpm / 2, i = step % 16;
      if (LEAD[i]) tone(N(LEAD[i]), nextAt, len * 0.9, "square", 0.035);
      if (BASS[i]) tone(N(BASS[i]), nextAt, len * 1.8, "triangle", 0.07);
      nextAt += len;
      step++;
    }
  }

  // the corner button says what is true: sound waiting for a gesture, on, or off
  function label() { button.textContent = !ac || ac.state !== "running" ? "♪ tap for sound" : muted ? "♪ off" : "♪ on"; }
  const audio = {
    start() {
      // before the page has had a real gesture, touching audio only earns a console warning; wait
      const ua = navigator.userActivation;
      if (ua && !ua.hasBeenActive) return;
      if (ac) { if (ac.state === "suspended") ac.resume().then(label); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(ac.destination);
      label();
      ac.onstatechange = label;
      if (wanted) audio.music(true);
    },
    running: () => !!ac && ac.state === "running",
    music(on) { // remembers the wish; plays once sound is allowed
      wanted = on;
      if (!ac) return;
      if (on && !playing) { playing = true; nextAt = ac.currentTime + 0.05; timer = setInterval(schedule, 25); }
      if (!on && playing) { playing = false; clearInterval(timer); }
    },
    // run speed (px/s) → tempo: 90 px/s ≈ 80 bpm, 420 px/s ≈ 160 bpm
    setSpeed(px) { bpm = 80 + Math.max(0, Math.min(1, (px - 90) / 330)) * 80; },
    blip() { // one typed letter, late-90s RPG text box
      if (!ac) return;
      tone(660 + Math.random() * 120, ac.currentTime, 0.04, "square", 0.025);
    },
    drone(on) {
      if (!ac) return;
      const t = ac.currentTime;
      if (on && !drone) {
        const g = ac.createGain(), f = ac.createBiquadFilter(), lfo = ac.createOscillator(), lg = ac.createGain();
        f.type = "lowpass"; f.frequency.value = 320;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.06, t + 4);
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
        d.g.gain.linearRampToValueAtTime(0, t + 3);
        d.oscs.forEach((o) => o.stop(t + 3.1));
      }
    },
  };
  CD.audio = audio;

  // the mute toggle, bottom right; clicking it also counts as the first gesture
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

  // iOS: play through the ringer/silent switch like a game, not like a notification
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}

  // On touch screens pointerdown doesn't unlock sound; the finger lifting (touchend/click) does.
  // So keep retrying on those until the context is actually running.
  const unlock = () => {
    if (!ac) return; // nothing asked for sound yet
    const done = () => ["touchend", "click", "keydown"].forEach((t) => removeEventListener(t, unlock, true));
    if (ac.state === "running") return done();
    ac.resume().then(() => { if (ac.state === "running") done(); }, () => {});
  };
  ["touchend", "click", "keydown"].forEach((t) => addEventListener(t, unlock, true));
})();
