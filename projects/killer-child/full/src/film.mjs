// Shot router for the full film of "What If You Were Reborn as Your Killer's Only Child?" (after the 30 s opening).
// Every narration beat picks a composition by its words; the camera always moves; a new image at every beat (≤ ~3.5 s).
// Arms use the 2.5D rig (P.arm3: fwd / out / elbow / inward) for gestures; characters speaking lip-sync from their own
// voice (story/speak.json), everyone else listens.
import fs from 'fs';
import { figure, baby } from '../../../ifsuperpower/src/characters/figure.mjs';
import { label, serif } from '../../../ifsuperpower/src/lib/components.mjs';
import { M } from '../../../ifsuperpower/src/style/palette.mjs';
import { OUT } from '../../../ifsuperpower/src/style/lines.mjs';
import { compose, camAt, f, clamp, lerp, easeInOut, easeOut, spring, blink, breath, rand } from '../../../enemy-baby/src/base.mjs';
import { bubble } from '../../../enemy-baby/src/props.mjs';
import * as W from './world.mjs';
const { C } = W;

// ---------- who speaks when ----------
const SPEAK = (() => { try { return JSON.parse(fs.readFileSync(new URL('../story/speak.json', import.meta.url))); } catch (e) { return []; } })();
const SEEDS = { victor: 2, anna: 3, voss: 4, noah: 61 };
let NOW = 0, LINE = '', K = 0, DUR = 3, G = 0;
const speakingNow = () => SPEAK.find((s) => NOW >= s.start && NOW < s.end);
function talkFor(seed) { const s = speakingNow(); if (!s) return null; if (SEEDS[s.who] !== seed) return { listen: true, headLag: [0, 2.5 * Math.max(0, Math.sin(NOW * 2.4 + seed))] };
  const i = Math.floor((NOW - s.start) * 30), e = s.env, lv = e[i] || 0, d = lv - (e[i - 2] || 0);
  return { mouth: lv > 0.5 ? 'open' : lv > 0.22 ? 'o' : lv > 0.08 ? 'smile' : 'neutral', headLag: [0, -Math.max(0, d) * 10], tilt: 0.02 * Math.sin(NOW * 5.3) }; }
const talking = (who) => { const s = speakingNow(); return s && s.who === who; };

// ---------- arm poses (2.5D) ----------
const R0 = { fwd: 0.12, out: 0.06, elbow: 0.25 }, mir = (q) => [q, q];
export const A = {
  rest: mir(R0),
  phone: [R0, { fwd: 0.55, out: 0.12, elbow: 1.35, inward: 0.6 }],
  chest: [R0, { fwd: 0.35, out: 0.02, elbow: 2.2, inward: 1.3 }],
  push: mir({ fwd: 1.45, out: 0.15, elbow: 0.15, inward: 0.2 }),
  offer: [R0, { fwd: 1.15, out: 0.15, elbow: 0.45, inward: 0.3 }],
  face: mir({ fwd: 0.9, out: 0.05, elbow: 2.5, inward: 0.9 }),
  open: mir({ fwd: 0.55, out: 0.45, elbow: 1.1 }),
  raise: [R0, { fwd: 2.5, out: 0.35, elbow: 0.5 }],
  reachUp: [R0, { fwd: 2.75, out: 0.15, elbow: 0.2 }],
  point: [R0, { fwd: 0.45, out: 1.35, elbow: 0.12 }],
  pointCam: [R0, { fwd: 1.45, out: 0.25, elbow: 0.08, inward: 0.2 }],
  reach: mir({ fwd: 1.1, out: 0.12, elbow: 0.35, inward: 0.2 }),
  crossed: mir({ fwd: 0.5, out: 0.05, elbow: 2.0, inward: 1.2 }),
  lift: mir({ fwd: 2.55, out: 0.3, elbow: 0.45, inward: 0.2 }),
  glass: [R0, { fwd: 1.3, out: 0.2, elbow: 1.2, inward: 0.2 }],
};
const CRADLE = [[0.35, -2.2], [0.35, -2.2]];
const gest = (t, seed, a = 0.05) => ({ wrist: [a * Math.sin(t * 1.7 + seed), a * Math.sin(t * 1.3 + seed + 1)] });
// an idle, alive pose with the 2.5D arms; arm3 poses ease in over the first 0.45 s of a beat from the rest pose
const easeArm = (to, t) => { const k = spring(clamp(t / 0.55) * 1.1, 150, 13); return to.map((q, i) => { const o = {}; for (const key of new Set([...Object.keys(R0), ...Object.keys(q)])) o[key] = lerp(R0[key] || 0, q[key] || 0, k); return o; }); };
function alive(t, seed, ex, arm3 = A.rest, extra = {}) {
  const o = { arm3: extra.noEase ? arm3 : easeArm(arm3, t), ex, blink: blink(t, seed), breath: breath(t, seed), tilt: 0.012 * Math.sin(t * 0.8 + seed), look: [0.15 * Math.sin(t * 0.6 + seed), 0], headLag: [0, 0], hands: ['relaxed', 'relaxed'], ...gest(t, seed), ...extra };
  const tk = talkFor(seed); if (tk) { if (tk.mouth && !extra.mouth) o.mouth = tk.mouth; o.headLag = [o.headLag[0] + tk.headLag[0], o.headLag[1] + tk.headLag[1]]; if (tk.tilt) o.tilt += tk.tilt; }
  return o; }
const person = (who, seed) => (x, y, s, ex, arm3, extra = {}, t = TT) => figure(x, y, s, alive(t, seed, ex, arm3, extra), who);
let TT = 0;
const vic = (x, y, s, ex, arm3, extra = {}, who = C.VICTOR) => figure(x, y, s, alive(TT, 2, ex, arm3, extra), who);
const anna = (x, y, s, ex, arm3, extra = {}, who = C.ANNA) => figure(x, y, s, alive(TT, 3, ex, arm3, extra), who);
const voss = person(C.VOSS, 4), leo = person(C.LEO, 5);
const bb = (x, y, s, ex, extra = {}) => { const tk = talkFor(61); return baby(x, y, s, { ex: tk && tk.mouth && tk.mouth !== 'neutral' ? 'shock' : ex, blink: blink(TT, 41), breath: breath(TT, 41), ...extra }, C.BABY).svg; };
const holding = (x, y, s, ex, babyEx, who = C.VICTOR, seed = 2) => { const D = figure(x, y, s, { ...alive(TT, seed, ex, A.rest), arm3: null, arms: CRADLE }, who);
  return D.svg + bb(x + 4 * s, D.hL[1] + 40 * s, 0.42 * s, babyEx); };
const crawler = (x, y, s, ex, arm3 = A.reach, extra = {}) => figure(x, y, s, { ...alive(TT, 61, ex, arm3, extra), crouch: 1 }, C.NOAH1);

// ---------- helpers ----------
const has = (l, ...w) => w.some((x) => l.toLowerCase().includes(x.toLowerCase()));
const cams = (t, k, wide, close) => { const p = easeInOut(t / DUR), m = k % 4;
  if (m === 0) return camAt(lerp(wide.z, wide.z * 1.07, p), wide.cx, wide.cy);
  if (m === 1) return camAt(close.z * lerp(1, 1.06, p), close.cx, close.cy);
  if (m === 2) return camAt(wide.z * 1.04, lerp(wide.cx - 70, wide.cx + 70, p), wide.cy);
  return camAt(lerp(close.z * 1.12, close.z, p), lerp(close.cx + 30, close.cx, p), close.cy); };
const push = (z0, z1, cx, cy, t, extra) => camAt(lerp(z0, z1, easeInOut(t / DUR)), cx, cy, extra);
const words = (txt, x, y, size = 96, col = '#fff', t0 = 0, t = 1, rot = -3) => { if (t < t0) return ''; const k = spring((t - t0) * 1.4);
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${f(0.6 + 0.4 * k)})"><text text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="${size}" fill="${col}" stroke="${OUT}" stroke-width="${size / 11}" paint-order="stroke">${txt}</text></g>`; };
const sepia = `<rect width="1920" height="1080" fill="#d8b88a" opacity=".38" style="mix-blend-mode:multiply"/><rect width="1920" height="1080" fill="#f4e2c0" opacity=".2"/>`;
const coldMem = `<rect width="1920" height="1080" fill="#8cc8ff" opacity=".2" style="mix-blend-mode:multiply"/><rect width="1920" height="1080" fill="#0a1420" opacity=".25"/>`;
const vig = (op = 0.55) => `<defs><radialGradient id="vigF" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#05080c" stop-opacity="0"/><stop offset="1" stop-color="#05080c" stop-opacity="${op}"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#vigF)"/>`;
// name tag: a lower-third pill in screen space (never pushed off-frame by the camera)
const tagL = (txt, t, t0 = 0.35) => { const k = easeOut(clamp((t - t0) / 0.35)); if (k <= 0) return ''; const w = txt.length * 24 + 80;
  return `<g opacity="${f(k)}" transform="translate(0 ${f(20 * (1 - k))})"><rect x="${f(960 - w / 2)}" y="826" width="${w}" height="76" rx="38" fill="${M.label}" stroke="${OUT}" stroke-width="4"/><text x="960" y="878" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="40" fill="#2e221c">${txt}</text></g>`; };
const dim = (k) => `<rect width="1920" height="1080" fill="#0a0c14" opacity="${f(k)}"/>`;
const desk = (inner, bg = '#5a4636') => `<rect width="1920" height="1080" fill="${bg}"/><rect width="1920" height="1080" fill="url(#vigF)"/>` + inner;
const insert = (t, inner, bg) => { const z = lerp(1, 1.06, easeInOut(t / DUR)); return `<g transform="translate(960 540) scale(${f(z)}) translate(-960 -540)">${desk(inner, bg)}</g>` + vig(0.6); };
const beat = (t, per = 0.9) => Math.pow(Math.max(0, Math.sin(t * Math.PI / per)), 8);
const keyGlint = (t) => 0.5 + 0.5 * Math.sin(t * 3);
const shake = (t, a = 6, until = 0.5) => (t < until ? Math.sin(t * 70) * a * (1 - t / until) : 0);

// ---------- I · The Garage (continued): how it happened ----------
function garageSec(t) { const l = LINE, k = K, S = W.garage(G);
  if (has(l, 'How?')) return compose(W.maternity(G), push(2.4, 2.7, 960, 760, t), bb(960, 1000, 1.25, 'shock')) + words('HOW?', 960, 230, 150, '#fff', 0.1, t, 0) + vig();
  if (has(l, 'Ten minutes ago', 'Leo Marsh, twenty-seven', 'records clerk')) { const L = leo(900, 905, 0.9, 'smile', A.rest);
    return compose(W.corridor(G), cams(t, k, { z: 1.25, cx: 960, cy: 600 }, { z: 2.1, cx: 900, cy: 480 }), L.svg + W.badge(L.head[0] + 30, L.head[1] + 150, 1.0), { over: tagL('LEO MARSH · 27 · RECORDS CLERK', t) }) + coldMem; }
  if (has(l, 'already in labor')) return compose(W.maternity(G), push(1.3, 1.45, 980, 560, t), anna(980, 880, 0.8, 'worried', A.face, { tilt: 0.03 * Math.sin(t * 3) }, C.ANNA_GOWN)) + words('UPSTAIRS', 960, 200, 80, '#fff', 0.2, t, 0);
  if (has(l, 'five minutes', 'parking garage')) return compose(S, cams(t, k, { z: 1.1, cx: 960, cy: 650 }, { z: 1.9, cx: 1150, cy: 560 }), leo(760, 1000, 0.9, 'worried', A.rest).svg + vic(1180, 1000, 0.9, 'neutral', A.crossed).svg, { over: S.over }) + words('5 MINUTES', 960, 200, 80, '#fff', 0.3, t, 0) + vig();
  if (has(l, 'three weeks', 'too dangerous', 'Central Station')) return compose(W.lockers(G, 0), push(1.2, 1.9, 600, 420, t), '') + words('B-14', 620, 300, 90, M.lampStar.base, 0.5, t, 0) + words('3 WEEKS', 960, 900, 70, '#fff', 0.2, t, 0) + vig();
  if (has(l, 'tapped your badge', 'nervous')) { const L = leo(960, 1000, 1.4, 'worried', A.chest, { hands: ['relaxed', 'relaxed'] }); const tap = Math.abs(Math.sin(t * 7)) * (t < 1.6 ? 1 : 0);
    return compose(S, push(1.6, 1.75, 960, 520, t), L.svg + W.badge(L.head[0] + 46, L.head[1] + 230 + tap * 4, 1.4), { over: S.over }) + words('TAP · TAP', 1400, 300, 70, '#fff', 0.4, t, 0) + vig(); }
  if (has(l, 'held out the locker key', 'B-14.') && !has(l, 'Dr. Hale')) { const L = leo(760, 1000, 0.95, 'worried', A.offer, { hands: ['relaxed', 'hold'], hold: [null, (r) => `<g transform="rotate(70)">${W.key(r * 0.6, 0, r / 18, 0, keyGlint(t))}</g>`] });
    return compose(S, push(1.5, 1.7, 900, 560, t), L.svg + vic(1180, 1000, 0.95, 'neutral', A.rest).svg, { over: S.over }) + vig(); }
  if (has(l, 'Dr. Hale, I came')) return compose(S, push(1.6, 1.75, 900, 560, t), leo(760, 1000, 0.95, 'worried', A.open, { mouth: Math.sin(t * 14) > 0 ? 'o' : 'neutral' }).svg + vic(1180, 1000, 0.95, 'neutral', A.rest).svg, { over: S.over }) + words('"DR. HALE, I CAME TO GIVE YOU—"', 960, 200, 56, '#fff', 0.2, t, 0) + vig();
  if (has(l, 'phone buzzed')) { const V = vic(1100, 1000, 1.3, 'neutral', A.phone);
    return compose(S, camAt(1.9, V.hR[0] - 40, V.hR[1] - 60, { sx: Math.sin(t * 80) * 2 }), V.svg + W.phone(V.hR[0] + 6, V.hR[1] - 20, 1.6, 1), { over: S.over }) + vig(); }
  if (has(l, 'went white', 'read the screen')) return compose(S, push(2.4, 2.6, 1100, 470, t), vic(1100, 1000, 1.0, t > 0.6 ? 'shock' : 'neutral', A.phone).svg, { over: S.over + `<rect width="1920" height="1080" fill="#a8d8f8" opacity="${f(0.1 * clamp(t / 0.6))}"/>` }) + vig();
  if (has(l, 'shoved you', 'Once.')) { const k2 = easeOut(clamp((t - 0.25) / 0.25));
    return compose(S, camAt(1.4, 960, 600, { sx: shake(t - 0.3, 14, 0.6) }), leo(lerp(780, 600, k2), 1000, 0.95, 'shock', A.open, { tilt: -0.25 * k2 }).svg + vic(1150, 1000, 0.95, 'clench', A.push).svg, { over: S.over }) + (has(l, 'Once') ? words('ONCE.', 960, 220, 120, '#fff', 0.6, t, 0) : '') + vig(); }
  if (has(l, 'concrete stairs')) { const k2 = clamp(t / DUR); let v = `<rect width="1920" height="1080" fill="#5a6468"/>`;
    for (let i = -2; i < 10; i++) { const y = ((i * 180 + t * 2600) % 2160) - 540; v += `<rect x="-200" y="${f(y)}" width="2400" height="120" fill="#8a9296"/><rect x="-200" y="${f(y)}" width="2400" height="22" fill="#e8c84a"/><rect x="-200" y="${f(y + 120)}" width="2400" height="60" fill="#3e464a"/>`; }
    return `<g transform="rotate(${f(-20 + 140 * k2)} 960 540) scale(1.6)" transform-origin="960 540">${v}</g>` + dim(0.15 + 0.6 * k2); }
  if (has(l, 'fingers caught', 'slipped into his pocket')) { const kk = easeInOut(clamp((t - 0.6) / 0.9));
    return insert(t, `<rect x="300" y="-50" width="1320" height="1200" fill="${M.coat ? M.coat.base : '#eae6de'}" stroke="${OUT}" stroke-width="6"/><path d="M 700 520 L 1220 520 L 1200 900 L 720 900 Z" fill="#dcd6cc" stroke="${OUT}" stroke-width="6"/><g transform="translate(${f(lerp(1000, 960, kk))} ${f(lerp(300, 640, kk))}) rotate(${f(lerp(-30, 80, kk))})">${W.key(0, 0, 3.2, 0, 1)}</g><path d="M 700 520 L 1220 520 L 1215 600 L 705 600 Z" fill="#e6e0d6" stroke="${OUT}" stroke-width="6"/>`, '#3a4048') + coldMem; }
  if (has(l, 'Eleven minutes later', 'three floors above', 'baby boy')) return compose(W.maternity(G), cams(t, k, { z: 1.15, cx: 980, cy: 580 }, { z: 1.9, cx: 1050, cy: 520 }), anna(820, 880, 0.8, 'smile', A.rest, {}, C.ANNA_GOWN).svg + holding(1200, 905, 0.85, 'worried', 'neutral')) + words('11 MINUTES LATER', 960, 190, 70, '#fff', 0.2, t, 0);
  if (has(l, 'opened your eyes')) return compose(W.maternity(G), push(1.6, 1.3, 960, 540, t), `<ellipse cx="960" cy="60" rx="300" ry="60" fill="#fff8e0" opacity=".8"/>` + bb(960, 1180, 1.25, t < 0.6 ? 'neutral' : 'shock', { blink: t < 0.6 ? 1 - t / 0.6 : 0 }));
  return compose(S, cams(t, k, { z: 1.1, cx: 960, cy: 650 }, { z: 1.8, cx: 1100, cy: 560 }), leo(760, 1000, 0.9, 'worried', A.rest).svg + vic(1180, 1000, 0.9, 'neutral', A.rest).svg, { over: S.over }) + vig(); }

// ---------- II · The Worst Rebirth ----------
function rebirth(t) { const l = LINE, k = K, S = W.maternity(G);
  const scene = (vEx = 'worried', aEx = 'smile', vArm = null, babyEx = 'angry') => anna(760, 880, 0.8, aEx, A.rest, {}, C.ANNA_GOWN).svg + (vArm ? vic(1250, 905, 0.85, vEx, vArm).svg : holding(1250, 905, 0.85, vEx, babyEx));
  if (has(l, 'Murderer')) return compose(S, push(2.0, 2.3, 960, 760, t), bb(960, 1000, 1.25, 'angry')) + words('"MURDERER!"', 960, 230, 120, '#fff', 0.3, t, 0);
  if (has(l, 'wail')) return compose(S, camAt(2.0, 960, 760, { sx: shake(t, 5, 1.2) }), bb(960, 1000, 1.25, 'shock')) + words('WAAAAH!', 960, 230, 140, '#fff', 0.1, t, 4);
  if (has(l, 'pale, tired and kind', 'smiles down')) return compose(S, cams(t, k, { z: 1.3, cx: 800, cy: 520 }, { z: 2.4, cx: 760, cy: 430 }), scene('worried', 'smile'), { over: tagL('ANNA HALE', t) });
  if (has(l, 'gone so long', 'Where did you go')) return compose(S, push(1.9, 2.1, 900, 470, t), scene('worried', 'worried'));
  if (has(l, 'Paperwork', 'not looking at her')) return compose(S, push(2.3, 2.5, 1250, 470, t), scene('neutral', 'worried', null, 'angry'), {}) + (has(l, 'not looking') ? '' : '');
  if (has(l, 'Meet your son')) return compose(S, push(2.0, 2.2, 1200, 520, t), scene('smile', 'grin'));
  if (has(l, "killer's son", 'Noah.')) return compose(S, push(2.6, 2.9, 1254, 560, t), holding(1250, 905, 0.85, 'smile', 'angry'), { over: tagL('NOAH HALE · YOU', t) });
  if (has(l, 'tucks the blanket', 'same hands')) { const D = figure(1250, 905, 0.85, { ...alive(t, 2, 'smile', A.rest), arm3: null, arms: [[0.35, -2.2 + 0.15 * Math.sin(t * 4)], [0.35, -2.2]] }, C.VICTOR);
    return compose(S, push(3.0, 3.3, D.hL[0], D.hL[1] - 20, t), D.svg + bb(1254, D.hL[1] + 34, 0.36, 'angry')) + (has(l, 'pushed') ? coldMem : ''); }
  if (has(l, 'Breathe, little one')) return compose(S, push(2.4, 2.6, 1250, 470, t), scene('smile', 'smile')) + words('"BREATHE, LITTLE ONE."', 960, 200, 70, '#fff', 0.2, t, 0);
  if (has(l, 'exact words', 'while you were dying')) { const fl = Math.floor(t * 6) % 3 === 0 && t < 1.2;
    return (fl ? compose(W.garage(G), camAt(1.6, 960, 560), vic(960, 1250, 1.6, 'worried', A.rest).svg) + coldMem + dim(0.25) : compose(S, push(2.8, 3.0, 1254, 560, t), holding(1250, 905, 0.85, 'smile', 'shock'))) + words('"BREATHE."', 960, 200, 100, '#fff', 0.3, t, 0) + vig(); }
  if (has(l, 'phone buzzes', 'One letter')) return insert(t, W.phoneScreen(960, 560, 1.3, 1, 'V'), '#2a3038') + (t < 0.5 ? `<rect width="1920" height="1080" fill="#a8d8f8" opacity="${f(0.2 * (1 - t / 0.5))}"/>` : '');
  if (has(l, 'goes white', 'steps into the hallway')) { const x = lerp(1100, 1600, easeInOut(t / DUR)); return compose(W.corridor(G), camAt(1.2, 1200, 600), vic(x, 905, 0.85, 'shock', A.phone, { lift: [0.15 * Math.max(0, Math.sin(t * 8)), 0.15 * Math.max(0, -Math.sin(t * 8))] }).svg); }
  if (has(l, 'Just work')) return compose(W.corridor(G), push(2.0, 2.2, 1200, 480, t), vic(1200, 905, 0.85, 'worried', A.phone).svg);
  if (has(l, 'watches him go', 'repeats the word', 'testing it')) return compose(S, push(2.2, 2.5, 760, 450, t), scene('neutral', 'focus', A.rest)) + words('"…JUST WORK."', 960, 200, 70, '#fff', 0.6, t, 0);
  if (has(l, 'At midnight', 'busiest hospital')) return compose(W.corridor(G), cams(t, k, { z: 1.0, cx: 960, cy: 560 }, { z: 1.4, cx: 960, cy: 520 }), '') + dim(0.35) + words('12:00 A.M.', 960, 220, 90, '#fff', 0.2, t, 0);
  if (has(l, 'Whoever V is', 'scares Victor')) return insert(t, `<text x="960" y="700" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="${f(520 + 40 * t)}" fill="#a8d8f8" opacity=".9" stroke="${OUT}" stroke-width="16" paint-order="stroke">V</text>`, '#14161c') + words('WHO IS V?', 960, 950, 70, '#fff', 0.5, t, 0);
  return compose(S, cams(t, k, { z: 1.15, cx: 1000, cy: 580 }, { z: 2.0, cx: 1100, cy: 520 }), scene()); }

// ---------- III · The Key ----------
function keySec(t) { const l = LINE, k = K, N = W.nurseryN(G, 0);
  const crib = (babyEx, extra = '', cam) => compose(N, cam || cams(t, k, { z: 1.15, cx: 960, cy: 600 }, { z: 2.1, cx: 960, cy: 620 }), W.mobile(960, 380, G, 1, keyGlint(G)) + bb(960, 960, 0.8, babyEx) + extra, { front: N.cotFront });
  if (has(l, 'Plan one', 'scream every time')) return compose(W.living(G), camAt(1.7, 960, 560, { sx: shake(t, 4, 2) }), holding(960, 905, 0.9, 'worried', 'shock')) + words('PLAN 1: SCREAM', 960, 200, 80, '#fff', 0.2, t, 0) + (t > 0.6 ? words('WAAAH!', 1450, 360, 90, '#fff', 0.6, t, 8) : '');
  if (has(l, 'works perfectly', 'changes nothing')) return compose(W.living(G), push(1.4, 1.55, 960, 580, t), holding(960, 905, 0.9, 'smile', 'angry') + anna(1350, 905, 0.85, 'grin', A.rest).svg);
  if (has(l, "mommy's boy")) { const D = figure(1100, 905, 0.85, { ...alive(t, 3, 'grin', A.rest), arm3: null, arms: CRADLE }, C.ANNA); return compose(W.living(G), push(1.8, 2.0, 1100, 520, t), D.svg + bb(1104, D.hL[1] + 34, 0.36, 'smile') + vic(700, 905, 0.85, 'worried', A.crossed).svg); }
  if (has(l, 'Plan two')) return crib('focus') + words('PLAN 2', 960, 200, 90, '#fff', 0.2, t, 0);
  if (has(l, 'toy moon', 'toy cloud', 'mobile with')) return crib('focus', '', push(1.6, 1.9, 960, 470, t));
  if (has(l, 'brass key', 'B-14. Your key')) return compose(N, push(3.0, 3.4, 1150, 480, t), W.mobile(960, 380, G, 1, 1)) + words('B-14', 1450, 260, 100, M.lampStar.base, 0.4, t, 0) + vig();
  if (has(l, 'Anna found it', 'lucky charm')) { const Aa = anna(1180, 905, 0.85, 'smile', A.reachUp, { hands: ['relaxed', 'relaxed'] }); return compose(N, push(1.3, 1.45, 1060, 560, t), W.mobile(960, 380, G, 1, keyGlint(G)) + Aa.svg + bb(960, 960, 0.8, 'focus'), { front: N.cotFront }); }
  if (has(l, 'never had the courage', 'take it down')) return compose(N, push(1.9, 2.1, 1200, 470, t), W.mobile(960, 380, G, 1, keyGlint(G)) + vic(1300, 905, 0.85, 'worried', A.crossed, { look: [-0.6, -0.5] }, C.VICTOR_HOME).svg);
  if (has(l, 'Why would a murderer')) return crib('focus', '', push(2.6, 2.9, 1150, 470, t)) + words('WHY KEEP IT?', 960, 200, 80, '#fff', 0.3, t, 0);
  if (has(l, 'You reach for it')) return compose(N, push(1.8, 2.0, 960, 640, t), W.mobile(960, 380, G, 1, keyGlint(G)) + bb(960, 960, 0.8, 'focus', { arms: 1 }), { front: N.cotFront }) + `<ellipse cx="${f(960 + 30 * Math.sin(t * 3))}" cy="${f(760 - 40 * clamp(t))}" rx="26" ry="22" fill="${M.skinBaby.base}" stroke="${OUT}" stroke-width="4"/>`;
  if (has(l, 'snaps awake', 'snatches it', 'hangs it higher', 'hands trembling')) { const up = has(l, 'higher') ? 1 : easeOut(clamp(t / 0.4)); const V = vic(1220, 905, 0.85, 'shock', A.reachUp, { wrist: [0, 0.08 * Math.sin(t * 40)] }, C.VICTOR_HOME);
    return compose(N, camAt(1.4, 1100, 520, { sx: shake(t, 3, 0.6) }), W.mobile(960, lerp(380, 200, up), G, 0) + V.svg + `<g transform="translate(${f(V.hR[0])} ${f(V.hR[1])})">${W.key(-10, -10, 1.3, 70 + 6 * Math.sin(t * 30), 0.5)}</g>` + bb(960, 960, 0.8, 'angry'), { front: N.cotFront }); }
  if (has(l, 'hiding it from you', 'afraid of it')) return compose(N, push(2.6, 2.9, 1220, 450, t), vic(1220, 905, 0.85, 'worried', A.face, {}, C.VICTOR_HOME).svg) + (has(l, 'afraid') ? words('AFRAID.', 960, 200, 100, '#fff', 0.3, t, 0) : '');
  if (has(l, 'clock tower', 'through the window')) return compose(N, push(2.6, 3.3, 1520, 260, t), W.mobile(960, 380, G, 1, keyGlint(G))) + words('CENTRAL STATION', 1200, 900, 70, '#fff', 0.5, t, 0);
  if (has(l, 'pass it every day', 'way to work')) { const x = lerp(400, 1400, t / DUR); return compose(W.corridor(G), camAt(1.1, 960, 560), leo(x, 905, 0.85, 'smile', A.rest, { lift: [0.18 * Math.max(0, Math.sin(t * 8)), 0.18 * Math.max(0, -Math.sin(t * 8))], bob: 5 * Math.abs(Math.sin(t * 8)) }).svg) + sepia; }
  if (has(l, 'Plan three')) return crib('focus') + words('PLAN 3: ANNA', 960, 200, 80, '#fff', 0.2, t, 0);
  if (has(l, 'You stare at the mobile', 'the door Victor', 'follows your eyes')) { const ph = t / DUR; const look = ph < 0.33 ? [0, -1] : ph < 0.66 ? [1, 0] : [-1, 0];
    return compose(N, cams(t, k, { z: 1.25, cx: 960, cy: 620 }, { z: 1.9, cx: 900, cy: 600 }), W.mobile(960, 380, G, 1, keyGlint(G)) + bb(960, 960, 0.8, 'focus', { look }) + anna(560, 905, 0.85, 'focus', A.rest, { look: ph > 0.66 ? [0.9, -0.4] : [0.6, 0] }).svg, { front: N.cotFront }); }
  if (has(l, 'What are you looking at')) return compose(N, push(1.8, 2.0, 700, 560, t), anna(600, 905, 0.85, 'smile', A.reach).svg + W.mobile(960, 380, G, 1, keyGlint(G)) + bb(960, 960, 0.8, 'focus'), { front: N.cotFront });
  if (has(l, 'Nothing. Yet')) return crib('focus', '', push(2.6, 2.9, 960, 860, t)) + words('YET.', 960, 200, 120, '#fff', 0.5, t, 0);
  const CH = W.chapel(G), guests = C.GUESTS.map((g, i) => figure(300 + i * 220 + (i > 0 ? 900 : 0), 880, 0.7, alive(t, 70 + i, 'smile', A.rest), g).svg).join('');
  if (has(l, 'christening', 'silver-haired', 'lifts you high')) { const Vo = voss(960, 905, 0.85, 'grin', A.lift, { noEase: false });
    return compose(CH, cams(t, k, { z: 1.1, cx: 960, cy: 560 }, { z: 1.7, cx: 960, cy: 420 }), guests + Vo.svg + bb((Vo.hL[0] + Vo.hR[0]) / 2, (Vo.hL[1] + Vo.hR[1]) / 2 + 20, 0.36, 'shock') + anna(560, 905, 0.82, 'smile', A.rest).svg + vic(1360, 905, 0.85, 'worried', A.rest, {}, C.VICTOR_HOME).svg); }
  if (has(l, 'Strong little thing')) { const Vo = voss(960, 905, 0.85, 'grin', A.lift); return compose(CH, push(2.2, 2.4, 960, 380, t), Vo.svg + bb((Vo.hL[0] + Vo.hR[0]) / 2, (Vo.hL[1] + Vo.hR[1]) / 2 + 20, 0.36, 'angry')); }
  if (has(l, 'Graham Voss', 'godfather', 'director of St. Aurelia')) return compose(CH, push(1.6, 1.8, 960, 520, t), guests + voss(960, 905, 0.85, 'smug', A.rest).svg, { over: tagL('GRAHAM VOSS · HOSPITAL DIRECTOR', t) });
  if (has(l, 'buzzes in his pocket')) { const V = vic(1100, 905, 0.85, 'shock', A.phone, {}, C.VICTOR_HOME); return compose(CH, push(2.2, 2.4, V.hR[0], V.hR[1] - 60, t), V.svg + W.phone(V.hR[0] + 4, V.hR[1] - 16, 1.2, 1)) + words('V', 1500, 320, 140, '#a8d8f8', 0.3, t, 0); }
  if (has(l, 'Voss is V')) return compose(CH, push(2.6, 3.0, 960, 430, t), voss(960, 905, 0.85, 'smug', A.rest, { look: [-0.4, 0] }).svg) + words('VOSS IS V.', 960, 190, 110, '#a8d8f8', 0.3, t, 0) + vig(0.7);
  return crib('focus'); }

// ---------- IV · The Study ----------
function studySec(t) { const l = LINE, k = K, S = W.study(G);
  if (has(l, 'six months', 'finally crawl', 'first place you go')) { const x = lerp(200, 520, t / DUR); return compose(S, cams(t, k, { z: 1.2, cx: 700, cy: 640 }, { z: 1.8, cx: 500, cy: 720 }), crawler(x, 905, 0.75, 'focus', [{ fwd: 1.3 + 0.3 * Math.sin(t * 6), out: 0.1, elbow: 0.2 }, { fwd: 1.3 - 0.3 * Math.sin(t * 6), out: 0.1, elbow: 0.2 }], { noEase: true }).svg); }
  if (has(l, 'bottom drawer', "don't stop")) { const op = easeOut(clamp(t / 0.8)); return compose(S, push(2.0, 2.2, 450, 760, t), `<rect x="${f(320 + 120 * op)}" y="838" width="260" height="62" fill="#86583e" stroke="${OUT}" stroke-width="4"/>` + crawler(700, 905, 0.75, 'focus', A.reach).svg + `<rect x="${f(330 + 140 * op)}" y="${f(820 - 20 * op)}" width="200" height="30" fill="#f4ecd8" stroke="${OUT}" stroke-width="3" transform="rotate(-6 430 830)"/>`); }
  if (has(l, 'newspaper clipping', 'RULED ACCIDENT')) return insert(t, W.clipping(700, 360, 1.0, -4, 0), '#6a4632');
  if (has(l, 'MY FAULT', 'in his handwriting')) return insert(t, W.clipping(700, 360, 1.0, -4, clamp((t - 0.3) / 0.6)), '#6a4632');
  if (has(l, 'funeral program')) return insert(t, W.clipping(560, 380, 0.8, -8, 1) + W.program(1000, 320, 1.0, 6), '#6a4632');
  if (has(l, 'stack of envelopes', "mother's address", 'hospital file')) return insert(t, [0, 1, 2, 3].map((i) => W.envelope(560 + i * 12, 640 - i * 14, 1.1, -6 + i * 3)).join('') + W.fileCopy(960, 280, 1.2, 4), '#6a4632') + words("MOM'S ADDRESS", 1300, 900, 64, M.lampStar.base, 0.6, t, 0);
  if (has(l, "isn't an accident", 'This time')) return compose(S, push(2.2, 2.5, 600, 760, t), crawler(640, 905, 0.75, 'angry', A.reach).svg + W.clipping(380, 820, 0.25, -10, 1)) + words('NOT AN ACCIDENT', 960, 200, 76, '#fff', 0.3, t, 0);
  if (has(l, 'drag the clipping', 'Anna will step')) { const x = lerp(1400, 900, t / DUR); return compose(W.living(G), camAt(1.5, 1000, 700), W.clipping(x - 220, 860, 0.3, -6, 1) + crawler(x, 905, 0.75, 'focus', [{ fwd: 1.3 + 0.3 * Math.sin(t * 6), out: 0.1, elbow: 0.2 }, { fwd: 1.3 - 0.3 * Math.sin(t * 6), out: 0.1, elbow: 0.2 }], { noEase: true }).svg); }
  if (has(l, 'on the eleventh', 'slides one under the door', 'small gray house')) { const H = W.grayHouse(G), V = figure(800, 905, 0.85, { ...alive(t, 2, 'worried', A.reach), crouch: 0.7 }, C.VICTOR_HOME), sl = easeInOut(clamp((t - 0.5) / 1.2));
    return compose(H, push(1.1, 1.3, 900, 620, t), V.svg + W.envelope(lerp(V.hR[0] + 30, 960, sl), lerp(V.hR[1], 880, sl), 0.25, 0)) + words('THE 11TH, EVERY MONTH', 960, 200, 64, '#fff', 0.3, t, 0); }
  if (has(l, 'You know that house')) return compose(W.grayHouse(G), push(1.6, 2.0, 960, 560, t), '') + words('MOM', 960, 230, 110, '#fff', 0.4, t, 0) + vig(0.7);
  const Lv = W.living(G);
  if (has(l, 'That morning Anna finds it')) { const Aa = anna(900, 905, 0.85, 'focus', A.glass, { hands: ['relaxed', 'hold'], hold: [null, (r) => `<g transform="rotate(90)">${W.clipping(-r * 2, -r * 4, r / 70, 0, 1)}</g>`] }); return compose(Lv, push(1.6, 1.8, 900, 560, t), Aa.svg); }
  if (has(l, 'who is Leo Marsh')) { const Aa = anna(760, 905, 0.85, 'worried', A.glass, { hands: ['relaxed', 'hold'], hold: [null, (r) => `<g transform="rotate(90)">${W.clipping(-r * 2, -r * 4, r / 70, 0, 1)}</g>`] }); return compose(Lv, cams(t, k, { z: 1.4, cx: 960, cy: 560 }, { z: 2.1, cx: 800, cy: 480 }), Aa.svg + vic(1200, 905, 0.85, 'shock', A.rest, {}, C.VICTOR_HOME).svg); }
  if (has(l, 'A colleague', 'terrible accident')) return compose(Lv, push(2.2, 2.4, 1200, 470, t), anna(760, 905, 0.85, 'focus', A.crossed).svg + vic(1200, 905, 0.85, 'worried', A.open, {}, C.VICTOR_HOME).svg);
  if (has(l, 'third lie')) return compose(Lv, push(1.4, 1.6, 980, 560, t), anna(760, 905, 0.85, 'focus', A.crossed).svg + vic(1200, 905, 0.85, 'worried', A.rest, {}, C.VICTOR_HOME).svg) + words('LIE #3', 960, 200, 110, '#e8584a', 0.3, t, 0);
  if (has(l, 'looks at you, then at him', "doesn't believe him")) return compose(Lv, push(2.3, 2.6, 760, 460, t), anna(760, 905, 0.85, 'angry', A.crossed, { look: [0.7, 0] }).svg + vic(1200, 905, 0.85, 'worried', A.rest, {}, C.VICTOR_HOME).svg);
  return compose(S, cams(t, k, { z: 1.2, cx: 700, cy: 640 }, { z: 1.8, cx: 500, cy: 720 }), crawler(600, 905, 0.75, 'focus', A.reach).svg); }

// ---------- V · The Man Behind the Murder ----------
function manSec(t) { const l = LINE, k = K, Lv = W.living(G);
  const pair = (vEx = 'worried', sEx = 'angry', sArm = A.open, vArm = A.rest) => voss(800, 905, 0.85, sEx, sArm).svg + vic(1250, 905, 0.85, vEx, vArm, {}, C.VICTOR_HOME).svg;
  if (has(l, 'crawl to the door', 'listen')) return compose(Lv, push(1.3, 1.5, 700, 640, t), pair('worried', 'angry') + crawler(260, 905, 0.6, 'focus', A.rest).svg) + dim(0.12);
  if (has(l, "isn't smiling", 'Voss is in the living room')) return compose(Lv, push(2.0, 2.3, 800, 450, t), pair('worried', 'angry'));
  if (has(l, 'bang your rattle', 'interrupt')) { const bang = Math.abs(Math.sin(t * 10)); return compose(Lv, camAt(1.8, 500, 760, { sx: bang * 3 }), crawler(500, 905, 0.6, 'angry', A.rest).svg + W.rattle(560, 840 - 30 * bang, 1.4, -30 + 40 * bang)) + words('BANG! BANG!', 960, 220, 90, '#fff', 0.2, t, 6); }
  if (has(l, 'glances down', 'Even the baby', 'he laughs')) return compose(Lv, push(1.7, 1.9, 800, 480, t), pair('worried', 'grin', A.rest) + crawler(300, 905, 0.6, 'focus', A.rest).svg);
  if (has(l, "Victor doesn't")) return compose(Lv, push(2.4, 2.6, 1250, 460, t), pair('worried', 'grin'));
  if (has(l, 'You owe me', 'after Whitfield')) return compose(Lv, cams(t, k, { z: 1.6, cx: 900, cy: 500 }, { z: 2.4, cx: 800, cy: 450 }), pair('worried', 'angry', A.pointCam.map((q, i) => i ? { ...q, out: 0.9, fwd: 0.6 } : q), A.rest));
  if (has(l, 'Nobody ever found', 'nobody will find', 'clerk was carrying')) return compose(Lv, push(2.2, 2.4, 800, 460, t), pair('worried', 'smug', A.open));
  if (has(l, 'had to do', 'going to the newspapers')) return compose(Lv, push(2.0, 2.3, 1000, 480, t), pair('shock', 'angry', A.point)) + (has(l, 'newspapers') ? words('"NEWSPAPERS"', 960, 200, 80, '#fff', 0.3, t, 0) : '');
  if (has(l, 'Nine years ago', 'patient died', 'Whitfield.')) return compose(W.corridor(G), cams(t, k, { z: 1.2, cx: 960, cy: 600 }, { z: 1.8, cx: 960, cy: 520 }), vic(960, 905, 0.85, 'worried', A.face).svg) + sepia + words('9 YEARS AGO', 960, 200, 80, '#fff', 0.2, t, 0);
  if (has(l, 'buried the report', 'owned him')) return insert(t, W.report(760, 260, 1.1, 2), '#4a3a30') + sepia;
  if (has(l, 'protect that secret', 'Maybe.')) return compose(W.study(G, 1), push(1.5, 1.7, 700, 560, t), vic(700, 905, 0.85, 'worried', A.face, {}, C.VICTOR_HOME).svg) + (has(l, 'Maybe.') ? words('MAYBE.', 960, 200, 100, '#fff', 0.4, t, 0) : '');
  if (has(l, 'never called a newspaper', 'never planned to')) return compose(W.nurseryN(G, 0.4), push(2.2, 2.5, 960, 820, t), bb(960, 960, 0.8, 'angry'), { front: W.nurseryN(G, 0.4).cotFront });
  if (has(l, "wasn't true", 'Someone told Victor')) return compose(W.nurseryN(G, 0.4), push(2.6, 2.9, 960, 860, t), bb(960, 960, 0.8, 'focus'), { front: W.nurseryN(G, 0.4).cotFront }) + words('A LIE.', 960, 200, 120, '#e8584a', 0.4, t, 0);
  if (has(l, 'only one person', 'locker B-14')) return compose(W.lockers(G, 0), push(1.4, 2.2, 520, 450, t), '') + words('B-14', 560, 300, 100, M.lampStar.base, 0.3, t, 0) + vig();
  if (has(l, 'You.')) return compose(W.nurseryN(G, 0.4), push(2.4, 3.0, 960, 860, t), bb(960, 960, 0.8, 'smug'), { front: W.nurseryN(G, 0.4).cotFront }) + words('YOU.', 960, 200, 130, '#fff', 0.2, t, 0);
  return compose(Lv, cams(t, k, { z: 1.3, cx: 1000, cy: 560 }, { z: 2.0, cx: 900, cy: 480 }), pair()); }

// ---------- VI · Friday ----------
function fridaySec(t) { const l = LINE, k = K, N = W.nurseryN(G, 0);
  const room = (vEx, sEx, vArm = A.rest, sArm = A.rest, keyUp = 0, extra = '', cam) => { const Vo = voss(620, 905, 0.85, sEx, sArm, keyUp ? { hands: ['relaxed', 'fist'] } : {});
    return compose(N, cam || cams(t, k, { z: 1.15, cx: 960, cy: 600 }, { z: 1.8, cx: 760, cy: 500 }), W.mobile(960, 380, G, keyUp ? 0 : 1, keyGlint(G)) + Vo.svg + (keyUp ? W.key(Vo.hR[0] - 6, Vo.hR[1] - 18, 1.3, 70, keyGlint(G)) : '') + vic(1350, 905, 0.85, vEx, vArm, {}, C.VICTOR_HOME).svg + bb(960, 960, 0.8, 'focus') + extra, { front: N.cotFront }); };
  if (has(l, 'teddy bear')) return compose(N, cams(t, k, { z: 1.0, cx: 960, cy: 560 }, { z: 1.4, cx: 700, cy: 520 }), W.mobile(960, 380, G, 1, keyGlint(G)) + W.teddy(340, 905, 1.15) + voss(620, 905, 0.85, 'grin', A.open).svg + bb(960, 960, 0.8, 'focus'), { front: N.cotFront }) + words('THE SIZE OF A DOOR', 960, 190, 64, '#fff', 0.4, t, 0);
  if (has(l, 'rushes to cover', 'blanket')) { const V = vic(lerp(1500, 1180, easeOut(clamp(t / 0.6))), 905, 0.85, 'shock', A.reachUp, {}, C.VICTOR_HOME); return compose(N, camAt(1.3, 1000, 520), W.mobile(960, 380, G, 1, keyGlint(G)) + V.svg + `<path d="M ${f(V.hR[0] - 160)} ${f(V.hR[1] + 10)} Q ${f(V.hR[0] - 40)} ${f(V.hR[1] - 30)} ${f(V.hR[0] + 40)} ${f(V.hR[1] + 20)} L ${f(V.hR[0] + 20)} ${f(V.hR[1] + 200)} L ${f(V.hR[0] - 180)} ${f(V.hR[1] + 220)} Z" fill="${M.blanket.base}" stroke="${OUT}" stroke-width="4"/>` + voss(560, 905, 0.85, 'focus', A.rest).svg, { front: N.cotFront }); }
  if (has(l, 'Too late', 'already on the tag')) return compose(N, push(2.6, 3.0, 1000, 450, t), W.mobile(960, 380, G, 1, 1) + voss(620, 905, 0.85, 'focus', A.rest, { look: [0.7, -0.6] }).svg) + words('TOO LATE.', 960, 200, 100, '#fff', 0.3, t, 0);
  if (has(l, 'goes blank', 'honestly surprised')) return compose(N, push(2.6, 2.8, 620, 440, t), voss(620, 905, 0.85, 'shock', A.rest).svg);
  if (has(l, 'and understands', 'looks at Victor')) return compose(N, push(1.8, 2.0, 980, 480, t), voss(620, 905, 0.85, 'smug', A.rest, { look: [0.8, 0] }).svg + vic(1350, 905, 0.85, 'shock', A.rest, {}, C.VICTOR_HOME).svg);
  if (has(l, 'lifts it into the light', 'B-14. Leo Marsh')) return room('shock', 'smug', A.rest, A.raise, 1, '', push(1.7, 1.9, 700, 420, t));
  if (has(l, 'searched his apartment', "mother's kitchen", 'His office')) return room('worried', 'angry', A.rest, A.raise, 1, '', push(2.0, 2.2, 640, 400, t));
  if (has(l, 'fell in that stairwell')) return room('worried', 'smug', A.rest, A.raise, 1);
  if (has(l, 'turns slowly', 'all along')) return room('shock', 'angry', A.rest, A.point, 0, '', push(1.6, 1.8, 980, 480, t));
  if (has(l, "didn't know what it opened", 'never found out')) return room('worried', 'smug', A.open, A.rest, 0, '', push(2.2, 2.4, 1350, 450, t));
  if (has(l, 'by Friday')) return room('worried', 'smug', A.rest, A.point, 0, '', push(2.0, 2.2, 650, 430, t)) + words('FRIDAY', 1450, 260, 100, '#e8584a', 0.4, t, 0);
  if (has(l, 'tell Anna exactly', 'in that garage')) return room('shock', 'angry', A.rest, A.pointCam, 0, '', push(2.4, 2.6, 640, 430, t));
  if (has(l, 'touches your cheek', 'Beautiful baby', 'be a shame')) { const Vo = figure(820, 905, 0.85, { ...alive(t, 4, 'smug', [R0, { fwd: 1.2, out: 0.1, elbow: 0.6, inward: 0.6 }]), crouch: 0.35 }, C.VOSS);
    return compose(N, push(1.9, 2.2, 900, 640, t), W.mobile(960, 380, G, 1, keyGlint(G)) + Vo.svg + bb(960, 960, 0.8, 'angry'), { front: N.cotFront }) + (has(l, 'shame') ? vig(0.75) : ''); }
  if (has(l, 'door closes')) return compose(N, push(1.1, 1.2, 960, 560, t), W.mobile(960, 380, G, 1, keyGlint(G)) + vic(1350, 905, 0.85, 'worried', A.rest, {}, C.VICTOR_HOME).svg + bb(960, 960, 0.8, 'focus'), { front: N.cotFront }) + words('SLAM.', 600, 300, 100, '#fff', 0.1, t, 0);
  if (has(l, 'heart pounding', 'stares at the key')) { const b = beat(t, 0.45); return compose(N, camAt(2.4 + 0.05 * b, 1150, 460), W.mobile(960, 380, G, 1, 1) + vic(1350, 905, 0.85, 'worried', A.chest, {}, C.VICTOR_HOME).svg) + `<rect width="1920" height="1080" fill="#a8302a" opacity="${f(0.12 * b)}"/>` + words('THUD · THUD', 960, 950, 60, '#fff', 0.3, t, 0) + vig(); }
  return room('worried', 'smug'); }

// ---------- VII · The Rabbit ----------
function rabbitSec(t) { const l = LINE, k = K, N = W.nurseryN(G, 0.75);
  const V = (ex, arm = A.rest, extra = {}, x = 1300) => vic(x, 905, 0.85, ex, arm, extra, C.VICTOR_HOME);
  if (has(l, 'unhooks the key', 'burning his hand')) { const Vv = V('worried', A.reachUp, { wrist: [0, 0.1 * Math.sin(t * 35)] }, 1180); return compose(N, push(1.6, 1.8, 1100, 480, t), W.mobile(960, 380, G, 0) + Vv.svg + `<g transform="translate(${f(Vv.hR[0])} ${f(Vv.hR[1])})">${W.key(-10, -10, 1.3, 70, 1)}</g>` + bb(960, 960, 0.8, 'shock'), { front: N.cotFront }); }
  if (has(l, 'gives it to Voss', 'proof disappears', 'untouchable', 'stays chained', 'accident forever')) { const half = (x, inner) => `<g clip-path="inset(0 0 0 0)">${inner}</g>`;
    const which = has(l, 'untouchable') ? 1 : has(l, 'chained') ? 2 : has(l, 'forever') ? 3 : 0;
    if (which === 1) return compose(W.chapel(G), push(1.8, 2.0, 960, 450, t), voss(960, 905, 0.85, 'smug', A.crossed).svg) + words('UNTOUCHABLE', 960, 200, 90, '#fff', 0.2, t, 0) + dim(0.2);
    if (which === 2) return compose(W.study(G, 1), push(1.8, 2.0, 700, 480, t), V('worried', A.face, {}, 700).svg) + words('CHAINED', 960, 200, 100, '#fff', 0.2, t, 0);
    if (which === 3) return insert(t, W.clipping(700, 360, 1.0, -4, 0), '#3a3028') + words('FOREVER', 960, 950, 90, '#fff', 0.3, t, 0);
    return insert(t, W.key(700, 540, 9, 0, 0.6), '#2a2028') + words('PROOF: GONE', 960, 200, 90, '#e8584a', 0.3, t, 0); }
  if (has(l, 'If you stop him', 'learns everything')) return compose(W.living(G), push(1.6, 1.8, 800, 480, t), anna(800, 905, 0.85, 'shock', A.face).svg) + dim(0.2);
  if (has(l, 'goes to prison', 'only parent')) return compose(W.prison(G), push(1.4, 1.6, 960, 560, t), figure(1260, 905, 0.95, { ...alive(t, 2, 'worried', A.rest), crouch: 0.6 }, C.VICTOR_PRISON).svg + W.counter.replace('y="860"', 'y="640"').replace('y="920"', 'y="700"') + W.glass(1) + W.counter) + dim(0.15);
  if (has(l, 'two in the morning', 'sits beside your crib')) return compose(N, cams(t, k, { z: 1.2, cx: 1100, cy: 640 }, { z: 1.9, cx: 1250, cy: 560 }), figure(1300, 905, 0.85, { ...alive(t, 2, 'worried', A.face), crouch: 0.6 }, C.VICTOR_HOME).svg + bb(960, 960, 0.8, 'focus'), { front: N.cotFront }) + words('2:00 A.M.', 960, 200, 80, '#fff', 0.2, t, 0);
  if (has(l, 'fix this', 'Neither do you')) return compose(N, push(2.2, 2.5, has(l, 'Neither') ? 960 : 1300, has(l, 'Neither') ? 860 : 480, t), figure(1300, 905, 0.85, { ...alive(t, 2, 'worried', A.open), crouch: 0.6 }, C.VICTOR_HOME).svg + bb(960, 960, 0.8, 'worried'), { front: N.cotFront });
  const CO = W.corridor(G);
  if (has(l, 'first day at the hospital', 'walked past you', 'Hale stopped')) { const x = lerp(1600, 1150, easeOut(clamp(t / 1.2))); return compose(CO, push(1.1, 1.3, 960, 560, t), leo(760, 905, 0.85, 'worried', A.rest).svg + vic(x, 905, 0.85, 'smile', A.rest).svg) + sepia; }
  if (has(l, 'Leo, right', 'Nobody had ever asked')) return compose(CO, push(1.7, 1.9, 960, 480, t), leo(760, 905, 0.85, has(l, 'Nobody') ? 'grin' : 'shock', A.rest).svg + vic(1150, 905, 0.85, 'smile', A.offer).svg) + sepia;
  if (has(l, 'tapping your badge twice', 'hard shift')) { const L = leo(900, 905, 1.0, 'worried', A.chest); return compose(CO, push(2.0, 2.2, 900, 460, t), L.svg + W.badge(L.head[0] + 34, L.head[1] + 168, 1.1)) + sepia; }
  if (has(l, 'He smiled', 'Nervous, Marsh')) return compose(CO, push(1.8, 2.0, 1100, 460, t), leo(800, 905, 0.85, 'smile', A.rest).svg + vic(1150, 905, 0.85, 'grin', A.rest).svg) + sepia;
  if (has(l, 'destroyed for nine months', "aren't sure", 'hate that')) return compose(N, push(2.4, 2.8, 960, 860, t), bb(960, 960, 0.8, has(l, 'hate') ? 'angry' : 'worried'), { front: N.cotFront });
  if (has(l, "won't let Voss win")) return compose(N, push(2.6, 3.0, 960, 860, t), bb(960, 960, 0.8, 'angry'), { front: N.cotFront }) + words("VOSS DOESN'T WIN.", 960, 200, 80, '#fff', 0.3, t, 0);
  if (has(l, 'changing table', 'you grab it', 'nine months old and fast')) { const g2 = easeOut(clamp((t - 0.5) / 0.3)); return compose(N, push(1.8, 2.0, 1000, 760, t), `<rect x="700" y="760" width="620" height="40" fill="#e8dcc8" stroke="${OUT}" stroke-width="4"/>` + W.key(lerp(1100, 920, g2), 740, 1.4, 0, 1) + crawler(820, 905, 0.7, 'focus', A.reach).svg) + (g2 > 0.9 ? words('GRAB!', 960, 220, 100, '#fff', 0.8, t, 0) : ''); }
  if (has(l, 'stuffed rabbit', 'both fists')) return compose(N, push(2.4, 2.6, 960, 800, t), bb(960, 960, 0.8, 'clench') + W.rabbit(1040, 960, 0.9, Math.abs(Math.sin(t * 6))), { front: N.cotFront });
  if (has(l, 'tears the nursery apart', 'drawers', 'vents', 'diaper bin')) { const d = Math.floor(t * 3) % 3; return compose(N, camAt(1.3, [700, 1200, 1500][d], 600, { sx: shake(t % 0.33, 4, 0.33) }), figure([700, 1200, 1500][d], 905, 0.85, { ...alive(t, 2, 'angry', d === 1 ? A.reachUp : A.reach), crouch: d === 0 ? 0.6 : 0 }, C.VICTOR_HOME).svg + `<rect x="420" y="760" width="200" height="140" fill="#c8a8d8" stroke="${OUT}" stroke-width="4"/><rect x="${f(400 + Math.sin(t * 9) * 30)}" y="740" width="240" height="40" fill="#d8b8e8" stroke="${OUT}" stroke-width="4"/>`, { front: N.cotFront }) + words('WHERE IS IT?', 960, 200, 80, '#fff', 0.2, t, 0); }
  const D = W.nurseryN(G, 0.35);
  if (has(l, 'At dawn', 'collapses')) return compose(D, push(1.4, 1.6, 1200, 700, t), figure(1250, 905, 0.85, { ...alive(t, 2, 'worried', A.face), crouch: 1, tilt: 0.1 }, C.VICTOR_HOME).svg + bb(960, 960, 0.8, 'focus') + W.rabbit(1060, 960, 0.8), { front: D.cotFront });
  if (has(l, 'Noah. Please', 'give him that key')) return compose(D, push(2.0, 2.2, 1250, 560, t), figure(1250, 905, 0.85, { ...alive(t, 2, 'worried', A.open), crouch: 0.8 }, C.VICTOR_HOME).svg + bb(960, 960, 0.8, 'focus') + W.rabbit(1060, 960, 0.8), { front: D.cotFront });
  if (has(l, 'You look at him', 'saving all year')) return compose(D, push(2.6, 3.0, 980, 860, t), bb(960, 960, 0.8, 'focus') + W.rabbit(1060, 960, 0.8), { front: D.cotFront });
  if (has(l, 'Leo.')) return compose(D, push(2.4, 2.6, 980, 820, t), bb(960, 960, 0.8, 'focus') + W.rabbit(1060, 960, 0.8), { front: D.cotFront }) + bubble(1150, 230, 420, 170, 1000, 760, 'LEO.', 0.15, t);
  return compose(N, cams(t, k, { z: 1.2, cx: 1100, cy: 640 }, { z: 1.9, cx: 1250, cy: 560 }), V('worried').svg + bb(960, 960, 0.8, 'focus'), { front: N.cotFront }); }

// ---------- VIII · Leo ----------
function leoSec(t) { const l = LINE, k = K, D = W.nurseryN(G, 0.2);
  const vc = (ex, arm = A.rest, extra = {}) => figure(1250, 905, 0.85, { ...alive(t, 2, ex, arm, extra), crouch: 0.8 }, C.VICTOR_HOME);
  if (has(l, 'stops breathing')) return compose(D, push(2.6, 2.8, 1250, 560, t), vc('shock').svg + bb(960, 960, 0.8, 'focus'), { front: D.cotFront });
  if (has(l, 'How do you know that name')) return compose(D, push(1.9, 2.1, 1150, 640, t), vc('shock', A.reach).svg + bb(960, 960, 0.8, 'focus'), { front: D.cotFront });
  if (has(l, 'tap your chest twice', 'like a badge')) { const tap = Math.abs(Math.sin(t * 7)) * (t < 1.8 ? 1 : 0); return compose(D, push(2.4, 2.6, 960, 860, t), bb(960, 960, 0.8, 'focus') + `<ellipse cx="${f(960 + 10)}" cy="${f(920 + tap * 10)}" rx="24" ry="20" fill="${M.skinBaby.base}" stroke="${OUT}" stroke-width="4"/>`, { front: D.cotFront }) + words('TAP · TAP', 960, 230, 80, '#fff', 0.3, t, 0); }
  if (has(l, 'face breaks', "Oh God", "It's you")) return compose(D, push(2.4, 2.7, 1250, 520, t), vc(has(l, "It's you") ? 'worried' : 'shock', A.face).svg) + (has(l, "It's you") ? vig(0.7) : '');
  if (has(l, 'push the rabbit', 'pulls out the key')) { const pl = easeOut(clamp((t - 0.8) / 0.8)); const Vv = vc('worried', A.offer); return compose(D, push(1.8, 2.0, 1100, 760, t), Vv.svg + bb(960, 960, 0.8, 'focus') + W.rabbit(1080, 960, 0.8) + W.key(1080, lerp(900, 720, pl), 1.4, 70, 1), { front: D.cotFront }); }
  if (has(l, 'every locker in the hospital', 'stopped looking', "didn't want to know")) return compose(D, cams(t, k, { z: 1.7, cx: 1150, cy: 600 }, { z: 2.3, cx: 1250, cy: 520 }), vc('worried', has(l, "didn't want") ? A.face : A.open).svg + bb(960, 960, 0.8, 'focus'), { front: D.cotFront });
  if (has(l, 'point to the window', 'slap the tag')) { const B = figure(960, 905, 0.8, alive(t, 61, 'focus', A.point.map((q, i) => i ? { ...q, fwd: 1.0, out: 1.1 } : q)), C.NOAH1); return compose(D, push(1.3, 1.5, 1150, 520, t), B.svg + vc('shock').svg); }
  if (has(l, 'follows your finger', 'Central Station')) return compose(D, push(2.4, 3.2, 1520, 260, t), '') + words('CENTRAL STATION', 1200, 900, 70, '#fff', 0.3, t, 0);
  if (has(l, 'He drives')) { const Cc = W.car(G); return compose(Cc, camAt(1.1, 960, 560, { sx: Math.sin(t * 20) * 1.5 }), figure(820, 1180, 1.0, alive(t, 2, 'focus', A.reach), C.VICTOR_HOME).svg + figure(1150, 1260, 0.7, alive(t, 61, 'focus', A.rest), C.NOAH1).svg) + words('6:20 A.M.', 960, 200, 70, '#fff', 0.2, t, 0); }
  const LK = W.lockers(G, 1);
  if (has(l, 'Locker B-14 holds a box')) return compose(W.lockers(G, easeOut(clamp(t / 1.0))), push(1.3, 2.0, 600, 420, t), vic(900, 905, 0.85, 'focus', A.reach, {}, C.VICTOR_HOME).svg);
  if (has(l, 'envelope with his name', 'reads it out loud')) return insert(t, W.box(960, 900, 2.2) + W.envelope(960, 520, 2.4, -3, 'Dr. Hale'), '#2a2e3a');
  if (has(l, '"Dr. Hale.', 'Dr. Hale. If you', 'reading this', 'Whatever they told you', "couldn't say it", 'only one who ever knew', 'not your enemy', "I'm not your enemy")) { const L = ['Dr. Hale,', 'If you\'re reading this,', 'I couldn\'t say it to your face.', 'You were the only one', 'who ever knew my name.', 'Whatever they told you,', 'I\'m not your enemy.', '— Leo'];
    const sp = speakingNow(), u = sp && sp.who === 'victor' ? clamp((NOW - sp.start) / (sp.end - sp.start)) : 1; return insert(t, W.letter(680, 220, 1.0, -2, L.slice(0, Math.max(1, Math.ceil(u * L.length)))), '#2a2e3a'); }
  if (has(l, 'Under the letter', 'original Whitfield report', 'Voss\'s own order')) return insert(t, W.report(560, 260, 1.0, -4) + W.report(980, 300, 1.0, 5, 'INTERNAL AUDIT — DR. V. HALE', 'FORGED'), '#2a2e3a');
  if (has(l, 'An audit', 'forged')) return insert(t, W.report(760, 260, 1.1, 2, 'INTERNAL AUDIT — DR. V. HALE', 'FORGED'), '#2a2e3a') + words('FORGED', 960, 200, 100, '#e8584a', 0.4, t, 0);
  if (has(l, 'Twenty-three pages', 'handwriting on every one')) return insert(t, Array.from({ length: 7 }, (_, i) => W.report(420 + i * 120, 240 + (i % 2) * 40, 0.8, -8 + i * 3, 'PAGE ' + (i * 3 + 2) + ' / 23', 'G.V.')).join(''), '#2a2e3a') + words('23 PAGES', 960, 960, 80, '#fff', 0.3, t, 0);
  const sit = (ex, arm = A.rest) => figure(980, 905, 0.85, { ...alive(t, 2, ex, arm), crouch: 1, tilt: -0.05 }, C.VICTOR_HOME);
  if (has(l, 'slides to the floor')) return compose(LK, push(1.3, 1.6, 980, 640, t), sit('worried', A.face).svg + W.box(1260, 905, 0.8));
  if (has(l, 'Voss texted me', 'Stop him')) return has(l, 'Stop him') ? insert(t, W.phoneScreen(960, 560, 1.3, 1, 'V') + `<rect x="790" y="590" width="340" height="150" rx="16" fill="#fff"/><text x="960" y="640" text-anchor="middle" font-family="Liberation Sans" font-size="26" fill="#1a1a1a">The clerk is going</text><text x="960" y="676" text-anchor="middle" font-family="Liberation Sans" font-size="26" fill="#1a1a1a">to the newspapers.</text><text x="960" y="716" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="28" fill="#b0281e">Stop him.</text>`, '#14161c') : compose(LK, push(1.9, 2.1, 980, 560, t), sit('worried', A.open).svg + W.box(1260, 905, 0.8));
  if (has(l, 'coming to give me this')) return compose(LK, push(2.2, 2.4, 980, 520, t), sit('worried', A.glass).svg + W.box(1260, 905, 0.8)) + vig(0.65);
  if (has(l, "didn't call for help", 'still breathing', "hold my wife's hand")) return compose(W.garage(G), cams(t, k, { z: 1.1, cx: 960, cy: 650 }, { z: 1.4, cx: 960, cy: 600 }), vic(lerp(900, 1400, t / DUR), 1000, 0.9, 'worried', A.rest, { lift: [0.15 * Math.max(0, Math.sin(t * 7)), 0.15 * Math.max(0, -Math.sin(t * 7))] }).svg, { over: W.garage(G).over }) + coldMem + dim(0.2);
  if (has(l, 'forgive him', 'knows better')) return compose(LK, push(1.6, 1.9, 980, 560, t), sit('worried', A.rest).svg + W.box(1260, 905, 0.8)) + vig(0.7);
  return compose(D, cams(t, k, { z: 1.7, cx: 1150, cy: 600 }, { z: 2.3, cx: 1250, cy: 520 }), vc('worried').svg + bb(960, 960, 0.8, 'focus'), { front: D.cotFront }); }

// ---------- IX · Second Life ----------
function secondSec(t) { const l = LINE, k = K;
  if (has(l, 'Detective Ines Calder', 'confesses', 'both Voss', 'takes the box')) { const P = W.police(G); return compose(P, cams(t, k, { z: 1.0, cx: 960, cy: 560 }, { z: 1.5, cx: 1000, cy: 520 }), `<rect x="600" y="760" width="760" height="50" fill="#5a4a3a" stroke="${OUT}" stroke-width="4"/>` + W.box(980, 760, 0.7) + figure(700, 905, 0.85, alive(t, 2, 'worried', A.open), C.VICTOR_HOME).svg + figure(1250, 905, 0.85, alive(t, 6, 'focus', A.crossed), C.CALDER).svg, { over: tagL('DET. INES CALDER', t) }); }
  if (has(l, 'Voss is charged')) return compose(W.corridor(G), push(1.4, 1.6, 960, 560, t), voss(860, 905, 0.85, 'angry', [{ fwd: 0.3, out: 0, elbow: 1.2, inward: 1.6 }, { fwd: 0.3, out: 0, elbow: 1.2, inward: 1.6 }]).svg + figure(1150, 905, 0.85, alive(t, 6, 'focus', A.rest), C.CALDER).svg) + words('CHARGED', 960, 200, 110, '#e8584a', 0.3, t, 0);
  if (has(l, 'blames everything', 'handwriting on every page')) return compose(W.court(G), push(1.5, 1.7, 960, 520, t), voss(960, 905, 0.85, 'angry', A.point).svg) + (has(l, 'handwriting') ? words('HIS HANDWRITING', 960, 960, 70, '#fff', 0.3, t, 0) : '');
  const CT = W.court(G);
  const gallery = (rEx = 'smile') => { const Rf = figure(760, 905, 0.85, alive(t, 7, rEx, [R0, { fwd: 0.9, out: 0.2, elbow: 0.5, inward: 0.4 }]), C.RUTH);
    return Rf.svg + figure(1000, 905, 0.6, alive(t, 61, 'focus', [{ fwd: 0.9, out: 0.4, elbow: 0.3 }, R0]), C.NOAH1).svg + anna(1300, 905, 0.85, 'worried', A.rest).svg + `<rect x="300" y="820" width="1300" height="40" fill="#6a4a2e" stroke="${OUT}" stroke-width="4"/>`; };
  if (has(l, 'At the trial', 'gray-haired woman', 'takes your small hand')) return compose(CT, cams(t, k, { z: 1.2, cx: 960, cy: 560 }, { z: 1.8, cx: 880, cy: 600 }), gallery('smile'));
  if (has(l, 'Ruth Marsh', 'your mother')) return compose(CT, push(1.9, 2.1, 800, 480, t), gallery('smile'), { over: tagL('RUTH MARSH · YOUR MOTHER', t) });
  if (has(l, "doesn't know who you are", 'smiled at Leo')) return compose(CT, push(2.4, 2.6, 860, 480, t), gallery('smile'));
  if (has(l, 'feel like a ghost')) return compose(CT, push(2.0, 2.3, 1000, 640, t), gallery('smile')) + `<rect width="1920" height="1080" fill="#fff4d8" opacity=".12"/>`;
  if (has(l, 'Whitfield family', 'nine years late')) return compose(CT, cams(t, k, { z: 1.0, cx: 960, cy: 540 }, { z: 1.4, cx: 960, cy: 500 }), C.GUESTS.map((g, i) => figure(560 + i * 400, 905, 0.8, alive(t, 80 + i, 'worried', A.rest), g).svg).join('')) + words('THE TRUTH', 960, 200, 80, '#fff', 0.3, t, 0);
  if (has(l, 'convicted', 'Twelve years')) return compose(CT, push(1.5, 1.8, 960, 520, t), vic(960, 905, 0.85, 'worried', A.rest, {}, C.VICTOR_HOME).svg) + (has(l, 'Twelve') ? words('12 YEARS', 960, 200, 120, '#fff', 0.2, t, 0) : words('GUILTY', 960, 200, 120, '#e8584a', 0.4, t, 0));
  if (has(l, "Anna doesn't forgive", "doesn't abandon you")) { const D2 = figure(960, 905, 0.85, { ...alive(t, 3, 'worried', A.rest), arm3: null, arms: CRADLE }, C.ANNA); return compose(W.living(G), push(1.6, 1.8, 960, 520, t), D2.svg + figure(D2.hL[0], D2.hL[1] + 120, 0.4, alive(t, 61, 'smile', A.rest), C.NOAH1).svg); }
  const PR = W.prison(G);
  const booth = (vEx, nArm = A.rest, vArm = A.rest) => { const N6 = figure(700, 1010, 1.05, alive(t, 62, 'focus', nArm), C.NOAH6); return figure(1260, 905, 0.95, { ...alive(t, 2, vEx, vArm), look: [-0.3, 0.1], crouch: 0.6 }, C.VICTOR_PRISON).svg + W.counter.replace('y="860"', 'y="640"').replace('y="920"', 'y="700"') + W.glass(1) + N6.svg + W.counter; };
  if (has(l, 'prison visiting room', 'through the glass')) return compose(PR, push(1.2, 1.35, 980, 560, t), booth('worried'));
  if (has(l, 'Noah,', "don't deserve")) return compose(PR, push(1.9, 2.1, 1260, 470, t), booth('worried'));
  if (has(l, 'press your hand against the glass', 'only thing you can')) return compose(PR, push(1.35, 1.6, 980, 540, t), booth('worried', [R0, { fwd: 1.4, out: 0.35, elbow: 0.6, inward: 0.1 }], A.rest));
  if (has(l, 'Breathe, Dad')) return compose(PR, push(1.6, 1.75, 1000, 520, t), booth('worried', [R0, { fwd: 1.4, out: 0.35, elbow: 0.6, inward: 0.1 }], [R0, { fwd: 1.4, out: -0.2, elbow: 0.6, inward: 0.1 }])) + bubble(180, 200, 560, 170, 560, 470, 'BREATHE, DAD.', 0.2, t);
  if (has(l, "don't forgive him", "don't forget the garage")) return compose(PR, push(1.9, 2.1, 760, 560, t), booth('worried')) + vig(0.6);
  if (has(l, 'every breath', 'pretending he isn')) return compose(PR, push(1.45, 1.25, 980, 540, t), booth('worried')) + vig(0.6);
  if (has(l, 'tell me', 'in the comments', 'would you have forgiven')) return compose(PR, camAt(1.25, 980, 540), booth('neutral')) + dim(0.55 * clamp(t / 0.8)) + words('WOULD YOU HAVE FORGIVEN HIM?', 960, 540, 76, '#fff', 0.5, t, 0);
  return compose(PR, push(1.25, 1.4, 980, 540, t), booth('worried')); }

const SECS = { garage: garageSec, rebirth, key: keySec, study: studySec, man: manSec, friday: fridaySec, rabbit: rabbitSec, leo: leoSec, second: secondSec };
// on-screen cards and chapter chips (same pill + chip look as the 30 s opening)
const hud = (clock, chap) => `<g><rect x="${f(1860 - clock.length * 22 - 60)}" y="34" width="${clock.length * 22 + 60}" height="70" rx="35" fill="${M.label}" stroke="${OUT}" stroke-width="3.5"/><text x="1830" y="82" text-anchor="end" font-family="Liberation Mono" font-weight="bold" font-size="38" fill="#2e221c">${clock}</text></g><g><rect x="56" y="956" width="${chap.length * 21 + 64}" height="66" rx="33" fill="${M.chip}"/><text x="88" y="1000" font-family="Liberation Sans" font-weight="bold" font-size="32" fill="${M.label}">${chap}</text></g>`;
export function drawShot(info, t, g) { NOW = g; LINE = info.line; K = info.k; DUR = info.dur; G = g; TT = t;
  let v = SECS[info.sec](t);
  v += hud(info.card, info.chap);
  if (info.first && info.title) { const tk = easeOut((t - 0.15) / 1.0), op = clamp(t / 0.3) * clamp((DUR - t) / 0.4);
    v += `<g opacity="${f(op)}"><rect x="0" y="420" width="1920" height="200" fill="#1a1210" opacity=".35"/><text x="960" y="545" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif" font-weight="bold" font-size="76" letter-spacing="${f(28 - 18 * tk)}" fill="#f6eedc" stroke="${OUT}" stroke-width="9" paint-order="stroke">${info.title.toUpperCase()}</text></g>`; }
  return v; }
