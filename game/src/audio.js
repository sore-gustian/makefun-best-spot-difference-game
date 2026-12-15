// audio.js — every sound is synthesized with WebAudio: soft chimes for a
// find, a low buzz for a miss, a sparkle for a hint, a small fanfare when a
// postcard is finished. No audio files, nothing loaded.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16, slideTo = null) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export function sfxClick() { tone(660, 0, 0.07, 'triangle', 0.08); }

export function sfxFound(streak = 0) {
  const base = 784 * Math.pow(1.059, Math.min(streak, 6));
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.335, 0.07, 0.26, 'sine', 0.16);
  tone(base * 2, 0.14, 0.34, 'sine', 0.1);
}

export function sfxMiss() {
  tone(196, 0, 0.22, 'sawtooth', 0.07, 147);
  tone(98, 0, 0.22, 'triangle', 0.1, 82);
}

export function sfxHint() {
  for (let i = 0; i < 5; i++) tone(1180 + i * 180, i * 0.055, 0.18, 'sine', 0.07);
}

export function sfxLevelDone() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.16));
  tone(1319, 0.46, 0.6, 'sine', 0.12);
}

export function sfxWin() {
  [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * 0.13, 0.5, 'triangle', 0.15));
}
