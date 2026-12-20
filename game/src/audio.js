// Aurora Post — Night Mail Run: every sound is generated with WebAudio.
// Engine hum, ring chimes, flare pops, dock bells and warden drones.

let ctx = null, engineOsc = null, engineGain = null, muted = false;

export function setMuted(value) {
  muted = value;
  if (engineGain && ctx) engineGain.gain.setTargetAtTime(muted ? 0 : 0.035, ctx.currentTime, 0.1);
}
export function isMuted() { return muted; }

export function ensureAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  engineOsc = ctx.createOscillator(); engineOsc.type = "sawtooth"; engineOsc.frequency.value = 82;
  const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 320;
  engineGain = ctx.createGain(); engineGain.gain.value = muted ? 0 : 0.035;
  engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
  engineOsc.start();
  return ctx;
}

export function setEnginePitch(speed, boosting) {
  if (!ctx || !engineOsc) return;
  engineOsc.frequency.setTargetAtTime(62 + speed * 0.42 + (boosting ? 26 : 0), ctx.currentTime, 0.12);
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type || "sine"; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  g.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur + 0.02);
}

function noiseBurst(dur, vol, lowpass) {
  if (!ctx || muted) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = lowpass || 900;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(filter).connect(g).connect(ctx.destination); src.start();
}

export const sfx = {
  ring(combo) { tone(880 + combo * 60, 0.22, "sine", 0.14); tone(1320 + combo * 60, 0.3, "triangle", 0.08); },
  pickup() { tone(660, 0.14, "triangle", 0.12, 990); },
  postmark() { [784, 988, 1175].forEach((f, i) => setTimeout(() => tone(f, 0.25, "sine", 0.12), i * 70)); },
  flare() { noiseBurst(0.16, 0.16, 2400); tone(420, 0.18, "square", 0.05, 140); },
  hit() { noiseBurst(0.3, 0.28, 500); tone(110, 0.3, "sawtooth", 0.14, 55); },
  roll() { noiseBurst(0.4, 0.1, 1400); },
  updraft() { tone(392, 0.7, "sine", 0.1, 1175); },
  bell() { tone(1046, 0.9, "sine", 0.14); tone(1568, 0.7, "sine", 0.06); },
  warden() { tone(98, 1.4, "sawtooth", 0.13, 73); tone(147, 1.4, "triangle", 0.1, 110); },
  buy() { tone(988, 0.16, "triangle", 0.12); setTimeout(() => tone(1319, 0.22, "triangle", 0.12), 80); },
  ui() { tone(587, 0.1, "triangle", 0.08); },
};
