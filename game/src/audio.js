// audio.js — every sound is synthesized with WebAudio; no audio files.
// A soft marimba-ish pluck for finds, a dull thud for misclicks, a
// shimmering arpeggio for hints and level clears.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type, gain, slideTo) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Rising pluck; pitch climbs with the current streak so chains feel earned.
export function playFind(streak) {
  const base = 523.25 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.32, 'sine', 0.22);
  tone(base * 2, 0.02, 0.2, 'triangle', 0.08);
  tone(base * 1.5, 0.07, 0.26, 'sine', 0.12);
}

export function playMiss() {
  tone(150, 0, 0.22, 'square', 0.07, 90);
  tone(75, 0, 0.26, 'sine', 0.16, 55);
}

export function playHint() {
  [880, 1174.66, 1567.98].forEach((f, i) => tone(f, i * 0.09, 0.4, 'sine', 0.1));
}

export function playClear() {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
    tone(f, i * 0.11, 0.55, 'triangle', 0.16);
    tone(f / 2, i * 0.11, 0.5, 'sine', 0.07);
  });
}

export function playTick() { tone(1046.5, 0, 0.07, 'sine', 0.06); }
export function playClick() { tone(660, 0, 0.09, 'triangle', 0.1); }
