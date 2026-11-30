// Motion test (5 short takes, ~30 s): a real walk cycle, keyframed acting with anticipation/overshoot, lip-sync from
// each character's own voice, listeners that react (look, nod, blink, take), never a frozen body.
import fs from 'fs';
import { figure, baby } from '../../ifsuperpower/src/characters/figure.mjs';
import { label } from '../../ifsuperpower/src/lib/components.mjs';
import { M } from '../../ifsuperpower/src/style/palette.mjs';
import { OUT } from '../../ifsuperpower/src/style/lines.mjs';
import * as SETS from '../src/sets.mjs';
import * as C from '../src/cast.mjs';
import { cake, flute, clipboard, whistle, blocks, starLamp, hud, bubble } from '../src/props.mjs';
import { compose, camAt, f, clamp, lerp, easeInOut, easeOut, spring, blink, breath } from '../src/base.mjs';
const ENV = JSON.parse(fs.readFileSync(new URL('./voices/env.json', import.meta.url)));

// ---------- motion toolkit ----------
const ease = (x) => easeInOut(clamp(x));
// keyframes: [[time, pose], ...]; numeric fields and nested arms are interpolated with ease-in-out + a small
// spring overshoot on arrival; strings (ex, mouth) switch at the key time
function act(t, keys) {
  let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const [ta, A] = keys[i], [tb, B] = keys[Math.min(i + 1, keys.length - 1)];
  const u = tb > ta ? clamp((t - ta) / Math.min(tb - ta, 0.45)) : 1, k = spring(u * 1.1) ;
  const mix = (a, b) => (typeof a === 'number' && typeof b === 'number' ? a + (b - a) * (t >= tb ? 1 : k) : Array.isArray(a) && Array.isArray(b) ? a.map((v, j) => mix(v, b[j])) : t >= tb ? b : a);
  const out = {}; for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) out[key] = key in A && key in B ? mix(A[key], B[key]) : (t >= tb ? B[key] ?? A[key] : A[key] ?? B[key]);
  return out;
}
const R = [[0.16, -0.32], [0.16, -0.32]];
// walk: contact/passing, hip sway, counter-rotating shoulders, arms opposite to legs, head counter-bob, two dips per cycle
function walk(t, sp = 7, amp = 0.55) { const p = t * sp, sL = Math.sin(p);
  return { lift: [Math.pow(Math.max(0, -sL), 1.4) * amp, Math.pow(Math.max(0, sL), 1.4) * amp], bob: 7 * (1 - Math.cos(2 * p)) / 2, tilt: -0.035 * sL,
    arms: [[0.16 + 0.22 * Math.max(0, sL), -0.3 - 0.8 * Math.max(0, sL)], [0.16 + 0.22 * Math.max(0, -sL), -0.3 - 0.8 * Math.max(0, -sL)]],
    headLag: [-2 * sL, 3 * Math.cos(2 * p)], hairLag: [-3 * Math.cos(p), 2 * Math.sin(2 * p)], sway: 9 * sL }; }
// settle after stopping: a damped overshoot of the bob
const settle = (t) => (t > 0 && t < 0.6 ? -10 * Math.exp(-t * 7) * Math.cos(t * 18) : 0);
// lip-sync + talking body: mouth from the voice envelope, small nods on stresses, eyebrow lifts on peaks
function talk(name, t) { const e = ENV[name], i = Math.floor(t * 30); if (!e || t < 0 || i >= e.length) return null;
  const lv = e[i], d = lv - (e[i - 2] || 0), m = lv > 0.5 ? 'open' : lv > 0.22 ? 'o' : lv > 0.08 ? 'smile' : 'neutral';
  return { mouth: m, headLag: [0, -Math.max(0, d) * 10], tilt: 0.02 * Math.sin(t * 5.3) }; }
const dur = (name) => ENV[name].length / 30;
// listener: looks at the speaker, blinks, small nods, breathing
const listen = (t, seed, at = 0.6) => ({ look: [at, 0.05 * Math.sin(t * 1.3 + seed)], blink: blink(t, seed), breath: breath(t, seed), headLag: [0, 2 * Math.max(0, Math.sin(t * 2.1 + seed))] });
// a "take": anticipation dip, then a jolt back + squash/stretch, then settle
const take = (t, t0) => { const u = t - t0; if (u < -0.12 || u > 0.7) return {}; if (u < 0) return { squash: 0.03, headLag: [0, 4] };
  const k = Math.exp(-u * 6); return { squash: -0.06 * k * Math.cos(u * 20), headLag: [0, -16 * k], bob: -8 * k }; };
const mergeP = (...ps) => { const o = {}; for (const p of ps) for (const [k, v] of Object.entries(p || {})) { if (k === 'headLag' && o.headLag) o.headLag = [o.headLag[0] + v[0], o.headLag[1] + v[1]]; else if ((k === 'bob' || k === 'tilt' || k === 'squash') && o[k] != null) o[k] += v; else o[k] = v; } return o; };
const FG = (x, y, s, P, who) => { const xs = x + (P.sway || 0) * s; return figure(xs, y, s, P, who); };

// ---------- the takes (local time t, global g) ----------
const TAKES = [];
// 1) Derek walks into the party, stops, lifts his glass (anticipation), toasts. Guests turn, then laugh one by one.
TAKES.push({ d: 7.4, chap: '0 · The Toast', age: 22, grudge: 100, voice: ['derek_toast', 1.9], draw(t, g) { const S = SETS.party(g);
  const wk = clamp(t / 1.7), x = lerp(1880, 1430, easeOut(wk)), walking = t < 1.7, ts = t - 1.9;
  let D = walking ? walk(t) : mergeP(act(t, [[1.7, { arms: R, ex: 'smug' }], [1.9, { arms: [[0.16, -0.32], [0.9, -1.6]], ex: 'smug' }], [2.1, { arms: [[0.16, -0.32], [2.3, 0.45]], ex: 'grin' }], [6.9, { arms: [[0.16, -0.32], [2.3, 0.45]], ex: 'grin' }]]), { bob: settle(t - 1.7), breath: breath(t, 2), blink: blink(t, 2) }, talk('derek_toast', ts) || {});
  if (walking) D = { ...D, ex: 'smug', blink: blink(t, 2) };
  const DF = FG(x, 900, 0.82, D, C.DEREK22);
  const laughAt = [3.2, 3.5, 3.8, 4.1], gs = C.GUESTS.map((gg, i) => { const turn = clamp((t - 0.6 - i * 0.15) / 0.4), laughing = t > laughAt[i];
    const P = mergeP(listen(t, 70 + i, lerp(-0.3, 0.8, turn)), { ex: laughing ? 'grin' : 'neutral', mouth: laughing ? (Math.sin(t * 16 + i) > 0 ? 'open' : 'grin') : undefined, arms: laughing ? [[0.35, -0.7 - 0.15 * Math.sin(t * 12 + i)], [0.55, -1.6]] : R, bob: laughing ? 4 * Math.abs(Math.sin(t * 9 + i)) : 0, tilt: laughing ? 0.05 * Math.sin(t * 9 + i) : 0 }, take(t, laughAt[i]));
    return fig(220 + i * 150 + (i > 1 ? 150 : 0), 860 - (i % 2) * 20, 0.62, P, gg); }).join('');
  const youP = mergeP(listen(t, 1, lerp(0, 0.9, clamp((t - 0.5) / 0.4))), act(t, [[0, { ex: 'smile' }], [2.0, { ex: 'smile' }], [3.3, { ex: 'neutral' }], [4.4, { ex: 'clench' }]]), take(t, 4.4), { arms: t > 4.4 ? [[0.28, -0.15], [0.28, -0.15]] : R });
  const you = fig(960, 935, 0.82, youP, C.YOU22);
  const cam = camAt(lerp(1.08, 1.22, ease((t - 1.5) / 4)), lerp(1400, 1180, ease((t - 1.6) / 2)), 600);
  return compose(S, cam, gs + you + cake(710, 900, 0.75, 3, 1, g) + DF.svg + (walking ? '' : flute(DF.hR[0], DF.hR[1] + 4, 0.9))); } });
// 2) Hospital: Derek leans in with the baby, "Hi, little champ. I'm your dad." Baby: blank -> take -> furious.
TAKES.push({ d: 5.6, chap: 'I · Not You', age: 0, grudge: 100, voice: ['derek_dad', 0.9], draw(t, g) { const S = SETS.maternity(g);
  const lean = act(t, [[0, { tilt: 0, crouch: 0 }], [0.6, { tilt: 0.06, crouch: 0.25 }], [4.2, { tilt: 0.06, crouch: 0.25 }], [4.8, { tilt: 0.02, crouch: 0.1 }]]);
  const D = mergeP({ arms: [[0.35, -2.2], [0.35, -2.2]], ex: 'grin', blink: blink(t, 5), breath: breath(t, 5), bob: 3 * Math.sin(t * 2.6) }, lean, talk('derek_dad', t - 0.9) || {});
  const DF = figure(1180, 905, 0.9, D, C.DEREK), cy = DF.hL[1];
  const bt = take(t, 2.2), bEx = t < 2.2 ? 'neutral' : t < 2.9 ? 'shock' : 'angry';
  const B = baby(1184 + Math.sin(t * 2.6) * 3, cy + 40 + (bt.headLag ? bt.headLag[1] * 0.4 : 0), 0.4, { ex: bEx, blink: t < 2 ? blink(t, 41) : 0, breath: breath(t, 41), look: t < 2.2 ? [0.3, -0.5] : [0.4, -0.6] }, C.BABY);
  const mayaP = mergeP(listen(t, 3, 0.7), act(t, [[0, { ex: 'smile', arms: R }], [3.4, { ex: 'grin', arms: [[0.4, -1.4], [0.16, -0.32]] }]]), take(t, 3.4), t > 3.4 ? { bob: 3 * Math.abs(Math.sin(t * 8)) } : {});
  const cam = camAt(lerp(1.5, 2.1, ease(t / 5.6)), lerp(1050, 1170, ease(t / 5.6)), lerp(560, 470, ease(t / 5.6)), { sx: t > 2.2 && t < 2.5 ? Math.sin(t * 70) * 6 : 0 });
  return compose(S, cam, fig(830, 880, 0.78, mayaP, C.MAYA_GOWN) + DF.svg + B.svg) + bubble(250, 220, 560, 170, 760, 480, 'NOT YOU!', 3.0, t); } });
// 3) Linda reads the chart, tilts her head, taps the clipboard: "This one's early. Typical."
TAKES.push({ d: 4.6, chap: 'I · Not You', age: 0, grudge: 100, voice: ['linda', 0.8], draw(t, g) { const S = SETS.maternity(g);
  const L = mergeP(act(t, [[0, { arms: [[0.16, -0.3], [0.9, -1.9]], ex: 'neutral', look: [0.2, 0.6] }], [0.7, { look: [-0.6, 0.2], ex: 'smug' }], [2.6, { arms: [[0.9, -1.2], [0.9, -1.9]], tilt: -0.06 }], [3.0, { arms: [[0.16, -0.3], [0.9, -1.9]], tilt: -0.03 }]]), { blink: blink(t, 7), breath: breath(t, 7) }, talk('linda', t - 0.8) || {});
  const LF = figure(1380, 905, 0.9, L, C.LINDA);
  const B = baby(900, 890, 0.75, { ex: t < 2.4 ? 'neutral' : 'pout', look: [0.8, -0.3], blink: blink(t, 41), breath: breath(t, 41) }, C.BABY);
  const cam = camAt(lerp(1.35, 1.55, ease(t / 4.6)), lerp(1120, 1220, ease(t / 4.6)), 600);
  return compose(S, cam, `<rect x="640" y="880" width="520" height="80" rx="20" fill="${M.white.base}" stroke="${OUT}" stroke-width="4"/>` + B.svg + LF.svg + clipboard(LF.hR[0] + 6, LF.hR[1] - 30, 0.9, t > 3.2 ? 2 : 0)) + (t > 3.2 ? `<g transform="translate(760 300) rotate(-3) scale(${f(0.6 + 0.4 * spring((t - 3.2) * 1.4))})"><text text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="96" fill="${M.lampStar.base}" stroke="${OUT}" stroke-width="8" paint-order="stroke">★★☆☆☆</text></g>` : ''); } });
// 4) Coach walks in, plants, points: "Slow. Second is just the first loser." Toddler glares; Derek deflates a beat later.
TAKES.push({ d: 6.4, chap: 'V · Coach Cole', age: 3, grudge: 70, voice: ['coach', 2.0], draw(t, g) { const S = SETS.living(g, 0);
  const walking = t < 1.8, x = lerp(1900, 1330, easeOut(clamp(t / 1.8)));
  const CP = walking ? { ...walk(t, 6.2, 0.5), ex: 'angry', blink: blink(t, 11) } : mergeP(act(t, [[1.8, { arms: [[0.9, -1.9], [0.9, -1.9]], ex: 'angry' }], [2.1, { arms: [[1.5, 0.05], [0.16, -0.3]], tilt: -0.04 }], [5.6, { arms: [[1.5, 0.05], [0.16, -0.3]], tilt: -0.04 }], [6.0, { arms: [[0.9, -1.9], [0.9, -1.9]], tilt: 0 }]]), { bob: settle(t - 1.8), breath: breath(t, 11), blink: blink(t, 11) }, talk('coach', t - 2.0) || {});
  const CF = FG(x, 905, 0.9, CP, C.COACH);
  const tod = mergeP(listen(t, 61, lerp(0.2, 0.9, clamp(t / 1.5))), { ex: t > 3.2 ? 'angry' : 'neutral', arms: t > 3.2 ? [[0.9, -1.9], [0.9, -1.9]] : R }, take(t, 3.2));
  const defl = clamp((t - 4.6) / 0.6), DP = mergeP(listen(t, 2, -0.6), { ex: t > 4.6 ? 'worried' : 'neutral', bob: -14 * ease(defl), tilt: 0.05 * ease(defl), look: t > 4.6 ? [0, 0.7] : [-0.6, 0], arms: R });
  const cam = camAt(lerp(1.15, 1.35, ease((t - 1.6) / 4)), lerp(1250, 1080, ease((t - 1.8) / 3)), 600);
  return compose(S, cam, fig(760, 905, 1.0, tod, C.TODDLER) + blocks(560, 905, 0.8, 3, t) + fig(1620, 905, 0.85, DP, C.DEREK) + CF.svg + whistle(CF.head[0], CF.head[1] + 150, 0.9)); } });
// 5) Rain, the bench: Priya "Is it really you?" -> the kid nods -> "Captain. Same as always." -> Priya laughs-cries and pulls in.
TAKES.push({ d: 6.6, chap: 'IX · Second Life', age: 8, grudge: 8, voice: [['priya', 0.4], ['kid', 2.6]], draw(t, g) { const S = SETS.park(g, 1);
  const hug = ease((t - 5.4) / 0.8);
  const PP = mergeP({ crouch: 1, blink: blink(t, 12), breath: breath(t, 12), look: [0.7, -0.1] }, act(t, [[0, { arms: [[0.45, -0.25], [0.45, -0.25]], ex: 'worried' }], [2.4, { ex: 'worried' }], [4.9, { ex: 'grin', arms: [[0.9, -0.6], [0.9, -0.6]] }], [5.4, { arms: [[1.05, -0.55], [1.05, -0.55]] }]]), take(t, 4.9), talk('priya', t - 0.4) || {}, t > 4.9 ? { bob: 3 * Math.abs(Math.sin(t * 9)), mouth: Math.sin(t * 14) > 0 ? 'open' : 'grin' } : {});
  const nod = t > 2.0 && t < 2.6 ? Math.sin((t - 2.0) * 16) * 10 : 0;
  const KP = mergeP(listen(t, 62, -0.6), { ex: t > 2.0 ? 'smile' : 'neutral', arms: R, headLag: [0, nod] }, talk('kid', t - 2.6) || {}, t > 5.4 ? { arms: [[1.0, -0.6], [1.0, -0.6]] } : {});
  const px = lerp(960, 1040, hug), kx = lerp(1250, 1140, hug);
  const cam = camAt(lerp(2.0, 2.4, ease(t / 6.6)), lerp(1080, 1090, ease(t / 6.6)), 580);
  return compose(S, cam, figure(px, 905, 0.85, PP, C.PRIYA_RAIN).svg + figure(kx, 905, 0.9, KP, C.KID).svg) + S.rain(g); } });
const fig = (x, y, s, P, who) => FG(x, y, s, P, who).svg;

export const TOTAL = TAKES.reduce((a, k) => a + k.d, 0);
export const VOICES = (() => { let a = 0; const out = []; for (const k of TAKES) { const vs = Array.isArray(k.voice[0]) ? k.voice : [k.voice]; for (const [n, o] of vs) out.push([n, a + o]); a += k.d; } return out; })();
export function draw(g) { let a = 0, i = 0; while (i < TAKES.length - 1 && g >= a + TAKES[i].d) { a += TAKES[i].d; i++; }
  const T = TAKES[i], t = g - a; let v = T.draw(t, g) + hud({ chap: T.chap, age: T.age, grudge: T.grudge }, t);
  if (t < 0.25 && i > 0) v += `<rect width="1920" height="1080" fill="#000" opacity="${f(1 - t / 0.25)}"/>`;
  if (t > T.d - 0.2 && i < TAKES.length - 1) v += `<rect width="1920" height="1080" fill="#000" opacity="${f((t - (T.d - 0.2)) / 0.2)}"/>`;
  return v; }
