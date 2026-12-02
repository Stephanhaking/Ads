// Fluid-scene engine (from the Killer chapter VI pilot): continuous scenes instead of one image per sentence.
//   const E = fluidEngine({ words, speak, visemes, seeds })      // timeline/words.json, story/speak.json, {clipId: cues}
//   E.at('phrase')               -> film time (s) of the first word of the phrase (after an optional `from`)
//   E.track(t, keys, curve)      -> keyed values [[t0, value, dur]], numbers/arrays/objects, default curve = act
//   E.arms(t, keys)              -> 2.5D arm3 pair with overlapping action (elbow/inward lag 2 frames)
//   E.gaze(t, keys, seed)        -> eyes lead (3 f), head follows (~0.35 s), hair bends, blink on big turns
//   E.mouth(who, t)              -> Rhubarb viseme ('vA'…'vX') while `who` speaks, 1 frame early; null otherwise
//   E.walkX(t, keys)             -> { x, walk: {lift, bob, tilt} } stepping while x moves
//   E.camera(t, setups)          -> camera of the active setup [[t0, (u) => camAt(...)]], eased inside, handheld drift
//   E.dissolve / dip             -> transition helpers (opacity of the incoming image)
import { camAt } from '../../enemy-baby/src/base.mjs';
import { clamp, easeInOut, blink } from './lib/util.mjs';
export const sm = (x) => easeInOut(clamp(x));
export const back = (x, c = 1.25) => { x = clamp(x); const c3 = c + 1; return 1 + c3 * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
export const act = (u) => u <= 0 ? 0 : u < 0.2 ? -0.07 * Math.sin(Math.PI * u / 0.2) : back((u - 0.2) / 0.8);         // anticipation + overshoot + settle
export const mix = (a, b, k) => typeof a === 'number' ? a + (b - a) * k : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : Object.fromEntries(Object.keys({ ...a, ...b }).map((q) => [q, mix(a[q] ?? 0, b[q] ?? 0, k)]));
export const R0 = { fwd: 0.12, out: 0.06, elbow: 0.25, inward: 0 };
export const POSE = {   // 2.5D arm poses (one arm); combine as [left, right]
  rest: R0, chest: { fwd: 0.35, out: 0.02, elbow: 2.2, inward: 1.3 }, face: { fwd: 0.9, out: 0.05, elbow: 2.5, inward: 0.9 },
  open: { fwd: 0.55, out: 0.45, elbow: 1.1 }, raise: { fwd: 2.5, out: 0.35, elbow: 0.5 }, reachUp: { fwd: 2.75, out: 0.15, elbow: 0.2 },
  point: { fwd: 0.5, out: 1.25, elbow: 0.15 }, pointCam: { fwd: 1.45, out: 0.25, elbow: 0.08, inward: 0.2 }, reach: { fwd: 1.1, out: 0.12, elbow: 0.35, inward: 0.2 },
  hold: { fwd: 0.55, out: 0.15, elbow: 1.05, inward: 0.6 }, crossed: { fwd: 0.5, out: 0.05, elbow: 2.0, inward: 1.2 }, phone: { fwd: 0.55, out: 0.12, elbow: 1.35, inward: 0.6 },
  hip: { fwd: -0.1, out: 0.5, elbow: 1.6, inward: -0.6 }, beat: { fwd: 0.85, out: 0.35, elbow: 0.95 }, cradle: { fwd: 0.6, out: 0.1, elbow: 1.75, inward: 1.0 } };
export function fluidEngine({ words, speak = [], visemes = {}, offset = 0 }) {
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '');
  const at = (phrase, from = -1e9) => { const p = norm(phrase).split(' ').filter(Boolean);
    for (let i = 0; i < words.length; i++) { if (words[i].start < from) continue; let ok = true; for (let j = 0; j < p.length; j++) if (norm(words[i + j]?.word || '') !== p[j]) { ok = false; break; } if (ok) return words[i].start - offset; }
    throw new Error('word not found: ' + phrase); };
  const track = (t, keys, curve = act) => { let v = keys[0][1]; for (let i = 1; i < keys.length; i++) { const [ts, val, d = 0.5] = keys[i]; if (t < ts) break; v = mix(v, val, curve((t - ts) / d)); } return v; };
  const arms = (t, keys) => { const s = track(t, keys), e = track(t - 2 / 30, keys); return s.map((q, i) => ({ fwd: q.fwd, out: q.out, elbow: e[i].elbow, inward: e[i].inward ?? 0 })); };
  const gaze = (t, keys, seed) => { const eye = track(t, keys, (u) => sm(u * 5)), head = track(t - 0.12, keys, (u) => sm(u * 1.4)), prev = track(t - 0.16, keys, (u) => sm(u * 1.4));
    let bl = blink(t, seed); for (const [ts, v] of keys.slice(1)) { const d = t - ts, big = Math.abs(v[0] - track(ts - 0.01, keys)[0]) > 0.5; if (big && d >= 0 && d < 0.1) bl = Math.max(bl, d < 0.033 ? 0.6 : d < 0.066 ? 1 : 0.5); }
    return { look: eye, headLag: [head[0] * 9, head[1] * 6], hairLag: [-(head[0] - prev[0]) * 60, 0], tilt: head[0] * 0.025, blink: bl }; };
  const mouth = (who, t) => { const g = t + offset + 1 / 30, s = speak.find((x) => x.who === who && g >= x.start && g < x.end); if (!s) return null; const cues = visemes[s.id];
    if (!cues) { const i = Math.floor((g - s.start) * 30), lv = s.env[i] || 0; return lv > 0.5 ? 'vD' : lv > 0.22 ? 'vC' : lv > 0.08 ? 'vB' : 'vX'; }
    const c = cues.find((q) => g - s.start >= q.start && g - s.start < q.end); return c ? 'v' + c.value : 'vX'; };
  const speaking = (t) => { const g = t + offset; const s = speak.find((x) => g >= x.start && g < x.end); return s ? s.who : null; };
  const walkX = (t, keys) => { const x = track(t, keys, sm), x2 = track(t + 1 / 30, keys, sm), on = clamp(Math.abs(x2 - x) * 30 / 60), p = t * 9;
    return { x, walk: { lift: [on * 0.3 * Math.max(0, Math.sin(p)), on * 0.3 * Math.max(0, -Math.sin(p))], bob: on * 6 * Math.abs(Math.sin(p)), tilt: on * 0.02 * Math.sin(p) } }; };
  const hand = (t) => ({ sx: 2.2 * Math.sin(t * 0.9) + 1.1 * Math.sin(t * 2.3), sy: 1.6 * Math.sin(t * 0.7 + 1) });
  const camera = (t, setups) => { let i = 0; while (i < setups.length - 1 && t >= setups[i + 1][0]) i++; const c = setups[i][1](t - setups[i][0], setups[i + 1] ? setups[i + 1][0] - setups[i][0] : 5); return { ...c, ...hand(t), cut: setups[i][0], idx: i }; };
  return { at, track, arms, gaze, mouth, speaking, walkX, camera, sm, act, mix, POSE, R0 }; }
export { camAt };
