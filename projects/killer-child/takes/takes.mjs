// "Reborn as Your Killer's Only Child" — 30 s test: Take 01 in first person (Leo's eyes), then three short acted takes
// with the characters' own voices, lip-sync, reactions. Built on the shared style system (style B).
import fs from 'fs';
import { figure, baby } from '../../ifsuperpower/src/characters/figure.mjs';
import { label, texture, haze, contactShadow, groundShadow } from '../../ifsuperpower/src/lib/components.mjs';
import { M, vary } from '../../ifsuperpower/src/style/palette.mjs';
import { OUT, envLine } from '../../ifsuperpower/src/style/lines.mjs';
import { nurseryRoom } from '../../ifsuperpower/src/sets/sets.mjs';
import { TEX } from '../../ifsuperpower/src/core.mjs';
import { compose, camAt, f, clamp, lerp, easeInOut, easeOut, spring, blink, breath, rand } from '../../enemy-baby/src/base.mjs';
import { easeIn } from '../../ifsuperpower/src/lib/util.mjs';
const ENV = JSON.parse(fs.readFileSync(new URL('./voices/env.json', import.meta.url)));

// ---------- cast ----------
const VICTOR = { body: 'adult', variant: 'adult', top: 'coat', coat: true, bottom: 'trousersGrey', hair: 'hairBlack', hairStyle: 'sidePart', iris: 'irisBrown', skin: 'skin' };
const VICTOR_HOME = { body: 'adult', variant: 'adult', top: 'sweaterNavy', longSleeve: true, bottom: 'trousersGrey', hair: 'hairBlack', hairStyle: 'sidePart', iris: 'irisBrown' };
const VICTOR_PRISON = { body: 'adult', variant: 'adult', top: 'jumpsuit', longSleeve: true, bottom: 'jumpsuit', hair: 'hairBlack', hairStyle: 'short', beard: true, iris: 'irisBrown' };
const ANNA = { body: 'adultF', top: 'sweaterTeal', bottom: 'jeans', hair: 'hairBlonde', hairStyle: 'long', lashes: true, skin: 'skinFair', iris: 'irisGreen' };
const VOSS = { body: 'adult', variant: 'adult', top: 'suitGrey', longSleeve: true, vneck: true, tie: 'tie', bottom: 'suitGrey', hair: 'hairGrey', hairStyle: 'sidePart', iris: 'irisBrown', skin: 'skinFair' };
const NOAH6 = { body: 'child', top: 'teeBlue', bottom: 'khaki', hair: 'hairDark', hairStyle: 'messy', thickBrows: true };
const BABY = { swaddle: 'gown', hair: 'hairDark', hairStyle: 'babyHair' };

// ---------- motion toolkit (same as the Enemy test) ----------
const ease = (x) => easeInOut(clamp(x));
function act(t, keys0) { const keys = []; let acc = {}; for (const [kt, kp] of keys0) { acc = { ...acc, ...kp }; keys.push([kt, acc]); } let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const [ta, A] = keys[i], [tb, B] = keys[Math.min(i + 1, keys.length - 1)], u = tb > ta ? clamp((t - ta) / Math.min(tb - ta, 0.45)) : 1, k = spring(u * 1.1);
  const mix = (a, b) => (typeof a === 'number' && typeof b === 'number' ? a + (b - a) * (t >= tb ? 1 : k) : Array.isArray(a) && Array.isArray(b) ? a.map((v, j) => mix(v, b[j])) : t >= tb ? b : a);
  const out = {}; for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) out[key] = key in A && key in B ? mix(A[key], B[key]) : (t >= tb ? B[key] ?? A[key] : A[key] ?? B[key]); return out; }
const R = [[0.16, -0.32], [0.16, -0.32]];
function talk(name, t) { const e = ENV[name], i = Math.floor(t * 30); if (!e || t < 0 || i >= e.length) return null; const lv = e[i], d = lv - (e[i - 2] || 0);
  return { mouth: lv > 0.5 ? 'open' : lv > 0.22 ? 'o' : lv > 0.08 ? 'smile' : 'neutral', headLag: [0, -Math.max(0, d) * 10], tilt: 0.02 * Math.sin(t * 5.3) }; }
const listen = (t, seed, at = 0.6) => ({ look: [at, 0.05 * Math.sin(t * 1.3 + seed)], blink: blink(t, seed), breath: breath(t, seed), headLag: [0, 2 * Math.max(0, Math.sin(t * 2.1 + seed))] });
const take = (t, t0) => { const u = t - t0; if (u < -0.12 || u > 0.7) return {}; if (u < 0) return { squash: 0.03, headLag: [0, 4] }; const k = Math.exp(-u * 6); return { squash: -0.06 * k * Math.cos(u * 20), headLag: [0, -16 * k], bob: -8 * k }; };
const mergeP = (...ps) => { const o = {}; for (const p of ps) for (const [k, v] of Object.entries(p || {})) { if (k === 'headLag' && o.headLag) o.headLag = [o.headLag[0] + v[0], o.headLag[1] + v[1]]; else if ((k === 'bob' || k === 'tilt' || k === 'squash') && o[k] != null) o[k] += v; else o[k] = v; } return o; };

// ---------- props ----------
const key = (x, y, s, rot = 0, glint = 0) => `<g transform="rotate(${f(rot)} ${f(x)} ${f(y)})"><path d="M ${f(x)} ${f(y - 4 * s)} L ${f(x + 34 * s)} ${f(y - 4 * s)} L ${f(x + 34 * s)} ${f(y + 8 * s)} L ${f(x + 28 * s)} ${f(y + 8 * s)} L ${f(x + 28 * s)} ${f(y + 3 * s)} L ${f(x + 22 * s)} ${f(y + 3 * s)} L ${f(x + 22 * s)} ${f(y + 9 * s)} L ${f(x + 16 * s)} ${f(y + 9 * s)} L ${f(x + 16 * s)} ${f(y + 4 * s)} L ${f(x)} ${f(y + 4 * s)} Z" fill="#d4a845" stroke="${OUT}" stroke-width="2.5" vector-effect="non-scaling-stroke"/><circle cx="${f(x - 10 * s)}" cy="${f(y)}" r="${f(12 * s)}" fill="#d4a845" stroke="${OUT}" stroke-width="2.5" vector-effect="non-scaling-stroke"/><circle cx="${f(x - 10 * s)}" cy="${f(y)}" r="${f(5 * s)}" fill="${M.paper.base}" stroke="${OUT}" stroke-width="2" vector-effect="non-scaling-stroke"/>` +
  `<path d="M ${f(x - 20 * s)} ${f(y)} L ${f(x - 34 * s)} ${f(y + 22 * s)}" stroke="#6a5a48" stroke-width="2"/><rect x="${f(x - 62 * s)}" y="${f(y + 20 * s)}" width="${f(54 * s)}" height="${f(30 * s)}" rx="${f(4 * s)}" fill="#f2e6c8" stroke="${OUT}" stroke-width="2.5" vector-effect="non-scaling-stroke"/><text x="${f(x - 35 * s)}" y="${f(y + 41 * s)}" text-anchor="middle" font-family="Liberation Mono" font-weight="bold" font-size="${f(15 * s)}" fill="#3a2a1a">B-14</text>${glint ? `<path d="M ${f(x + 6 * s)} ${f(y - 20 * s)} l ${f(3 * s)} ${f(10 * s)} l ${f(10 * s)} ${f(3 * s)} l ${f(-10 * s)} ${f(3 * s)} l ${f(-3 * s)} ${f(10 * s)} l ${f(-3 * s)} ${f(-10 * s)} l ${f(-10 * s)} ${f(-3 * s)} l ${f(10 * s)} ${f(-3 * s)} Z" fill="#fff8d8" opacity="${f(glint)}"/>` : ''}</g>`;
const phone = (x, y, s, lit) => `<rect x="${f(x - 22 * s)}" y="${f(y - 40 * s)}" width="${f(44 * s)}" height="${f(80 * s)}" rx="${f(8 * s)}" fill="#22242c" stroke="${OUT}" stroke-width="3" vector-effect="non-scaling-stroke"/><rect x="${f(x - 17 * s)}" y="${f(y - 33 * s)}" width="${f(34 * s)}" height="${f(62 * s)}" rx="3" fill="${lit ? '#a8d8f8' : '#14161c'}"/>${lit ? `<text x="${f(x)}" y="${f(y + 6 * s)}" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="${f(26 * s)}" fill="#1a2a4a">V</text>` : ''}`;
const fist = (x, y, s, skin = 'skin', sleeve = 'teeBlue') => `<path d="M ${f(x - 60 * s)} ${f(y + 260 * s)} L ${f(x - 34 * s)} ${f(y + 40 * s)} L ${f(x + 34 * s)} ${f(y + 40 * s)} L ${f(x + 60 * s)} ${f(y + 260 * s)} Z" fill="${M[sleeve].base}" stroke="${OUT}" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M ${f(x + 10 * s)} ${f(y + 40 * s)} L ${f(x + 34 * s)} ${f(y + 40 * s)} L ${f(x + 60 * s)} ${f(y + 260 * s)} L ${f(x + 26 * s)} ${f(y + 260 * s)} Z" fill="${M[sleeve].shadow}"/>` +
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(52 * s)}" ry="${f(48 * s)}" fill="${M[skin].base}" stroke="${OUT}" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M ${f(x + 18 * s)} ${f(y - 30 * s)} A ${f(52 * s)} ${f(48 * s)} 0 0 1 ${f(x + 50 * s)} ${f(y + 10 * s)} L ${f(x + 20 * s)} ${f(y + 30 * s)} Z" fill="${M[skin].shadow}"/>` + [-24, -8, 8, 24].map((d) => `<path d="M ${f(x + d * s)} ${f(y - 38 * s)} L ${f(x + d * s)} ${f(y - 18 * s)}" stroke="${M[skin].line}" stroke-width="2"/>`).join('');

// ---------- sets ----------
// parking-garage stairwell: cold fluorescent light, painted concrete, a yellow handrail, the level sign
function garage(t, flick = 0) { const S = {};
  S.sky = `<rect x="-1200" y="-900" width="4400" height="3000" fill="#4a5660"/>`;
  let m = `<rect x="-900" y="-600" width="3800" height="1700" fill="#8e989c"/>` + Array.from({ length: 30 }, (_, i) => `<rect x="${-900 + (i % 6) * 640}" y="${-560 + Math.floor(i / 6) * 330}" width="636" height="326" fill="${vary('#8e989c', (rand(17, i) - 0.5) * 0.05)}" ${envLine('#6a7478', 0.6)}/>`).join('');
  m += `<rect x="-900" y="520" width="3800" height="60" fill="#e8c84a"/><rect x="-900" y="540" width="3800" height="20" fill="#2a2a30" opacity=".25"/><rect x="1300" y="140" width="300" height="150" rx="8" fill="#e8c84a" ${envLine('#8a7428', 0.8)}/><text x="1450" y="240" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="80" fill="#2a2a30">P3</text>`;
  m += `<rect x="200" y="-420" width="900" height="30" rx="12" fill="#f4fbff"/><ellipse cx="650" cy="-380" rx="900" ry="260" fill="#dff4ff" opacity="${f(0.28 * (1 - flick))}"/>`;
  S.mid = m + texture(-900, -600, 3800, 1700, 0.1);
  S.floor = `<rect x="-900" y="1060" width="3800" height="900" fill="#7a8286"/>` + texture(-900, 1060, 3800, 900, 0.1);
  S.over = `<rect width="1920" height="1080" fill="#8cc8ff" opacity=".14" style="mix-blend-mode:soft-light"/><rect width="1920" height="1080" fill="#0a1420" opacity=".12"/>`;
  return S; }
// the stairs streaking past while falling (screen space)
const stairs = (t, k) => { let v = `<rect width="1920" height="1080" fill="#5a6468"/>`;
  for (let i = -2; i < 10; i++) { const y = ((i * 180 + t * 2600) % 2160) - 540; v += `<rect x="-200" y="${f(y)}" width="2400" height="120" fill="#8a9296"/><rect x="-200" y="${f(y)}" width="2400" height="22" fill="#e8c84a"/><rect x="-200" y="${f(y + 120)}" width="2400" height="60" fill="#3e464a"/>`; }
  return `<g transform="rotate(${f(-20 + 140 * k)} 960 540) scale(1.6)" transform-origin="960 540">${v}</g>`; };
// the nursery with the mobile (moon, cloud, B-14 key) and the Central Station clock tower in the window
function nursery(t, opts = {}) { const S = nurseryRoom(TEX, t);
  const tower = `<g><rect x="1480" y="150" width="80" height="300" fill="#6a6478"/><rect x="1468" y="130" width="104" height="40" fill="#7a7488"/><path d="M 1468 130 L 1520 60 L 1572 130 Z" fill="#7a7488"/><circle cx="1520" cy="210" r="32" fill="#f6e6b0" stroke="#4a4458" stroke-width="5"/><line x1="1520" y1="210" x2="1520" y2="186" stroke="#2a2430" stroke-width="4"/><line x1="1520" y1="210" x2="1538" y2="214" stroke="#2a2430" stroke-width="4"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${1340 + i * 46}" y="${360 + (i % 3) * 24}" width="40" height="${100 - (i % 3) * 24}" fill="#8a8498"/>`).join('')}</g>`;
  S.mid = S.mid.replace('<rect x="1320" y="60" width="460" height="380" fill="#dbeaf2"/>', `<rect x="1320" y="60" width="460" height="380" fill="#c4d2e4"/>${tower}`);
  return S; }
const mobile = (cx, y, t, withKey = 1, keyGlint = 0) => { const sw = Math.sin(t * 1.4) * 5;
  let v = `<line x1="${cx}" y1="-200" x2="${cx}" y2="${y}" stroke="#fff" stroke-width="5"/><g transform="rotate(${f(sw)} ${cx} ${y})"><path d="M ${cx - 200} ${y + 20} Q ${cx} ${y - 30} ${cx + 200} ${y + 20}" stroke="#fff" stroke-width="6" fill="none"/>`;
  v += `<line x1="${cx - 180}" y1="${y + 10}" x2="${cx - 180}" y2="${y + 80}" stroke="#fff" stroke-width="3"/><circle cx="${cx - 180}" cy="${y + 110}" r="34" fill="#f2e6a0" stroke="${OUT}" stroke-width="3"/><circle cx="${cx - 166}" cy="${y + 98}" r="30" fill="#c9b8d6"/>`;
  v += `<line x1="${cx}" y1="${y - 5}" x2="${cx}" y2="${y + 70}" stroke="#fff" stroke-width="3"/><g fill="#f6f8fa" stroke="${OUT}" stroke-width="3"><circle cx="${cx - 26}" cy="${y + 100}" r="24"/><circle cx="${cx + 4}" cy="${y + 88}" r="32"/><circle cx="${cx + 34}" cy="${y + 102}" r="22"/></g>`;
  if (withKey) v += `<line x1="${cx + 180}" y1="${y + 10}" x2="${cx + 180}" y2="${y + 70}" stroke="#fff" stroke-width="3"/>` + key(cx + 190, y + 80, 1.3, 70, keyGlint);
  return v + '</g>'; };
// prison visiting room: glass partition, booth counter, phones on cords
function prison(t) { const S = {};
  S.sky = `<rect x="-1200" y="-900" width="4400" height="3000" fill="#a8aeb0"/>`;
  S.mid = `<rect x="-900" y="-600" width="3800" height="1700" fill="#b8bcb4"/>` + Array.from({ length: 14 }, (_, i) => `<line x1="-900" y1="${-500 + i * 100}" x2="2900" y2="${-500 + i * 100}" ${envLine('#9aa098', 0.6)}/>`).join('') + texture(-900, -600, 3800, 1700, 0.1);
  S.floor = `<rect x="-900" y="860" width="3800" height="900" fill="#8a8c86"/>`;
  return S; }
const glass = (op = 1) => `<rect x="-600" y="-500" width="3200" height="1500" fill="#cfe6f0" opacity="${f(0.16 * op)}"/><path d="M -600 -500 L 400 -500 L -200 1000 L -600 1000 Z" fill="#fff" opacity="${f(0.1 * op)}"/><path d="M 900 -500 L 1100 -500 L 500 1000 L 300 1000 Z" fill="#fff" opacity="${f(0.06 * op)}"/><rect x="-600" y="-520" width="3200" height="40" fill="#6a6e70"/><rect x="940" y="-520" width="40" height="1600" fill="#6a6e70"/>`;
const counter = `<rect x="-600" y="860" width="3200" height="60" fill="#c8c0b0" stroke="${OUT}" stroke-width="4" vector-effect="non-scaling-stroke"/><rect x="-600" y="920" width="3200" height="400" fill="#9a9284"/>`;

// ---------- takes ----------
const TAKES = [];
// TAKE 01 — first person. Victor close to the lens; phone buzzes; he goes white; grabs the collar, hesitates, pushes;
// the camera falls down the stairs; black; then his face above: "I'm sorry, Leo. Breathe."
TAKES.push({ d: 10.2, chap: 'I · The Garage', clock: '11:47 P.M.', sfx: true, voice: [['victor_breathe', 7.2]], draw(t, g) {
  if (t < 4.0) { const S = garage(g), read = t > 1.9, grab = clamp((t - 2.9) / 0.35), push = t > 3.75;
    const P = mergeP(act(t, [[0, { ex: 'worried', arms: [[0.16, -0.32], [0.8, -1.9]], look: [0, 0] }], [1.8, { ex: 'neutral', arms: [[0.16, -0.32], [0.85, -2.2]], look: [0.1, 0.8] }], [2.4, { ex: 'shock', look: [0, 0.6] }], [2.9, { ex: 'clench', arms: [[1.35, -1.2], [1.35, -1.2]], look: [0, 0] }]]),
      { blink: t < 2.4 ? blink(t, 21) : 0, breath: breath(t, 21) * (1 + (t > 2.4 ? 0.01 * Math.sin(t * 9) : 0)), tilt: t > 2.9 && t < 3.75 ? 0.02 * Math.sin(t * 31) : 0 });
    const V = figure(960, 2350, 3.0, P, VICTOR);
    const lead = push ? easeIn((t - 3.75) / 0.25) : 0, z = 1.0 + 0.05 * ease(t / 3) + grab * 0.12 - lead * 0.5;
    const cam = camAt(z, 960, 760 - lead * 260, { rot: lead * 14, sx: (t > 1.0 && t < 2.1 ? Math.sin(t * 90) * 1.5 : 0) + (t > 2.9 && t < 3.75 ? Math.sin(t * 40) * 3 : 0) });
    let ch = V.svg + (read && t < 2.9 ? phone(V.hR[0] - 10, V.hR[1] - 50, 2.2, 1) : '') + (read ? `<ellipse cx="${f(V.head[0])}" cy="${f(V.head[1])}" rx="200" ry="220" fill="#a8d8f8" opacity="${f(0.12 * clamp((t - 1.9) / 0.3))}"/>` : '');
    let v = compose(S, cam, ch, { over: S.over });
    // Leo's own hands (screen space): one tapping the badge twice, the other holding out the key; Victor's hands come at the collar
    const handY = 1180 - 240 * ease(t / 0.6) + (push ? 400 * easeIn((t - 3.75) / 0.25) : 0), tap = t > 0.6 && t < 1.2 ? Math.abs(Math.sin((t - 0.6) * 10.5)) * 30 : 0;
    v += fist(1350, handY + 40, 1.7) + key(1390, handY - 60, 2.2, -20, t < 1.5 ? 0.6 : 0) + fist(520, handY + 70 - tap, 1.7);
    v += `<rect width="1920" height="1080" fill="url(#vigK)"/>`;
    return v; }
  if (t < 5.4) { const k = (t - 4.0) / 1.4, hit = [0.3, 0.62, 0.9].some((h) => Math.abs(k - h) < 0.03); return stairs(t, k) + `<rect width="1920" height="1080" fill="#000" opacity="${f(hit ? 0.6 : 0.15 + 0.6 * k)}"/>`; }
  if (t < 6.4) return `<rect width="1920" height="1080" fill="#000"/>`;
  // looking up from the bottom of the stairs: fluorescent tube, Victor's face above, upside down to us, then he leaves
  const u = t - 6.4, open = ease(u / 0.8), blur = 1 - open;
  const P = mergeP({ ex: 'worried', blink: blink(u, 23), breath: breath(u, 23), look: [0, 0.9], arms: R }, talk('victor_breathe', t - 7.2) || {});
  const V = figure(0, 0, 2.4, { ...P, arms: [[1.0, -0.4], [1.0, -0.4]], crouch: 0.4 }, VICTOR), up = u > 2.9 ? ease((u - 2.9) / 0.8) : 0;
  let inner = `<rect x="-1000" y="-1000" width="3000" height="3000" fill="#7a8488"/><rect x="200" y="140" width="1520" height="30" rx="14" fill="#f4fbff"/><ellipse cx="960" cy="150" rx="900" ry="180" fill="#dff4ff" opacity=".35"/>`;
  inner += `<g transform="translate(${f(960 - V.head[0])} ${f(470 - up * 700 - V.head[1])})">${V.svg}</g>`;
  return `<g filter="${blur > 0.3 ? 'url(#fgblur)' : ''}" transform="rotate(8 960 540)">${inner}</g><rect width="1920" height="1080" fill="#000" opacity="${f(1 - open * 0.9)}"/><rect width="1920" height="1080" fill="url(#vigK)"/>`; } });
// TAKE 02 — the nursery: the B-14 key on the mobile, the clock tower in the window; Anna follows the baby's eyes
TAKES.push({ d: 6.4, chap: 'III · The Key', clock: 'AGE: 2 MONTHS', voice: [['anna_look', 2.6]], draw(t, g) { const S = nursery(g);
  const B = baby(960, 960, 0.8, { ex: 'focus', look: t < 1.5 ? [0.8, -0.9] : t < 3 ? [-0.2, -0.2] : [0.8, -0.9], blink: blink(t, 41), breath: breath(t, 41) }, BABY);
  const ax = lerp(1900, 1380, easeOut(clamp(t / 1.6))), walking = t < 1.6;
  const AP = walking ? { ex: 'smile', arms: [[0.16 + 0.2 * Math.max(0, Math.sin(t * 7)), -0.4], [0.16 + 0.2 * Math.max(0, -Math.sin(t * 7)), -0.4]], lift: [Math.max(0, -Math.sin(t * 7)) * 0.5, Math.max(0, Math.sin(t * 7)) * 0.5], bob: 7 * (1 - Math.cos(14 * t)) / 2, tilt: -0.03 * Math.sin(t * 7), blink: blink(t, 3) }
    : mergeP(act(t, [[1.6, { ex: 'smile', arms: R, tilt: 0 }], [2.0, { arms: [[1.2, -1.2], [0.16, -0.3]], tilt: 0.06, crouch: 0.2 }], [4.6, { ex: 'worried', look: [-0.6, -0.9], tilt: 0.02 }]]), { blink: blink(t, 3), breath: breath(t, 3) }, talk('anna_look', t - 2.6) || {});
  const A = figure(ax, 905, 0.85, AP, ANNA);
  const cam = camAt(lerp(1.25, 1.5, ease(t / 6.4)), lerp(1080, 1160, ease(t / 6.4)), lerp(560, 480, ease(t / 6.4)));
  return compose(S, cam, B.svg + A.svg, { front: S.cotFront + mobile(960, 280, g, 1, t > 4.6 ? 0.7 : 0) }); } });
// TAKE 03 — Voss lifts the key into the light; Victor freezes; "I didn't know what it opened."
TAKES.push({ d: 10.6, chap: 'VI · Friday', clock: 'AGE: 9 MONTHS', voice: [['voss_key', 0.7], ['victor_didnt', 7.2]], draw(t, g) { const S = nursery(g);
  const VP = mergeP(act(t, [[0, { ex: 'neutral', arms: [[0.16, -0.32], [1.0, -1.4]], look: [-0.4, -0.5] }], [0.6, { arms: [[0.16, -0.32], [2.2, 0.4]], look: [0.4, -0.9], ex: 'neutral' }], [2.6, { ex: 'smug' }], [4.2, { look: [-0.9, 0], tilt: -0.04 }], [6.6, { arms: [[0.16, -0.32], [2.0, 0.6]] }]]), { blink: blink(t, 31), breath: breath(t, 31) }, talk('voss_key', t - 0.7) || {});
  const Vs = figure(1150, 905, 0.9, VP, VOSS);
  const VicP = mergeP(listen(t, 2, 0.9), act(t, [[0, { ex: 'worried', arms: R }], [4.4, { ex: 'shock' }], [5.2, { ex: 'worried', arms: [[0.6, -0.9], [0.6, -0.9]] }]]), take(t, 4.4), talk('victor_didnt', t - 7.2) || {}, t > 5.2 ? { bob: -6, tilt: 0.03 } : {});
  const Vc = figure(1560, 905, 0.88, VicP, VICTOR_HOME);
  const B = baby(620, 960, 0.75, { ex: t > 4.4 ? 'worried' : 'focus', look: [0.9, -0.5], blink: blink(t, 41), breath: breath(t, 41) }, BABY);
  const camK = [[0, 1.3, 1180, 560], [4.2, 1.6, 1400, 480], [7.0, 2.0, 1560, 440]].reduce((a, k) => (t >= k[0] ? k : a));
  const cam = camAt(camK[1] * lerp(1, 1.04, ease((t - camK[0]) / 3)), camK[2], camK[3]);
  return compose(S, cam, B.svg + Vs.svg + key(Vs.hR[0] - 10, Vs.hR[1] - 50, 1.6, -30, 0.5 + 0.5 * Math.sin(t * 6)) + Vc.svg, { front: S.cotFront.replace(/x="(\d+)"/g, (m, x) => `x="${+x - 340}"`) + mobile(620, 280, g, 0) }); } });
// TAKE 04 — prison visiting room: "Noah. I don't deserve to ask you anything." The boy's hand on the glass: "Breathe, Dad."
TAKES.push({ d: 7.4, chap: 'IX · Second Life', clock: 'AGE: 6 YEARS', voice: [['victor_noah', 0.5], ['noah_breathe', 4.9]], draw(t, g) { const S = prison(g);
  const VP = mergeP({ ex: t > 5.0 ? 'worried' : 'neutral', arms: t > 5.6 ? [[1.2, -0.8], [0.16, -0.3]] : [[0.5, -1.6], [0.5, -1.6]], blink: blink(t, 2), breath: breath(t, 2), look: [-0.3, 0.1], crouch: 0.6 }, talk('victor_noah', t - 0.5) || {}, take(t, 5.2));
  const V = figure(1260, 905, 0.95, VP, VICTOR_PRISON);
  const press = ease((t - 4.0) / 0.7), NP = mergeP(listen(t, 62, 0.9), { ex: t > 4.0 ? 'neutral' : 'worried', arms: [[0.16, -0.3], [lerp(0.2, 1.75, press), lerp(-0.3, 0.2, press)]] }, talk('noah_breathe', t - 4.9) || {});
  const N = figure(700, 1010, 1.05, NP, NOAH6);
  const cam = camAt(lerp(1.3, 1.65, ease(t / 7.4)), lerp(980, 1000, ease(t / 7.4)), lerp(560, 520, ease(t / 7.4)));
  return compose(S, cam, V.svg + counter.replace('y="860"', 'y="640"').replace('y="920"', 'y="700"') + glass() + N.svg + (press > 0.6 ? `<ellipse cx="${f(N.hR[0])}" cy="${f(N.hR[1])}" rx="34" ry="40" fill="#fff" opacity="${f(0.18 * press)}"/>` : '') + counter); } });

export const TOTAL = TAKES.reduce((a, k) => a + k.d, 0);
export const VOICES = (() => { let a = 0; const o = []; for (const k of TAKES) { for (const [n, s] of k.voice) o.push([n, a + s]); a += k.d; } return o; })();
export const STARTS = (() => { let a = 0; return TAKES.map((k) => { const s = a; a += k.d; return s; }); })();
const vig = `<defs><radialGradient id="vigK" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#05080c" stop-opacity="0"/><stop offset="1" stop-color="#05080c" stop-opacity=".6"/></radialGradient></defs>`;
export function draw(g) { let a = 0, i = 0; while (i < TAKES.length - 1 && g >= a + TAKES[i].d) { a += TAKES[i].d; i++; }
  const T = TAKES[i], t = g - a; let v = vig + T.draw(t, g);
  // HUD: chapter chip bottom-left, age/time tag top-right
  v += `<g><rect x="1480" y="34" width="${T.clock.length * 22 + 60}" height="70" rx="35" fill="${M.label}" stroke="${OUT}" stroke-width="3.5" transform="translate(${f(380 - T.clock.length * 22 - 60)} 0)"/><text x="1830" y="82" text-anchor="end" font-family="Liberation Mono" font-weight="bold" font-size="38" fill="#2e221c">${T.clock}</text></g>`;
  v += `<g><rect x="56" y="956" width="${T.chap.length * 21 + 64}" height="66" rx="33" fill="${M.chip}"/><text x="88" y="1000" font-family="Liberation Sans" font-weight="bold" font-size="32" fill="${M.label}">${T.chap}</text></g>`;
  if (t < 0.25 && i > 0) v += `<rect width="1920" height="1080" fill="#000" opacity="${f(1 - t / 0.25)}"/>`;
  if (t > T.d - 0.2 && i < TAKES.length - 1) v += `<rect width="1920" height="1080" fill="#000" opacity="${f((t - (T.d - 0.2)) / 0.2)}"/>`;
  return v; }
export { act, talk, listen, take, mergeP, key, phone, fist, garage, stairs, VICTOR, R, ease };
export { counter, nursery, mobile, prison, glass, VICTOR_HOME, VICTOR_PRISON, ANNA, VOSS, NOAH6, BABY };
