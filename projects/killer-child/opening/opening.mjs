// The first 30 s of "What If You Were Reborn as Your Killer's Only Child?", in script order, timed to the narration
// (Iapetus) and Victor's own voice (Orus). Everything is seen through YOUR eyes: Leo in the garage, then the newborn.
import fs from 'fs';
import { figure } from '../../ifsuperpower/src/characters/figure.mjs';
import { M } from '../../ifsuperpower/src/style/palette.mjs';
import { OUT } from '../../ifsuperpower/src/style/lines.mjs';
import { compose, camAt, f, clamp, lerp, easeOut, blink, breath } from '../../enemy-baby/src/base.mjs';
import { easeIn } from '../../ifsuperpower/src/lib/util.mjs';
import { act, mergeP, key, phone, fist, garage, stairs, VICTOR, R, ease } from '../takes/takes.mjs';
const TL = JSON.parse(fs.readFileSync(new URL('./timeline.json', import.meta.url)));
export const TOTAL = TL.total;
const talkV = (id, g) => { const s = TL[id]; if (!s || g < s.start || g >= s.end) return null; const e = s.env, i = Math.floor((g - s.start) * 30), lv = e[i] || 0, d = lv - (e[i - 2] || 0);
  return { mouth: lv > 0.5 ? 'open' : lv > 0.22 ? 'o' : lv > 0.08 ? 'smile' : 'neutral', headLag: [0, -Math.max(0, d) * 8] }; };
const vig = (op = 0.6) => `<defs><radialGradient id="vigO" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#05080c" stop-opacity="0"/><stop offset="1" stop-color="#05080c" stop-opacity="${op}"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#vigO)"/>`;
// the eyelids of whoever we are (POV blink / waking up): two dark shapes closing from top and bottom
const lids = (k) => k <= 0.001 ? '' : `<path d="M 0 0 L 1920 0 L 1920 ${f(560 * k)} Q 960 ${f(700 * k)} 0 ${f(560 * k)} Z" fill="#06070a"/><path d="M 0 1080 L 1920 1080 L 1920 ${f(1080 - 540 * k)} Q 960 ${f(1080 - 660 * k)} 0 ${f(1080 - 540 * k)} Z" fill="#06070a"/>`;
const hud = (clock, chap) => `<g><rect x="${f(1860 - clock.length * 22 - 60)}" y="34" width="${clock.length * 22 + 60}" height="70" rx="35" fill="${M.label}" stroke="${OUT}" stroke-width="3.5"/><text x="1830" y="82" text-anchor="end" font-family="Liberation Mono" font-weight="bold" font-size="38" fill="#2e221c">${clock}</text></g><g><rect x="56" y="956" width="${chap.length * 21 + 64}" height="66" rx="33" fill="${M.chip}"/><text x="88" y="1000" font-family="Liberation Sans" font-weight="bold" font-size="32" fill="${M.label}">${chap}</text></g>`;

// A) 0 – 8.4: the garage, your eyes. Victor close; you tap your badge twice and hold out the key; his phone buzzes;
//    he reads "V", goes white, grabs your collar, hesitates, pushes. You fall. Black. You open your eyes on the ceiling.
function garageScene(t, g) { const S = garage(g);
  const P = mergeP(act(t, [[0, { ex: 'neutral', arms: [[0.16, -0.32], [0.16, -0.32]], look: [0, 0.1] }], [1.6, { arms: [[0.16, -0.32], [0.85, -2.2]], look: [0.1, 0.8], ex: 'neutral' }], [2.6, { ex: 'shock', look: [0, 0.5] }], [3.4, { ex: 'clench', arms: [[1.35, -1.2], [1.35, -1.2]], look: [0, 0] }], [4.1, { ex: 'worried' }], [4.25, { ex: 'clench' }]]),
    { blink: t < 2.6 ? blink(t, 21) : 0, breath: breath(t, 21), tilt: t > 3.4 && t < 4.3 ? 0.02 * Math.sin(t * 31) : 0 });
  const V = figure(960, 2350, 3.0, P, VICTOR), push = t > 4.3, lead = push ? easeIn((t - 4.3) / 0.22) : 0, grab = clamp((t - 3.4) / 0.35);
  const cam = camAt(1.0 + 0.05 * ease(t / 3) + grab * 0.12 - lead * 0.5, 960, 760 - lead * 260, { rot: lead * 14, sx: (t > 1.6 && t < 2.5 ? Math.sin(t * 90) * 1.5 : 0) + (t > 3.4 && t < 4.3 ? Math.sin(t * 40) * 3 : 0) });
  const read = t > 1.8 && t < 3.4;
  let v = compose(S, cam, V.svg + (read ? phone(V.hR[0] - 10, V.hR[1] - 50, 2.2, 1) + `<ellipse cx="${f(V.head[0])}" cy="${f(V.head[1])}" rx="200" ry="220" fill="#a8d8f8" opacity=".12"/>` : ''), { over: S.over });
  const handY = 1180 - 240 * ease(t / 0.6) + (push ? 420 * easeIn((t - 4.3) / 0.22) : 0), tap = t > 0.5 && t < 1.2 ? Math.abs(Math.sin((t - 0.5) * 9)) * 30 : 0;
  v += fist(1350, handY + 40, 1.7) + key(1390, handY - 60, 2.2, -20, t > 0.9 && t < 1.8 ? 0.7 : 0) + fist(520, handY + 70 - tap, 1.7);
  return v + vig(); }
function fall(t) { const k = clamp(t / 1.4), hit = [0.3, 0.62, 0.9].some((h) => Math.abs(k - h) < 0.035); return stairs(t, k) + `<rect width="1920" height="1080" fill="#000" opacity="${f(hit ? 0.65 : 0.15 + 0.6 * k)}"/>`; }
// B/C) on your back at the foot of the stairs: the tube light, his face above you; "I'm sorry, Leo. Breathe."; then he
//      straightens up and walks away out of frame, the light flickers
function above(g) { const u = g - 6.6, open = ease(u / 0.9), leave = clamp((g - TL.n2.start - 0.2) / 1.4);
  const P = mergeP({ ex: 'worried', blink: blink(u, 23), breath: breath(u, 23), look: [0, 0.9], arms: [[1.0, -0.4], [1.0, -0.4]], crouch: 0.4 - 0.4 * leave }, talkV('v1', g) || {}, g > TL.v1.start ? { tilt: 0.02 * Math.sin(g * 4) } : {});
  const V = figure(0, 0, 2.4, P, VICTOR), up = easeIn(leave);
  const flick = g > TL.n2.start + 0.4 && Math.sin(g * 37) > 0.6 ? 0.5 : 0;
  let inner = `<rect x="-1000" y="-1000" width="3000" height="3000" fill="#7a8488"/><rect x="200" y="140" width="1520" height="30" rx="14" fill="#f4fbff" opacity="${f(1 - flick)}"/><ellipse cx="960" cy="150" rx="900" ry="180" fill="#dff4ff" opacity="${f(0.35 * (1 - flick))}"/>`;
  inner += `<g transform="translate(${f(960 - V.head[0] + up * 140)} ${f(470 - up * 900 - V.head[1])})">${V.svg}</g>`;
  const dark = g > TL.n2.end ? clamp((g - TL.n2.end) / 0.5) : 0;
  return `<g transform="rotate(8 960 540)" ${open < 0.5 ? 'filter="url(#fgblur)"' : ''}>${inner}</g><rect width="1920" height="1080" fill="#000" opacity="${f(Math.max(1 - open * 0.92, dark))}"/>${lids(g < TL.v1.end ? 0.18 + 0.1 * Math.sin(g * 1.7) : 0.25 + 0.6 * clamp((g - TL.n2.start) / 1.8))}${vig(0.7)}`; }
// D) darkness, then a crack of light that floods white
function dark(g) { const k = clamp((g - (TL.n4.start - 0.4)) / 1.0); return `<rect width="1920" height="1080" fill="#000"/>` + (k > 0 ? `<rect width="1920" height="1080" fill="#fffaf2" opacity="${f(k)}"/>` + lids(1 - k) : ''); }
// E/F) the delivery room, through the newborn's eyes: too much light, then the same face, crying with joy, so close;
//      "Hello, my son," he whispers. "Welcome home."
function delivery(g) { const u = g - TL.n4.start, white = clamp(1 - u / 2.2), sharp = clamp((u - 0.8) / 1.5);
  const P = mergeP({ ex: g > TL.v2.start ? 'smile' : 'grin', blink: blink(u, 25), breath: breath(u, 25), look: [0, 0.3], arms: [[1.15, -1.5], [1.15, -1.5]], tilt: 0.03 * Math.sin(u * 0.9) }, talkV('v2', g) || talkV('v3', g) || {});
  const V = figure(0, 0, 3.4, P, { ...VICTOR, top: 'scrubs', coat: false, bottom: 'scrubs', vneck: true });
  const z = lerp(1.0, 1.08, ease(u / 12));
  let inner = `<rect x="-1000" y="-1000" width="3000" height="3000" fill="#cfe2dc"/><rect x="-200" y="80" width="2300" height="40" fill="#f6fbff"/><ellipse cx="960" cy="100" rx="1100" ry="300" fill="#ffffff" opacity=".55"/><circle cx="420" cy="140" r="90" fill="#fff"/><circle cx="1500" cy="140" r="90" fill="#fff"/>`;
  const hx = 960 - V.head[0], hy = 560 - V.head[1];
  inner += `<g transform="translate(${f(960)} ${f(540)}) scale(${z.toFixed(4)}) translate(-960 -540)"><g transform="translate(${f(hx)} ${f(hy)})">${V.svg}</g>`;
  // tears: two drops sliding from the eyes
  const ty = (u * 60) % 120, ex0 = 960, ey0 = 560 + V.headR * 0.05, er = V.headR;
  for (const sd of [-1, 1]) inner += `<path d="M ${f(ex0 + sd * er * 0.42)} ${f(ey0 + er * 0.2 + ty)} q ${f(-8)} 18 0 26 q 8 -8 0 -26 Z" fill="#bfe6fb" stroke="#6aa8d0" stroke-width="2" opacity="${f(0.9 * clamp(u / 1.5))}"/>`;
  inner += '</g>';
  // your own tiny hands at the bottom of the frame
  const hb = 1000 - 40 * Math.sin(u * 2.2);
  for (const [x, ph] of [[700, 0], [1220, 1.3]]) inner += `<ellipse cx="${x}" cy="${f(hb + 12 * Math.sin(u * 3 + ph))}" rx="70" ry="60" fill="${M.skinBaby.base}" stroke="${OUT}" stroke-width="4"/><path d="M ${x - 40} ${f(hb - 30 + 12 * Math.sin(u * 3 + ph))} q 10 -24 22 -4 q 10 -26 22 -2 q 10 -22 20 2" stroke="${M.skinBaby.line}" stroke-width="3" fill="none"/>`;
  const blinkK = (() => { const b = blink(u, 77); return b; })();
  return `<g ${sharp < 0.6 ? 'filter="url(#fgblur)"' : ''}>${inner}</g><rect width="1920" height="1080" fill="#fffaf2" opacity="${f(white)}"/>${lids(blinkK * 0.95)}${vig(0.4)}`; }

export function draw(g) { let v, clock = '11:47 P.M.', chap = 'I · The Garage';
  if (g < 4.5) v = garageScene(g, g);
  else if (g < 5.9) v = fall(g - 4.5);
  else if (g < 6.6) v = `<rect width="1920" height="1080" fill="#000"/>`;
  else if (g < TL.n3.start) v = above(g);
  else if (g < TL.n4.start) v = dark(g);
  else { v = delivery(g); clock = '11:58 P.M.'; }
  if (g >= TL.n3.start - 0.1 && g < TL.n4.start + 1.6) return v + (g > TL.n4.start ? hud(clock, chap) : '');
  v += hud(clock, chap);
  if (g > TOTAL - 0.6) v += `<rect width="1920" height="1080" fill="#000" opacity="${f((g - (TOTAL - 0.6)) / 0.6)}"/>`;
  return v; }
