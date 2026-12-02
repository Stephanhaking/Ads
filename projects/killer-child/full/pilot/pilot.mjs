// Fluid-animation pilot (30 s of chapter VI): ONE continuous scene instead of one image per sentence.
// - persistent actors (position, pose, gaze carry across cuts); cuts are chosen camera setups, not new drawings
// - acting keyed to the words (timeline/words.json): anticipation -> move -> overshoot -> settle (spring);
//   shoulder leads, elbow +2 frames, wrist +4 frames (overlapping action)
// - eyes lead, head follows (lag), hair follows the head; blinks on head turns; listeners react
// - walk with stepping feet when an actor moves; lip-sync from phonemes (Rhubarb visemes A-H, X)
// - camera: continuous eased moves inside each setup, a slight handheld drift; motion blur on fast moves
import fs from 'fs';
import { figure, baby } from '../../../ifsuperpower/src/characters/figure.mjs';
import { M } from '../../../ifsuperpower/src/style/palette.mjs';
import { OUT } from '../../../ifsuperpower/src/style/lines.mjs';
import { compose, camAt, f, clamp, lerp, easeInOut, blink, breath, rand } from '../../../enemy-baby/src/base.mjs';
import * as W from '../src/world.mjs';
const { C } = W;
const J = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url)));
const WORDS = J('../timeline/words.json').words, SPEAK = J('../story/speak.json');
export const T0 = 299.2, DUR = 30.2;
// ---------- word clock ----------
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '');
const at = (phrase, from = T0 - 1) => { const p = norm(phrase).split(' '); for (let i = 0; i < WORDS.length; i++) { if (WORDS[i].start < from) continue; let ok = true;
  for (let j = 0; j < p.length; j++) if (norm(WORDS[i + j]?.word || '') !== p[j]) { ok = false; break; } if (ok) return WORDS[i].start - T0; } throw new Error('no word ' + phrase); };
const K = { tag: at('already on the tag'), blank: at('For one second'), surprised: at('honestly surprised'), looks: at('Then he looks at Victor'), understands: at('and understands'),
  lifts: at('He lifts it'), b14: at('B-14. Leo'), leo: at("Leo Marsh's"), searched: at('I searched'), apartment: at('apartment.'), office: at('His office.'), kitchen: at("His mother's kitchen."),
  assumed: at('I assumed'), turns: at('He turns slowly'), had: at('You had it'), didnt: at("I didn't know"), says: at('Victor says'), never: at('I never found') };
// ---------- motion curves ----------
const sm = (x) => easeInOut(clamp(x));
const back = (x, c = 1.25) => { x = clamp(x); const c3 = c + 1; return 1 + c3 * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };      // overshoot then settle
const act = (u) => u <= 0 ? 0 : u < 0.2 ? -0.07 * Math.sin(Math.PI * u / 0.2) : back((u - 0.2) / 0.8);                                   // anticipation + overshoot
// keyed track: keys [[tStart, value, dur]]; values are numbers / arrays / {..} of numbers
const mix = (a, b, k) => typeof a === 'number' ? a + (b - a) * k : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : Object.fromEntries(Object.keys({ ...a, ...b }).map((q) => [q, mix(a[q] ?? 0, b[q] ?? 0, k)]));
function track(t, keys, curve = act) { let v = keys[0][1]; for (let i = 1; i < keys.length; i++) { const [ts, val, d = 0.5] = keys[i]; if (t < ts) break; v = mix(v, val, curve((t - ts) / d)); } return v; }
// arms: shoulder at t, elbow/inward at t - 2 f, wrist at t - 4 f
const R0 = { fwd: 0.12, out: 0.06, elbow: 0.25, inward: 0 };
function arms(t, keys) { const s = track(t, keys), e = track(t - 2 / 30, keys);
  return s.map((q, i) => ({ fwd: q.fwd, out: q.out, elbow: e[i].elbow, inward: e[i].inward })); }
// gaze: eyes jump fast (3 frames), head follows over ~0.35 s; hair follows the head; blink when the head turns far
function gaze(t, keys, seed) { const eye = track(t, keys, (u) => sm(u * 5)), head = track(t - 0.12, keys, (u) => sm(u * 1.4)), headPrev = track(t - 0.16, keys, (u) => sm(u * 1.4));
  let bl = blink(t, seed); for (const [ts, v] of keys.slice(1)) { const d = t - ts; if (d >= 0 && d < 0.1) bl = Math.max(bl, d < 0.033 ? 0.6 : d < 0.066 ? 1 : 0.5); }
  return { look: eye, headLag: [head[0] * 9, head[1] * 6], hairLag: [-(head[0] - headPrev[0]) * 60, 0], tilt: head[0] * 0.025, blink: bl }; }
// lip-sync: Rhubarb cues per dialogue clip, shown 1 frame early (animation leads the sound)
const VIS = Object.fromEntries(['d13', 'd14', 'd15', 'd16'].map((d) => [d, J(`./visemes/${d}.json`).mouthCues]));
function mouthFor(who, t) { const g = t + T0 + 1 / 30, s = SPEAK.find((x) => x.who === who && g >= x.start && g < x.end && VIS[x.id]); if (!s) return null;
  const c = VIS[s.id].find((q) => g - s.start >= q.start && g - s.start < q.end); return c ? 'v' + c.value : 'vX'; }
const talking = (who, t) => !!mouthFor(who, t);
// walk: stepping feet (lift), bob, sway while x moves; x eased between keys
function walkX(t, keys) { const x = track(t, keys, sm), x2 = track(t + 1 / 30, keys, sm), sp = Math.abs(x2 - x) * 30, on = clamp(sp / 60), p = t * 9;
  return { x, walk: { lift: [on * 0.3 * Math.max(0, Math.sin(p)), on * 0.3 * Math.max(0, -Math.sin(p))], bob: on * 6 * Math.abs(Math.sin(p)), tilt: on * 0.02 * Math.sin(p) } }; }
// ---------- the actors ----------
const VOSS_X = (t) => walkX(t, [[0, 620], [K.lifts - 0.1, 790, 1.0], [K.turns + 0.2, 760, 0.8]]);
const VIC_X = (t) => walkX(t, [[0, 1340]]);
function vossP(t) { const raise = { fwd: 2.5, out: 0.35, elbow: 0.5, inward: 0 }, beat = (q) => ({ ...q, fwd: q.fwd + 0.25, elbow: q.elbow - 0.25 });
  const pose = arms(t, [[0, [R0, R0]], [K.lifts, [R0, { fwd: 2.75, out: 0.15, elbow: 0.2 }], 0.55], [K.lifts + 0.75, [R0, raise], 0.5],
    [K.searched, [{ fwd: 0.6, out: 0.35, elbow: 1.2 }, raise], 0.4], [K.apartment, [beat({ fwd: 0.6, out: 0.35, elbow: 1.2 }), raise], 0.3], [K.office, [{ fwd: 0.6, out: 0.4, elbow: 1.1 }, raise], 0.3],
    [K.kitchen, [beat({ fwd: 0.6, out: 0.45, elbow: 1.0 }), raise], 0.3], [K.assumed, [{ fwd: 0.3, out: 0.1, elbow: 0.6 }, { fwd: 0.55, out: 0.15, elbow: 1.05, inward: 0.6 }], 0.6],
    [K.had - 0.15, [R0, { fwd: 0.5, out: 1.25, elbow: 0.15 }], 0.45], [K.didnt + 0.4, [R0, { fwd: 0.55, out: 0.15, elbow: 1.05, inward: 0.6 }], 0.7]]);
  const g = gaze(t, [[0, [0.25, 0]], [K.tag - 0.3, [0.75, -0.7]], [K.looks + 0.2, [0.85, 0]], [K.lifts, [0.6, -0.8]], [K.b14 + 0.3, [0.2, -0.5]], [K.leo + 0.4, [0.5, -0.1]],
    [K.searched, [0.2, 0]], [K.kitchen + 0.4, [0.7, 0]], [K.assumed, [0.15, -0.3]], [K.turns, [0.85, 0]]], 4);
  const ex = t < K.blank ? 'focus' : t < K.looks + 0.3 ? 'shock' : t < K.assumed ? 'smug' : t < K.had ? 'focus' : 'angry';
  const take = t > K.blank && t < K.blank + 0.6 ? -0.05 * Math.sin(Math.PI * (t - K.blank) / 0.6) : 0;           // surprise take: squash then release
  const m = mouthFor('voss', t), X = VOSS_X(t);
  return { x: X.x, P: { arm3: pose, ex, ...g, mouth: m || (ex === 'smug' ? 'smirk' : ex === 'shock' ? 'o' : undefined), breath: breath(t, 4), squash: take, hands: ['relaxed', t > K.lifts + 0.5 && t < K.had - 0.15 ? 'fist' : t >= K.had - 0.15 && t < K.didnt + 0.4 ? 'point' : 'relaxed'],
    wrist: [0.06 * Math.sin(t * 1.3), 0.05 * Math.sin(t * 1.1)], lift: X.walk.lift, bob: X.walk.bob, tilt: (g.tilt || 0) + X.walk.tilt + (talking('voss', t) ? 0.012 * Math.sin(t * 5) : 0) } }; }
function vicP(t) { const pose = arms(t, [[0, [R0, { fwd: 2.6, out: 0.2, elbow: 0.3 }]], [0.15, [R0, { fwd: 0.6, out: 0.08, elbow: 1.6, inward: 0.8 }], 1.1],
    [K.understands, [{ fwd: 0.35, out: 0.02, elbow: 2.2, inward: 1.3 }, { fwd: 0.35, out: 0.02, elbow: 2.2, inward: 1.3 }], 0.6], [K.kitchen, [{ fwd: 0.9, out: 0.05, elbow: 2.5, inward: 0.9 }, { fwd: 0.35, out: 0.02, elbow: 2.2, inward: 1.3 }], 0.5],
    [K.turns, [R0, R0], 0.8], [K.didnt, [{ fwd: 0.55, out: 0.45, elbow: 1.1 }, { fwd: 0.55, out: 0.45, elbow: 1.1 }], 0.45], [K.never - 0.1, [{ fwd: 0.3, out: 0.15, elbow: 0.6 }, { fwd: 0.3, out: 0.15, elbow: 0.6 }], 1.0, ], [K.never + 1.2, [R0, R0], 1.2]]);
  const g = gaze(t, [[0, [-0.6, -0.5]], [K.tag + 0.4, [-0.8, 0]], [K.lifts + 0.4, [-0.5, -0.6]], [K.b14 + 0.6, [-0.7, -0.2]], [K.kitchen, [-0.2, 0.3]], [K.turns + 0.3, [-0.8, 0]], [K.never, [-0.2, 0.7]]], 2);
  const ex = t < K.tag ? 'worried' : t < K.didnt ? 'shock' : 'worried', m = mouthFor('victor', t);
  const take = t > K.looks + 0.4 && t < K.looks + 0.9 ? -0.04 * Math.sin(Math.PI * (t - K.looks - 0.4) / 0.5) : 0;
  return { x: VIC_X(t).x, P: { arm3: pose, ex, ...g, mouth: m, breath: breath(t, 2) * (t > K.understands ? 1.002 + 0.002 * Math.sin(t * 9) : 1), squash: take, hands: ['relaxed', 'relaxed'], wrist: [0.05 * Math.sin(t * 1.7), 0.06 * Math.sin(t * 1.4)] } }; }
// ---------- camera: chosen setups; inside a setup the camera eases and drifts (no pops) ----------
const hand = (t) => ({ sx: 2.2 * Math.sin(t * 0.9) + 1.1 * Math.sin(t * 2.3), sy: 1.6 * Math.sin(t * 0.7 + 1) });
function camera(t, vx, cx, kp) { const S = [
    [0, (u) => camAt(lerp(1.12, 1.28, sm(u / (K.blank - 0))), lerp(980, 820, sm(u / K.blank)), 600)],
    [K.blank, (u) => camAt(lerp(2.2, 2.35, sm(u / 4)), vx, 455)],
    [K.looks, (u) => camAt(lerp(1.3, 1.38, sm(u / 2.5)), 1000, 560)],
    [K.lifts - 0.1, (u) => camAt(lerp(1.25, 1.4, sm(u / 1.4)), lerp(vx, vx + 60, sm(u / 1.4)), 520)],
    [K.b14, (u) => camAt(lerp(2.9, 3.1, sm(u / 1.2)), kp[0] - 60, kp[1] + 40)],
    [K.leo, (u) => camAt(lerp(1.9, 2.05, sm(u / 6)), lerp(vx + 40, vx, sm(u / 6)), 450)],
    [K.kitchen, (u) => camAt(lerp(2.3, 2.4, sm(u / 1.3)), cx, 455)],
    [K.assumed, (u) => camAt(lerp(2.0, 2.15, sm(u / 3)), vx + 30, 460)],
    [K.had - 0.3, (u) => camAt(lerp(1.35, 1.5, sm(u / 2.6)), lerp(1000, 1060, sm(u / 2.6)), 540)],
    [K.didnt - 0.3, (u) => camAt(lerp(2.1, 2.3, sm(u / 5)), cx, 465)]];
  let i = 0; while (i < S.length - 1 && t >= S[i + 1][0]) i++; const c = S[i][1](t - S[i][0]); return { ...c, ...hand(t), cut: S[i][0] }; }
// ---------- draw ----------
// motion blur only on fast moves, and never across a cut (sub-frames would mix two camera setups)
export const mbAt = (t) => { const c = camera(t, 0, 0, [0, 0]).cut; if (t - c < 1.5 / 30) return 1; return Math.abs(t - (K.lifts + 0.45)) < 0.35 || Math.abs(t - (K.had + 0.05)) < 0.3 ? 3 : 1; };
export function draw(t) { const g = T0 + t, N = W.nurseryN(g, 0);
  const V = vossP(t), Vi = vicP(t), vx = V.x, cx = Vi.x;
  const VF = figure(vx, 905, 0.85, V.P, C.VOSS), XF = figure(cx, 905, 0.85, Vi.P, C.VICTOR_HOME);
  const grabbed = t > K.lifts + 0.45, glint = 0.5 + 0.5 * Math.sin(t * 3) + (t > K.b14 && t < K.b14 + 1 ? 0.8 : 0);
  const key = grabbed ? W.key(VF.hR[0] - 6, VF.hR[1] - 18, 1.3, 70 + 8 * Math.sin(t * 2.2), clamp(glint)) : '';
  const speaker = talking('voss', t) ? vx : talking('victor', t) ? cx : vx, blook = [clamp((speaker - 960) / 500, -1, 1), t > K.lifts && t < K.leo ? -0.8 : -0.2];
  const B = baby(960, 960, 0.8, { ex: t > K.had ? 'worried' : 'focus', look: blook, blink: blink(t, 41), breath: breath(t, 41) }, C.BABY).svg;
  const cam = camera(t, vx, cx, VF.hR);
  let v = compose(N, cam, W.mobile(960, 380, g, grabbed ? 0 : 1, clamp(glint)) + W.teddy(170, 905, 1.15) + VF.svg + key + XF.svg + B, { front: N.cotFront });
  if (t > K.lifts && t < K.lifts + 1.6) v += `<rect width="1920" height="1080" fill="#fff6d8" opacity="${f(0.10 * Math.sin(Math.PI * (t - K.lifts) / 1.6))}" style="mix-blend-mode:screen"/>`;
  const vig = `<defs><radialGradient id="pv" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#05080c" stop-opacity="0"/><stop offset="1" stop-color="#05080c" stop-opacity=".45"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#pv)"/>`;
  const hud = `<g><rect x="1514" y="34" width="346" height="70" rx="35" fill="${M.label}" stroke="${OUT}" stroke-width="3.5"/><text x="1830" y="82" text-anchor="end" font-family="Liberation Mono" font-weight="bold" font-size="38" fill="#2e221c">AGE: 9 MONTHS</text></g><g><rect x="56" y="956" width="220" height="66" rx="33" fill="${M.chip}"/><text x="88" y="1000" font-family="Liberation Sans" font-weight="bold" font-size="32" fill="${M.label}">VI · Friday</text></g>`;
  return v + vig + hud; }
export { K };
