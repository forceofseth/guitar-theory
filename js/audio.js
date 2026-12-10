// Tiny plucked-string synth using the Web Audio API.
let ctx = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

const freq = midi => 440 * Math.pow(2, (midi - 69) / 12);

function pluck(midi, when, dur = 1.6, gain = 0.22) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + when;
  const out = c.createGain();
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(6000, freq(midi) * 8), t);
  filter.frequency.exponentialRampToValueAtTime(Math.max(300, freq(midi) * 1.5), t + dur * 0.6);
  filter.connect(out);
  out.connect(c.destination);
  [[1, 'triangle', 1], [2, 'sine', 0.35], [3, 'sine', 0.12]].forEach(([h, type, amp]) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq(midi) * h;
    g.gain.value = amp;
    o.connect(g);
    g.connect(filter);
    o.start(t);
    o.stop(t + dur + 0.05);
  });
}

export function playNote(midi) {
  pluck(midi, 0);
}

// Play notes one after the other
export function playMelody(midis, gap = 0.38) {
  midis.forEach((m, i) => pluck(m, i * gap, 1.2));
}

// Strum (slightly spread) then hold
export function playChord(midis) {
  midis.forEach((m, i) => pluck(m, i * 0.035, 2.2, 0.16));
}

// Interval: melodic then harmonic
export function playInterval(a, b) {
  pluck(a, 0, 1.1);
  pluck(b, 0.6, 1.1);
  pluck(a, 1.35, 1.6, 0.16);
  pluck(b, 1.35, 1.6, 0.16);
}
