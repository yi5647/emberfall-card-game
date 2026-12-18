// Emberfall — synthesized WebAudio sound. No audio assets.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }

function tone(freq, dur = 0.12, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur = 0.15, vol = 0.1, delay = 0, freq = 1200) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  click: () => tone(660, 0.05, 'triangle', 0.06),
  card: () => { noise(0.08, 0.05, 0, 2400); tone(520, 0.07, 'triangle', 0.05, 780); },
  hit: () => { noise(0.12, 0.14, 0, 900); tone(160, 0.14, 'square', 0.07, 70); },
  bigHit: () => { noise(0.22, 0.18, 0, 600); tone(110, 0.25, 'square', 0.1, 45); },
  hurt: () => { tone(220, 0.18, 'sawtooth', 0.08, 110); noise(0.1, 0.08, 0, 500); },
  ward: () => { tone(392, 0.14, 'sine', 0.09); tone(587, 0.18, 'sine', 0.07, null, 0.05); },
  heal: () => [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'sine', 0.07, null, i * 0.07)),
  buff: () => tone(330, 0.16, 'triangle', 0.09, 660),
  debuff: () => tone(440, 0.2, 'triangle', 0.08, 220),
  burn: () => noise(0.25, 0.1, 0, 1800),
  potion: () => { tone(880, 0.1, 'sine', 0.08, 1320); noise(0.12, 0.05, 0.05, 3000); },
  draw: () => noise(0.06, 0.04, 0, 2800),
  error: () => tone(160, 0.12, 'square', 0.06, 130),
  victory: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.1, null, i * 0.12)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, null, i * 0.16)),
  relic: () => [784, 988, 1175].forEach((f, i) => tone(f, 0.2, 'sine', 0.08, null, i * 0.08)),
};
