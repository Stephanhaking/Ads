// Deterministic helpers: maths, easing, springs, seeded random, per-frame context (ids + defs).
export const f = (n) => (+n).toFixed(2);
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const easeInOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const easeIn = (x) => Math.pow(clamp(x), 3);
// seeded random in [0,1): same (seed, i) -> same value on every render (Remotion random(seed) equivalent)
export const rand = (seed, i = 0) => { let t = (Math.imul((seed | 0) ^ 0x9e3779b9, 2654435761) + Math.imul(i | 0, 1597334677)) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// damped spring 0 -> 1 (mass 1, stiffness 140, damping 12): slight overshoot for emphasis beats
export const spring = (t, k = 140, c = 12) => { if (t <= 0) return 0; const w0 = Math.sqrt(k), z = c / (2 * w0), wd = w0 * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t)); };
// per-frame context: unique ids and collected defs; camera zoom (to convert screen px into world units)
export const CTX = { n: 0, defs: [], z: 1, t: 0, fps: 30 };
export const newFrame = (t) => { CTX.n = 0; CTX.defs = []; CTX.z = 1; CTX.t = t; };
export const uid = (p = 'u') => `${p}${++CTX.n}`;
export const def = (s) => { CTX.defs.push(s); };
export const px = (n) => n / CTX.z; // screen pixels -> world units at the current camera zoom
// blink: seeded intervals of 2.5–4 s, a 3-frame close/open on the eyelid. Returns lid closure 0..1
export const blink = (t, seed) => { let at = 0.6 + rand(seed, 0) * 1.5, i = 1;
  while (at < t - 0.2) { at += 2.5 + rand(seed, i++) * 1.5; }
  const fr = Math.round((t - at) * 30); return fr === 0 ? 0.6 : fr === 1 ? 1 : fr === 2 ? 0.5 : 0; };
// idle breathing: scaleY 1 -> 1.012 anchored at the feet, ~0.9 Hz, phase-offset per character
export const breath = (t, seed) => 1 + 0.006 * (1 - Math.cos(2 * Math.PI * 0.9 * t + rand(seed, 99) * 6.28));
