// The five scenes, same story, blocking and timing as the v3 cut; every pixel goes through the style system.
import { f, clamp, lerp, sm, easeInOut, easeOut, easeIn, spring, rand, blink, breath } from '../lib/util.mjs';
import { layer, useCam, grade, chip, serif, label, ball, puff, contactShadow, tapered } from '../lib/components.mjs';
import { figure, baby, KID, BULLY, DOCTOR } from '../characters/figure.mjs';
import { yard, hospital, ward, nurseryRoom, duskOffice } from '../sets/sets.mjs';
import { OUT } from '../style/lines.mjs';
import { M } from '../style/palette.mjs';
import { TEX } from '../core.mjs';

// compose the depth planes: sky .15, mid .35 (0.7 px blur), back .7, floor + characters 1.0, foreground 1.25
function compose(S, cam, chars, o = {}) {
  useCam(cam);
  let v = layer(0.15, S.sky, cam) + layer(0.35, S.mid, cam, { filter: 'farblur' }) + (S.back ? layer(0.7, S.back, cam) : '') + layer(1, S.floor + chars + (o.front || ''), cam);
  if (o.fg) v += layer(1.25, o.fg, cam);
  return v + grade();
}
const camAt = (z, cx, cy, extra = {}) => ({ z, cx, cy, ax: 960, ay: 540, ...extra });
const still = (ex, arms) => ({ arms: arms || [[0.16, -0.3], [0.16, -0.3]], ex });
// head lag: the head trails the body by ~2.5 frames; hair trails the head by ~1.5 more
const lagFrom = (fn, t) => { const a = fn(t), b = fn(t - 2.5 / 30), c = fn(t - 4 / 30); return { headLag: [(b[0] - a[0]) * 0.6, (b[1] - a[1]) * 0.6], hairLag: [(c[0] - b[0]) * 0.5, (c[1] - b[1]) * 0.5] }; };

// ---------- 1. portrait: Dr. R. Hale at dusk ----------
const portrait = { name: 'portrait', dur: 4.0, draw(t) {
  const S = duskOffice(TEX, t), cam = camAt(1 + 0.06 * easeInOut(t / 4), 1000, 540);
  const warm = t > 2.3, bl = Math.max(blink(t, 11), t > 1.25 && t < 1.36 ? [0.6, 1, 0.5, 0][Math.round((t - 1.25) * 30)] || 0 : 0);
  const P = { ...still(warm ? 'smile' : 'neutral', [[0.08, -0.05], [0.08, -0.05]]), blink: bl, breath: breath(t, 1), tilt: 0.015 * Math.sin(t * 0.9), look: [lerp(-0.2, 0.15, sm((t - 0.8) / 0.8)), 0] };
  const D = figure(1010, 2270, 3.4, P, DOCTOR);
  const tk = easeOut((t - 0.6) / 1.4), sub = clamp((t - 1.7) / 0.4);
  const ui = (t > 0.6 ? `<text x="400" y="420" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif" font-weight="bold" font-size="62" letter-spacing="${f(26 - 18 * tk)}" fill="#f6eedc" stroke="${OUT}" stroke-width="9" paint-order="stroke" opacity="${f(tk)}">DR. R. HALE</text>` : '') +
    `<text x="400" y="470" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif" font-style="italic" font-size="30" fill="#f6eedc" stroke="${OUT}" stroke-width="5" paint-order="stroke" opacity="${f(sub)}">(he delivered you)</text>` + chip('I · The Hospital');
  return compose(S, cam, D.svg, { fg: S.fg() }) + ui; } };

// ---------- 2. walkout: the doctor leaves the hospital toward camera ----------
const walkPose = (t) => { const p = t * 6.5; return { arms: [[0.14 + 0.28 * Math.max(0, Math.sin(p)), -0.35], [0.14 + 0.28 * Math.max(0, -Math.sin(p)), -0.35]], lift: [Math.max(0, -Math.sin(p)) * 0.34, Math.max(0, Math.sin(p)) * 0.34], bob: Math.abs(Math.cos(p)), tilt: Math.sin(p) * 0.018 }; };
const walkout = { name: 'walkout', dur: 4.5, xin: 0.35, draw(t) {
  const open = easeInOut(t / 0.9), S = hospital(TEX, t, open), cam = camAt(1.18 + 0.06 * easeInOut(t / 4.5), 960, 700);
  const pos = (tt) => { const k = easeInOut((tt - 0.4) / 3.8), s = 0.4 + 0.42 * k; return [960 + Math.sin(tt * 1.2) * 14, 872 + 200 * k, s]; };
  const [x, y, s] = pos(t), W = walkPose(t), bobPx = (tt) => { const [, , ss] = pos(tt); return [0, -walkPose(tt).bob * 9 * ss]; };
  const P = { ...W, bob: W.bob * 9 * s, ex: 'neutral', blink: blink(t, 12), breath: breath(t, 2), ...lagFrom(bobPx, t) };
  const D = figure(x, y, s, P, DOCTOR);
  return compose(S, cam, D.svg, { fg: S.fg() }) + serif(120, 160, 'MARCH 2031', 80) + chip('I · The Hospital'); } };

// ---------- 3. door: the nursery doors slam (spring settle, dust, decaying shake, motion blur on the slam) ----------
const door = { name: 'door', dur: 2.4, xin: 0.35, mb: (t) => (t > 0.25 && t < 0.5 ? 3 : 1), draw(t) {
  const hit = t - 0.45, close = t < 0.45 ? easeIn(t / 0.45) : 1 - 0.045 * Math.exp(-hit * 7) * Math.abs(Math.sin(hit * 26));
  const S = ward(TEX, t, close, hit), sh = hit > 0 && hit < 0.45 ? Math.sin(hit * 85) * 16 * Math.exp(-hit * 7) : 0;
  const cam = camAt(1 + 0.04 * easeInOut(t / 2.4), 960, 600, { sx: sh, sy: sh * 0.6 });
  const dust = puff(760, 935, hit / 1.0, 60) + puff(1160, 935, (hit - 0.05) / 1.0, 60) + puff(960, 940, (hit - 0.02) / 0.8, 40);
  return compose(S, cam, dust, { fg: S.fg() }) + chip('I · The Hospital'); } };

// ---------- 4. playground (7 cuts) ----------
const runPose = (p, ex) => ({ arms: [[0.3 + 1.0 * Math.max(0, Math.sin(p)), -2.2 * Math.max(0.35, Math.sin(p))], [0.3 + 1.0 * Math.max(0, -Math.sin(p)), -2.2 * Math.max(0.35, -Math.sin(p))]], lift: [Math.max(0, -Math.sin(p)), Math.max(0, Math.sin(p))], bob: Math.abs(Math.cos(p)) * 14, tilt: Math.sin(p) * 0.04, ex });
const bullyAt = (x, y, t, got, ex, s = 1.2) => { const toss = got ? 0 : Math.abs(Math.sin(t * 5)), P = { ...still(ex || (got ? 'shock' : 'smug'), got ? [[0.5, -1.4], [0.5, -1.4]] : [[2.25 - toss * 0.12, 0.45], [0.22, -0.35]]), blink: blink(t, 22), breath: breath(t, 22), tilt: got ? 0 : -0.03 };
  const B = figure(x, y, s, P, BULLY); B.ball = [B.hL[0], B.hL[1] - 42 - toss * 110]; B.toss = toss; return B; };
const CUTS = [
  { d: 1.5, draw(t, S) { const cam = camAt(1.06 + 0.04 * easeInOut(t / 1.5), 930, 610), B = bullyAt(1160, 880, t, false);
    const K = figure(760, 905, 1.0, { ...still('angry', [[0.2, -0.5], [0.15, -0.45]]), tilt: 0.06, blink: blink(t, 21), breath: breath(t, 21), look: [0.8, -0.2] }, KID);
    const chars = contactShadow(B.ball[0], 884, 50, clamp((884 - B.ball[1]) / 300)) + B.svg + ball(B.ball[0], B.ball[1], 36, t * 200) + K.svg;
    return compose(S, cam, chars, { fg: S.fg(-80), front: t > 0.3 ? label(1360, 380, 'THE BULLY', 1500, 410, 1290, 520, clamp((t - 0.3) / 0.2)) : '' }) + (t < 1.3 ? serif(80, 170, 'FIVE YEARS LATER', 64) : ''); } },
  { d: 0.8, draw(t, S) { const K = figure(760, 905, 1.0, { ...still(t > 0.3 ? 'angry' : 'focus'), tilt: 0.06, breath: breath(t + 1.5, 21), look: [t > 0.3 ? 0 : 0.8, 0] }, KID);
    return compose(S, camAt(3.4 + 0.5 * easeOut(t / 0.8), K.head[0], K.head[1] + 8), K.svg); } },
  { d: 1.4, mb: () => 3, draw(t, S) { const k = easeOut(t / 1.4), s = 0.55 + 0.85 * k, y = 760 + 300 * k, p = t * 16;
    const pos = (tt) => [0, -Math.abs(Math.cos(tt * 16)) * 14]; const K = figure(960, y, s, { ...runPose(p, 'clench'), blink: 0, ...lagFrom(pos, t) }, KID);
    let rad = ''; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 + 0.3, r0 = 420 + ((t * 1400 + i * 97) % 500); rad += `<line x1="${f(960 + Math.cos(a) * r0)}" y1="${f(540 + Math.sin(a) * r0 * 0.6)}" x2="${f(960 + Math.cos(a) * (r0 + 160))}" y2="${f(540 + Math.sin(a) * (r0 + 160) * 0.6)}" stroke="#fff8ec" stroke-width="5" stroke-linecap="round" opacity=".45"/>`; }
    const dust = [0, 1, 2].map((i) => puff(960 + (i - 1) * 60 * s, y - 4, ((t * 3 + i * 0.33) % 1), 22 * s)).join(''), sh = Math.sin(p) * 4 * k;
    return compose(S, camAt(1.0, 960, 560, { sx: sh, sy: Math.abs(sh) }), dust + K.svg) + rad; } },
  { d: 0.8, draw(t, S) { const B = bullyAt(960, 900, t + 2, false, t > 0.25 ? 'shock' : 'smug');
    return compose(S, camAt(2.1 + 0.4 * easeOut(t / 0.8), 960, B.head[1] + 60), B.svg + ball(B.ball[0], B.ball[1], 36, t * 200)); } },
  { d: 1.25, mb: (t) => (t > 0.15 ? 3 : 1), draw(t, S) { const u = t < 0.12 ? t / 0.12 * 0.08 : 0.08 + 0.72 * sm((t - 0.12) / 1.13), bx = 1340;
    const got = u > 0.5, B = bullyAt(bx, 880, 0, got, got ? 'shock' : 'smug');
    const PA = { arms: [[2.7, 0.1], [2.7, 0.1]], lift: [0.9, 0.7], air: 1, ex: 'clench', tilt: 0 };
    const probe = figure(0, 900, 0.95, PA, KID), dx = probe.hR[0], dy = probe.hR[1] - 900, target = bullyAt(bx, 880, 0, false).ball;
    const midX = target[0] - dx - 20, apexY = target[1] - dy + 30, air = clamp((u - 0.08) / 0.84);
    const jx = midX + (u < 0.5 ? (u - 0.5) * 760 : -(u - 0.5) * 420), jy = 900 - Math.sin(Math.PI * air) / Math.sin(Math.PI * (0.42 / 0.84)) * (900 - apexY);
    const stretch = u < 0.08 ? -0.05 * (u / 0.08) : u < 0.2 ? 0.05 * (1 - (u - 0.08) / 0.12) : 0;
    const P = u < 0.08 ? { ...still('clench', [[0.4, -0.6], [0.4, -0.6]]), crouch: u / 0.08, squash: stretch } : { ...PA, arms: got ? [[0.6, -2.0], [2.6, 0.2]] : PA.arms, ex: got ? 'grin' : 'clench', tilt: (u - 0.5) * 0.4, squash: stretch };
    const K = figure(jx, jy, 0.95, P, KID);
    const q = clamp((u - 0.47) / 0.06), bp = got ? [K.hR[0], K.hR[1] - 10] : [lerp(target[0], K.hR[0], q), lerp(target[1], K.hR[1] - 10, q)];
    let fx = ''; if (u > 0.5 && u < 0.64) { const k = spring((u - 0.5) * 4), cx = bp[0] + 64, cy = bp[1] - 64; fx = `<g transform="translate(${f(cx)} ${f(cy)}) scale(${f(0.6 * k)})"><path d="M 0 -110 l 22 64 l 64 -12 l -42 50 l 32 60 l -64 -28 l -44 54 l 0 -70 l -64 -26 l 68 -20 Z" fill="${M.stripe.base}" stroke="${OUT}" stroke-width="3.5" vector-effect="non-scaling-stroke" paint-order="stroke"/></g>`; }
    const chars = B.svg + K.svg + ball(bp[0], bp[1], 36, t * 300) + fx + puff(midX - 380, 906, u / 0.3, 46);
    const z = 1.05 + 0.2 * Math.sin(Math.PI * air);
    return compose(S, camAt(z, lerp(midX - 120, midX + 120, u), lerp(640, 500, Math.sin(Math.PI * air)), { rot: -3 * Math.sin(Math.PI * u) }), chars) + (u > 0.5 && u < 0.535 ? `<rect width="1920" height="1080" fill="#fff8e6" opacity=".45"/>` : ''); } },
  { d: 1.2, draw(t, S) { const B = bullyAt(1080, 820, 3, true, 'shock');
    const land = spring(t * 1.6), sq = t < 0.3 ? 0.06 * (1 - land) : 0;
    const P = t < 0.25 ? { ...still('grin', [[0.6, -1.6], [0.5, -0.4]]), crouch: 0.8 * (1 - t / 0.25), squash: sq } : { ...still('grin', [[0.7, -2.0], [0.2, -0.3]]), blink: blink(t, 23), breath: breath(t, 23), squash: sq };
    const K = figure(700, 1000, 1.15, P, KID), sh = t < 0.3 ? Math.sin(t * 80) * 14 * (1 - t / 0.3) : 0;
    const chars = B.svg + K.svg + ball(K.hL[0] + 30, K.hL[1] - 10, 40, 0) + puff(700, 1004, t / 0.5, 50);
    return compose(S, camAt(1.15, 900, 620, { sx: sh, sy: sh * 0.5 }), chars, { fg: S.fg(-160) }); } },
  { d: 1.5, draw(t, S) { const K = figure(1500, 1000, 1.15, { ...still('grin', [[0.7, -2.0], [0.2, -0.3]]), blink: blink(t + 2, 23), breath: breath(t, 23), tilt: -0.02 + 0.03 * spring(t * 1.5) * 0.3 }, KID);
    const k = spring((t - 0.25) * 1.2), txt = t > 0.25 ? `<g transform="translate(520 380) rotate(-4) scale(${f(0.7 + 0.3 * k)})"><text x="0" y="0" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="140" fill="#fff" stroke="${OUT}" stroke-width="10" paint-order="stroke">MINE.</text></g>` : '';
    return compose(S, camAt(2.3 + 0.2 * easeInOut(t / 1.5), K.head[0] - 60, K.head[1] + 70), K.svg + ball(K.hL[0] + 30, K.hL[1] - 10, 40, 0)) + txt; } },
];
const PGD = CUTS.reduce((a, c) => a + c.d, 0);
const cutAt = (t) => { let a = 0; for (const c of CUTS) { if (t < a + c.d || c === CUTS[CUTS.length - 1]) return [c, t - a]; a += c.d; } };
const playground = { name: 'playground', dur: PGD, mb: (t) => { const [c, lt] = cutAt(t); return c.mb ? c.mb(lt) : 1; },
  draw(t) { const [c, lt] = cutAt(t), S = yard(TEX, t); return c.draw(lt, S) + chip('II · The Playground'); } };

// ---------- 5. nursery: extreme close-up on your eyes, then the pull-back ----------
const nursery = { name: 'nursery', dur: 4.5, draw(t) {
  const S = nurseryRoom(TEX, t), k = easeInOut((t - 1.5) / 2.3), z = lerp(4.0, 1.0, k);
  const bl = t > 0.8 && t < 0.92 ? [0.6, 1, 0.5, 0][Math.round((t - 0.8) * 30)] || 0 : blink(t, 31);
  const Bb = baby(960, 960, 1.25, { ex: t < 1.2 ? 'pout' : 'angry', blink: bl, breath: breath(t, 31), look: t < 1.2 ? [-0.5, 0] : [0.5, 0] });
  const cam = camAt(z, 960, lerp(Bb.head[1] + 6, 560, k));
  const bars = z > 2 ? `<g filter="url(#fgblur)">${S.cotFront}</g>` : S.cotFront;
  const lab = label(1220, 300, 'YOU · AGE 0', 1380, 340, 1170, 520, clamp((t - 3.0) / 0.3));
  return compose(S, cam, Bb.svg, { front: bars }) + (t > 3 ? lab : '') + chip('I · The Hospital'); } };

export const SCENES = [portrait, walkout, door, playground, nursery];
