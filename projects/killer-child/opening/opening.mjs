// The first 30 s of "What If You Were Reborn as Your Killer's Only Child?" (v2): rigged hands (wrist pivot, palm, thumb,
// fingers, 4 poses, held objects ride the hand), eased/arced/lagged arm motion with overshoot, idle breathing + blinks,
// a 24-frame walk cycle with planted feet, no black longer than 12 frames, a phone close-up, the car edge in the
// floor shot, and the delivery room labelled as such.
import fs from 'fs';
import { figure, handSVG } from '../../ifsuperpower/src/characters/figure.mjs';
import { M } from '../../ifsuperpower/src/style/palette.mjs';
import { OUT } from '../../ifsuperpower/src/style/lines.mjs';
import { compose, camAt, f, clamp, lerp, easeOut, blink, breath, spring } from '../../enemy-baby/src/base.mjs';
import { easeIn, easeInOut } from '../../ifsuperpower/src/lib/util.mjs';
import { garage, VICTOR } from '../takes/takes.mjs';
const TL = JSON.parse(fs.readFileSync(new URL('./timeline.json', import.meta.url)));
export const TOTAL = TL.total;
const ease = (x) => easeInOut(clamp(x));
const talkV = (id, g) => { const s = TL[id]; if (!s || g < s.start || g >= s.end) return null; const e = s.env, i = Math.floor((g - s.start) * 30), lv = e[i] || 0, d = lv - (e[i - 2] || 0);
  return { mouth: lv > 0.5 ? 'open' : lv > 0.22 ? 'o' : lv > 0.08 ? 'smile' : 'neutral', headLag: [0, -Math.max(0, d) * 8] }; };
// ---------- arm motion: keyed poses, ease in-out, shoulder leads / elbow +2 frames / wrist +4 frames, spring settle
// key: [time, {arms:[[sh,el],[sh,el]], wrist:[a,b]}]. Returns { arms, wrist } for time t.
function armTrack(t, keys) {
  const at = (tt) => { let i = 0; while (i < keys.length - 1 && tt >= keys[i + 1][0]) i++; const [ta, A] = keys[i], [tb, B] = keys[Math.min(i + 1, keys.length - 1)];
    if (tb <= ta || tt >= tb) return [A, B, 1]; const d = Math.min(tb - ta, 0.5), u = clamp((tt - (tb - d)) / d); return [A, B, u]; };
  const mixJ = (j, lag, sp) => [0, 1].map((side) => { const [A, B, u] = at(t - lag), a = A.arms[side][j], b = B.arms[side][j];
    const k = sp ? spring(u * 1.25, 160, 13) : ease(u); return a + (b - a) * k; });
  const sh = mixJ(0, 0, false), el = mixJ(1, 2 / 30, false), wr = [0, 1].map((side) => { const [A, B, u] = at(t - 4 / 30); const a = (A.wrist || [0, 0])[side], b = (B.wrist || [0, 0])[side]; return a + (b - a) * spring(u * 1.25, 160, 11); });
  // arcs: the hand travels on a curve because shoulder and elbow move at different times; add a tiny lift mid-move
  return { arms: [[sh[0], el[0]], [sh[1], el[1]]], wrist: wr }; }
function arm3Track(t, keys) {
  const at = (tt) => { let i = 0; while (i < keys.length - 1 && tt >= keys[i + 1][0]) i++; const [ta, A] = keys[i], [tb, B] = keys[Math.min(i + 1, keys.length - 1)];
    if (tb <= ta || tt >= tb) return [A, B, 1]; const d = Math.min(tb - ta, 0.5); return [A, B, clamp((tt - (tb - d)) / d)]; };
  const f3 = (side, key, lag) => { const [A, B, u] = at(t - lag), a = A.a3[side][key] || 0, b = B.a3[side][key] || 0; return a + (b - a) * ease(u); };
  const arm3 = [0, 1].map((sd) => ({ fwd: f3(sd, 'fwd', 0), out: f3(sd, 'out', 0), elbow: f3(sd, 'elbow', 2 / 30), inward: f3(sd, 'inward', 2 / 30) }));
  const wrist = [0, 1].map((sd) => { const [A, B, u] = at(t - 4 / 30); const a = (A.wrist || [0, 0])[sd], b = (B.wrist || [0, 0])[sd]; return a + (b - a) * spring(u * 1.25, 160, 11); });
  return { arm3, wrist }; }
const vig = (op = 0.6) => `<defs><radialGradient id="vigO" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#05080c" stop-opacity="0"/><stop offset="1" stop-color="#05080c" stop-opacity="${op}"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#vigO)"/>`;
const lids = (k) => k <= 0.001 ? '' : `<path d="M 0 0 L 1920 0 L 1920 ${f(560 * k)} Q 960 ${f(700 * k)} 0 ${f(560 * k)} Z" fill="#06070a"/><path d="M 0 1080 L 1920 1080 L 1920 ${f(1080 - 540 * k)} Q 960 ${f(1080 - 660 * k)} 0 ${f(1080 - 540 * k)} Z" fill="#06070a"/>`;
const hud = (clock, chap) => `<g><rect x="${f(1860 - clock.length * 22 - 60)}" y="34" width="${clock.length * 22 + 60}" height="70" rx="35" fill="${M.label}" stroke="${OUT}" stroke-width="3.5"/><text x="1830" y="82" text-anchor="end" font-family="Liberation Mono" font-weight="bold" font-size="38" fill="#2e221c">${clock}</text></g><g><rect x="56" y="956" width="${chap.length * 21 + 64}" height="66" rx="33" fill="${M.chip}"/><text x="88" y="1000" font-family="Liberation Sans" font-weight="bold" font-size="32" fill="${M.label}">${chap}</text></g>`;
// ---------- held objects, drawn in the hand's local frame (+x = along the fingers) ----------
const KEY = (swing) => (r) => `<g transform="translate(${f(r * 0.9)} ${f(-r * 0.2)}) rotate(${f(70 + swing)})"><circle cx="0" cy="0" r="${f(r * 0.32)}" fill="#d4a845" stroke="${OUT}" stroke-width="3" vector-effect="non-scaling-stroke"/><circle cx="0" cy="0" r="${f(r * 0.13)}" fill="${M.paper.base}"/><path d="M ${f(r * 0.3)} ${f(-r * 0.08)} L ${f(r * 1.45)} ${f(-r * 0.08)} L ${f(r * 1.45)} ${f(r * 0.22)} L ${f(r * 1.25)} ${f(r * 0.22)} L ${f(r * 1.25)} ${f(r * 0.08)} L ${f(r * 1.05)} ${f(r * 0.08)} L ${f(r * 1.05)} ${f(r * 0.24)} L ${f(r * 0.85)} ${f(r * 0.24)} L ${f(r * 0.85)} ${f(r * 0.08)} L ${f(r * 0.3)} ${f(r * 0.08)} Z" fill="#d4a845" stroke="${OUT}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M ${f(-r * 0.2)} ${f(r * 0.25)} L ${f(-r * 0.5)} ${f(r * 0.9)}" stroke="#6a5a48" stroke-width="2.5"/><g transform="translate(${f(-r * 0.5)} ${f(r * 0.9)}) rotate(${f(-70 - swing * 1.6)})"><rect x="${f(-r * 0.7)}" y="0" width="${f(r * 1.4)}" height="${f(r * 0.8)}" rx="${f(r * 0.1)}" fill="#f2e6c8" stroke="${OUT}" stroke-width="3" vector-effect="non-scaling-stroke"/><text x="0" y="${f(r * 0.55)}" text-anchor="middle" font-family="Liberation Mono" font-weight="bold" font-size="${f(r * 0.42)}" fill="#3a2a1a" transform="rotate(180 0 ${f(r * 0.4)})">B-14</text></g></g>`;
const PHONE = (lit) => (r) => `<g transform="translate(${f(r * 1.55)} ${f(-r * 0.2)}) rotate(90)"><rect x="${f(-r * 0.62)}" y="${f(-r * 1.15)}" width="${f(r * 1.24)}" height="${f(r * 2.3)}" rx="${f(r * 0.18)}" fill="#22242c" stroke="${OUT}" stroke-width="3" vector-effect="non-scaling-stroke"/><rect x="${f(-r * 0.5)}" y="${f(-r * 0.98)}" width="${f(r)}" height="${f(r * 1.9)}" rx="${f(r * 0.06)}" fill="${lit ? '#a8d8f8' : '#14161c'}"/>${lit ? `<text x="0" y="0" text-anchor="middle" dominant-baseline="central" font-family="Liberation Sans" font-weight="bold" font-size="${f(r * 1.1)}" fill="#1a2a4a" transform="translate(0 ${f(-r * 0.45)}) rotate(-90)">V</text>` : ''}</g>`;
// Leo's own forearm + hand from the bottom of the frame (POV): a sleeve tube from off-screen to the wrist, then a rigged hand
function povArm(base, wrist, ang, side, hr, pose, held, sleeve = 'teeBlue') { const dx = wrist[0] - base[0], dy = wrist[1] - base[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, w0 = hr * 1.5, w1 = hr * 1.05;
  const tube = `M ${f(base[0] + nx * w0)} ${f(base[1] + ny * w0)} L ${f(wrist[0] + nx * w1)} ${f(wrist[1] + ny * w1)} L ${f(wrist[0] - nx * w1)} ${f(wrist[1] - ny * w1)} L ${f(base[0] - nx * w0)} ${f(base[1] - ny * w0)} Z`;
  const cuff = `M ${f(wrist[0] + nx * w1 * 1.05)} ${f(wrist[1] + ny * w1 * 1.05)} L ${f(wrist[0] - nx * w1 * 1.05)} ${f(wrist[1] - ny * w1 * 1.05)}`;
  return `<path d="${tube}" fill="${M[sleeve].base}" stroke="${OUT}" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M ${f(base[0])} ${f(base[1])} L ${f(wrist[0])} ${f(wrist[1])} L ${f(wrist[0] - nx * w1)} ${f(wrist[1] - ny * w1)} L ${f(base[0] - nx * w0)} ${f(base[1] - ny * w0)} Z" fill="${M[sleeve].shadow}"/>` +
    handSVG(wrist, ang, side, hr, 'skin', pose, held) + `<path d="${cuff}" stroke="${OUT}" stroke-width="4" vector-effect="non-scaling-stroke"/>`; }

// A) 0 – 4.5 s: the garage through your eyes. Push-in 1.0 -> 1.08 on Victor's face; your left hand holds out the
//    swinging B-14 key, your right hand taps your badge twice; his phone buzzes; close-up on "V"; he grabs your collar
//    (fists), hesitates, pushes.
const RL = { fwd: 0.25, out: 0.05, elbow: 0.45, inward: 0.2 }, KEYARM = { fwd: 1.05, out: 0.1, elbow: 0.55, inward: 0.3 }, PH = { fwd: 0.85, out: 0.1, elbow: 1.75, inward: 0.65 };
const GRAB = { fwd: 1.35, out: 0.12, elbow: 0.65, inward: 0.4 }, GRAB2 = { fwd: 1.3, out: 0.12, elbow: 0.75, inward: 0.42 }, PUSH = { fwd: 1.52, out: 0.15, elbow: 0.1, inward: 0.25 };
const VK = [[0, { a3: [RL, KEYARM], wrist: [0.1, -0.3] }], [1.35, { a3: [PH, KEYARM], wrist: [-0.3, -0.1] }], [2.85, { a3: [PH, KEYARM], wrist: [-0.3, -0.1] }],
  [3.05, { a3: [GRAB, GRAB], wrist: [0.3, -0.3] }], [4.0, { a3: [GRAB2, GRAB2], wrist: [0.2, -0.2] }], [4.25, { a3: [PUSH, PUSH], wrist: [-0.2, -0.2] }]];
function victorGarage(t, g, cam0) { const A = arm3Track(t, VK), phoneOut = t > 1.35 && t < 3.0, grab = t > 3.0;
  const P = { ...A, ex: t < 2.05 ? 'neutral' : t < 2.9 ? 'shock' : t < 4.0 ? 'clench' : t < 4.15 ? 'worried' : 'clench', look: t < 1.4 ? [0, 0.1] : t < 2.9 ? [0.15, 0.85] : [0, 0],
    blink: t < 2.05 ? blink(t, 21) : 0, breath: breath(t, 21), hands: [grab ? 'fist' : phoneOut ? 'hold' : 'relaxed', grab ? 'fist' : 'hold'], hold: [phoneOut ? PHONE(t > 1.6) : null, grab ? null : KEY(14 * Math.sin(t * 5.1) + 6 * Math.sin(t * 2.3))],
    tilt: t > 3.05 && t < 4.2 ? 0.015 * Math.sin(t * 29) : 0.006 * Math.sin(t * 1.3), headLag: [0.8 * Math.sin(t * 0.9), 0] };
  return figure(960, 2060, 2.45, P, VICTOR); }
function garageScene(t, g) { const S = garage(g), push = t > 4.25, lead = push ? easeIn((t - 4.25) / 0.22) : 0, grab = clamp((t - 3.05) / 0.4);
  const V = victorGarage(t, g);
  const cam = camAt(lerp(1.0, 1.08, ease(t / 4.2)) + grab * 0.06 - lead * 0.5, 960, 700 - lead * 260, { rot: lead * 14, sx: (t > 1.35 && t < 2.0 ? Math.sin(t * 90) * 1.2 : 0) + (t > 3.05 && t < 4.25 ? Math.sin(t * 40) * 2.5 : 0) });
  let v = compose(S, cam, V.svg + (t > 1.6 && t < 3.0 ? `<ellipse cx="${f(V.head[0])}" cy="${f(V.head[1])}" rx="220" ry="240" fill="#a8d8f8" opacity="${f(0.13 * clamp((t - 1.6) / 0.3))}"/>` : ''), { over: S.over });
  return v + vig(); }
// A2) 2.05 – 2.85 s (inserted): close-up of the phone in his hand — one letter, V
function phoneCU(t) { const S = garage(t + 2), V = victorGarage(t + 2.05, t), hR = V.hL;
  const cam = camAt(lerp(2.9, 3.15, ease(t / 0.8)), hR[0] - 40, hR[1] - 10, { sx: Math.sin(t * 70) * 1.2 });
  return compose(S, cam, V.svg, { over: S.over }) + `<rect width="1920" height="1080" fill="#a8d8f8" opacity=".05"/>` + vig(0.7); }
// B) the fall (1.2 s, impacts), ≤ 12 frames of near-black, then the floor shot
function fall(t) { const k = clamp(t / 1.2), hit = [0.3, 0.62, 0.9].some((h) => Math.abs(k - h) < 0.035); let v = `<rect width="1920" height="1080" fill="#5a6468"/>`;
  for (let i = -2; i < 10; i++) { const y = ((i * 180 + t * 2600) % 2160) - 540; v += `<rect x="-200" y="${f(y)}" width="2400" height="120" fill="#8a9296"/><rect x="-200" y="${f(y)}" width="2400" height="22" fill="#e8c84a"/><rect x="-200" y="${f(y + 120)}" width="2400" height="60" fill="#3e464a"/>`; }
  return `<g transform="rotate(${f(-20 + 140 * k)} 960 540) scale(1.6)" transform-origin="960 540">${v}</g><rect width="1920" height="1080" fill="#000" opacity="${f(hit ? 0.55 : 0.1 + 0.5 * k)}"/>`; }
// C) on your back at the foot of the stairs. From the first frame: a car's bumper + wheel on the left, the bottom step
//    on the right, the tube light above. His face above you: "I'm sorry, Leo. Breathe."
const CAR = `<g><rect x="-80" y="560" width="520" height="700" rx="60" fill="#3a4a64" stroke="${OUT}" stroke-width="5"/><rect x="-80" y="560" width="520" height="80" rx="30" fill="#c8ccd0" stroke="${OUT}" stroke-width="4"/><circle cx="250" cy="1000" r="170" fill="#1e1e22" stroke="${OUT}" stroke-width="5"/><circle cx="250" cy="1000" r="80" fill="#8a9098" stroke="${OUT}" stroke-width="4"/><rect x="330" y="660" width="90" height="46" rx="12" fill="#ffd890" stroke="${OUT}" stroke-width="3"/><ellipse cx="380" cy="690" rx="160" ry="70" fill="#ffd890" opacity=".18"/></g>`;
const STEP = `<g><path d="M 1500 1080 L 1560 820 L 1980 820 L 1980 1080 Z" fill="#8a9296" stroke="${OUT}" stroke-width="4"/><path d="M 1560 820 L 1980 820 L 1980 850 L 1553 850 Z" fill="#e8c84a"/></g>`;
function above(g) { const u = g - TL.fallEnd, open = ease(u / 0.35);
  const OV = { fwd: 0.95, out: 0.12, elbow: 0.5, inward: 0.25 }, OV2 = { fwd: 1.1, out: 0.1, elbow: 0.75, inward: 0.35 };
  const A = arm3Track(u, [[0, { a3: [OV, OV] }], [1.2, { a3: [OV2, OV], wrist: [0.3, 0] }], [3.0, { a3: [OV, OV] }]]);
  const P = { ...A, ex: 'worried', blink: blink(u, 23), breath: breath(u, 23), look: [0, 0.9], crouch: 0.4, hands: ['relaxed', 'relaxed'], ...(talkV('v1', g) || {}), tilt: 0.015 * Math.sin(g * 1.7) };
  const V = figure(0, 0, 2.4, P, VICTOR);
  let inner = `<rect x="-1000" y="-1000" width="3000" height="3000" fill="#7a8488"/><rect x="200" y="140" width="1520" height="30" rx="14" fill="#f4fbff"/><ellipse cx="960" cy="150" rx="900" ry="180" fill="#dff4ff" opacity=".35"/>`;
  inner += `<g transform="translate(${f(960 - V.head[0])} ${f(470 - V.head[1])})">${V.svg}</g>`;
  return `<g transform="rotate(8 960 540)">${inner}</g>${CAR}${STEP}<rect width="1920" height="1080" fill="#000" opacity="${f(0.85 * (1 - open))}"/>${lids(0.14 + 0.08 * Math.sin(g * 1.7))}${vig(0.7)}`; }
// D) "Then he walks away." Floor-level: you see him from behind, he walks to the stairwell door. 24-frame walk cycle
//    (0.8 s per stride) with contact / down / passing / up, planted feet, bob, counter-swing arms (1.5-frame lag),
//    hip/shoulder counter-rotation, steady head. Lids slowly close.
export function walkState(tt, y0, stride, scale) { const T = 24 / 30, p = ((tt / T) % 1 + 1) % 1, n = Math.floor(tt / T), half = T / 2, v = stride / half; // px per s (one step per half cycle)
  const bodyY = y0 - v * tt, bob = 7 * (0.5 - 0.5 * Math.cos(4 * Math.PI * p));                       // low at down (p≈.1), high at up (p≈.35)
  // footprints: left contacts at k*T, right at k*T + half; a foot lands stride/2 ahead (up-screen) of the body
  const foot = (phase0) => { const q = ((tt - phase0) / T % 1 + 1) % 1, k = Math.floor((tt - phase0) / T), land = y0 - v * (k * T + phase0) - stride / 2;
    if (q < 0.5) return { y: land, lift: 0 };                                                                       // stance: planted
    const s = (q - 0.5) / 0.5, next = land - 2 * stride, e = s * s * (3 - 2 * s); return { y: lerp(land, next, e), lift: Math.sin(Math.PI * s) }; }; // swing
  const L = foot(0), R = foot(half), arm = (ph) => 0.32 * Math.sin(2 * Math.PI * (p - 1.5 / 24) + ph);
  return { bodyY, bob, feet: [L.y - bodyY, R.y - bodyY], lift: [L.lift * 0.22, R.lift * 0.22], swing: [arm(0) / 0.32, arm(Math.PI) / 0.32], arms: [0, Math.PI].map((ph) => { const w = arm(ph) / 0.32; return [0.1 - 0.08 * w, -0.3 - 0.75 * Math.max(0, w) + 0.05 * Math.max(0, -w)]; }), tilt: 0.03 * Math.sin(2 * Math.PI * p), headLag: [-2.5 * Math.sin(2 * Math.PI * p), 0], sway: 6 * Math.sin(2 * Math.PI * p), p, n }; }
function walkAway(g, raw = false) { const u = g - TL.n2.start + 0.25, S = garage(g);
  const sc = lerp(1.05, 0.86, ease(u / 2.2)), W = walkState(u, 1040, 105, sc);
  const P = { arm3: W.swing.map((w) => ({ fwd: 0.42 * w, out: 0.07, elbow: 0.22 + 0.3 * Math.max(0, w), inward: 0.1 })), lift: W.lift, feet: W.feet.map((d) => d), bob: W.bob, tilt: W.tilt, headLag: W.headLag, ex: 'neutral', breath: 1, hands: ['relaxed', 'relaxed'] };
  const V = figure(1000, W.bodyY, sc, { ...P, hands: ['back', 'back'], wrist: W.swing.map((w) => -0.25 * w) }, { ...VICTOR, backView: true });
  const door = `<rect x="1180" y="150" width="300" height="600" fill="#5e6a70" stroke="${OUT}" stroke-width="4"/><rect x="1205" y="180" width="250" height="250" fill="#8ec0d8" opacity=".6"/><rect x="1205" y="720" width="250" height="30" fill="#3e464a"/><rect x="1230" y="100" width="200" height="40" rx="6" fill="#3a8a4a"/><text x="1330" y="130" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="26" fill="#fff">EXIT</text>`;
  const floor = `<rect x="-900" y="740" width="3800" height="900" fill="#7a8286"/><path d="M -900 900 L 2900 900" stroke="#e8c84a" stroke-width="10"/><path d="M 300 740 L 120 1700 M 1700 740 L 1880 1700" stroke="#e8c84a" stroke-width="8" opacity=".7"/>`;
  const SS = { ...S, floor: floor + door };
  const cam = camAt(1.05, 1000, 640, { rot: 6 });
  const base = compose(SS, cam, V.svg, { over: S.over }) + CAR; if (raw) return base; return base + lids(0.2 + 0.55 * ease((u - 0.8) / 1.6)) + vig(0.7); }
// E) "Darkness." Not a black screen: the inside of closed eyelids — a deep red-brown field that pulses with the
//    heartbeat, faint floaters. Then a crack of light floods white.
function dark(g) { const flood = clamp((g - (TL.n4.start - 0.5)) / 0.8), beat = Math.pow(Math.max(0, Math.sin((g - TL.n3.start) * Math.PI / 0.75)), 6);
  let v = `<g filter="url(#fgblur)">${walkAway(TL.n2.end - 0.7 + (g - TL.n2.end) * 0.12, true)}</g><rect width="1920" height="1080" fill="#6a1410" opacity="${f(0.55 + 0.12 * beat)}" style="mix-blend-mode:multiply"/><rect width="1920" height="1080" fill="#a8302a" opacity="${f(0.15 * beat)}"/>` + lids(0.5 - 0.05 * beat);
  return v + (flood > 0 ? `<rect width="1920" height="1080" fill="#fffaf2" opacity="${f(flood)}"/>` + lids((1 - flood) * 0.5) : ''); }
// F) the delivery room through the newborn's eyes: same Victor (same white coat and tie over his clothes), crying
//    with joy, a tear track on each cheek; his hands holding you at the bottom of the frame; slow push-in.
function delivery(g) { const u = g - TL.n4.start, white = clamp(1 - u / 1.6), sharp = clamp((u - 0.5) / 1.2);
  const HB = { fwd: 0.85, out: 0.15, elbow: 0.4, inward: 0.35 }, w0 = TL.n4.end - 1.6 - TL.n4.start, o0 = TL.v3.start - TL.n4.start;
  const BASE = { a3: [HB, HB], wrist: [0.2, 0.2] }, WIPE = { a3: [HB, { fwd: 0.9, out: 0.05, elbow: 2.5, inward: 0.9 }], wrist: [0.2, -0.3] }, WIPE2 = { a3: [HB, { fwd: 0.92, out: 0.05, elbow: 2.4, inward: 1.05 }], wrist: [0.2, -0.1] };
  const OPEN = { a3: [{ fwd: 0.55, out: 0.45, elbow: 1.1 }, { fwd: 0.55, out: 0.45, elbow: 1.1 }], wrist: [-0.4, -0.4] };
  const A = arm3Track(u, [[0, BASE], [w0, BASE], [w0 + 0.55, WIPE], [w0 + 0.85, WIPE2], [w0 + 1.15, WIPE], [w0 + 1.45, WIPE2], [w0 + 1.9, BASE], [o0 - 0.1, BASE], [o0 + 0.45, OPEN], [o0 + 1.5, OPEN], [o0 + 2.1, BASE]]);
  const P = { ...A, ex: g > TL.v2.start ? 'smile' : 'grin', blink: blink(u, 25), breath: breath(u, 25), look: [0, 0.3], tilt: 0.02 * Math.sin(u * 0.9), hands: ['relaxed', 'relaxed'], ...(talkV('v2', g) || talkV('v3', g) || {}) };
  const V = figure(0, 0, 2.75, P, VICTOR), z = lerp(1.0, 1.06, ease(u / 13));
  let inner = `<rect x="-1000" y="-1000" width="3000" height="3000" fill="#cfe2dc"/><rect x="-200" y="80" width="2300" height="40" fill="#f6fbff"/><ellipse cx="960" cy="100" rx="1100" ry="300" fill="#ffffff" opacity=".55"/><circle cx="420" cy="140" r="90" fill="#fff"/><circle cx="1500" cy="140" r="90" fill="#fff"/>`;
  inner += `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(-960 -540)"><g transform="translate(${f(960 - V.head[0])} ${f(430 - V.head[1])})">${V.svg}</g>`;
  // tears: wet lower lids + a glistening track from each eye's outer corner, drops collecting at the jaw
  const er = V.headR, ex0 = 960, ey0 = 430, run = clamp(u / 2.5);
  for (const sd of [-1, 1]) { const x = ex0 + sd * er * 0.52, y = ey0 + er * 0.08;
    inner += `<path d="M ${f(x - er * 0.16)} ${f(y)} Q ${f(x)} ${f(y + er * 0.06)} ${f(x + er * 0.16)} ${f(y)}" stroke="#d8f2ff" stroke-width="5" fill="none" opacity=".85"/>`;
    inner += `<path d="M ${f(x + sd * er * 0.06)} ${f(y + er * 0.04)} Q ${f(x + sd * er * 0.12)} ${f(y + er * 0.35 * run)} ${f(x + sd * er * 0.08)} ${f(y + er * 0.7 * run)}" stroke="#bfe6fb" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/><circle cx="${f(x + sd * er * 0.08)}" cy="${f(y + er * 0.7 * run)}" r="7" fill="#bfe6fb" stroke="#6aa8d0" stroke-width="2"/>`; }
  inner += '</g>';
  return `<g ${sharp < 0.5 ? 'filter="url(#fgblur)"' : ''}>${inner}</g><rect width="1920" height="1080" fill="#fffaf2" opacity="${f(white)}"/>${lids(blink(u, 77) * 0.95)}${vig(0.4)}`; }

TL.fallStart = 4.47; TL.fallEnd = 4.47 + 1.2 + 0.3; // 9 frames of near-black after the fall, then the floor shot
export function draw(g) { let v, clock = '11:47 P.M.', chap = 'I · The Garage';
  if (g < 2.05) v = garageScene(g, g);
  else if (g < 2.85) v = phoneCU(g - 2.05);
  else if (g < TL.fallStart) v = garageScene(g, g);
  else if (g < TL.fallStart + 1.2) v = fall(g - TL.fallStart);
  else if (g < TL.fallEnd) v = `<rect width="1920" height="1080" fill="#000"/>`;
  else if (g < TL.n2.start - 0.25) v = above(g);
  else if (g < TL.n2.end + 0.15) v = walkAway(g);
  else if (g < TL.n4.start + 0.3) { v = dark(g); return v; }
  else { v = delivery(g); clock = '11:58 P.M.'; chap = 'I · Three Floors Up'; }
  return v + hud(clock, chap); }
