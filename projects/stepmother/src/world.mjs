// Cast, sets and props for "What If You Were Reborn as Your Evil Stepmother's Baby?" on the shared style system.
// Sets return { sky (0.15), mid (0.35), back (0.7), floor (1.0) } in world space: wall/floor line ~700, feet ~905.
import { f, rand, clamp, lerp } from '../../ifsuperpower/src/lib/util.mjs';
import { M, vary } from '../../ifsuperpower/src/style/palette.mjs';
import { envLine, OUT } from '../../ifsuperpower/src/style/lines.mjs';
import { texture, contactShadow } from '../../ifsuperpower/src/lib/components.mjs';
import { nurseryRoom } from '../../ifsuperpower/src/sets/sets.mjs';
import { TEX } from '../../ifsuperpower/src/core.mjs';
import * as EB from '../../enemy-baby/src/sets.mjs';
import * as KW from '../../killer-child/full/src/world.mjs';

// ---------- cast: Mia's identity marker (auburn hair + orange) carries into Ben ----------
export const C = {
  VIVIAN: { body: 'adultF', top: 'sweaterPlum', longSleeve: true, bottom: 'trousersDark', hair: 'hairBlack', hairStyle: 'bun', lashes: true, skin: 'skinFair', iris: 'irisBrown' },
  MARTIN: { body: 'adult', variant: 'adult', top: 'shirtBlue', longSleeve: true, tie: 'tie', bottom: 'trousersGrey', hair: 'hairBrown', hairStyle: 'sidePart', skin: 'skin', iris: 'irisGreen' },
  GRACE: { body: 'adultF', top: 'suitGrey', longSleeve: true, vneck: true, bottom: 'trousersDark', hair: 'hairBlack', hairStyle: 'ponytail', lashes: true, skin: 'skinDeep', iris: 'irisBrown', glasses: true },
  MIA: { body: 'adultF', top: 'hoodieOrange', hood: true, bottom: 'jeans', hair: 'hairAuburn', hairStyle: 'long', lashes: true, skin: 'skinFair', iris: 'irisGreen' },
  BABY: { swaddle: 'swaddleOrange', hair: 'hairAuburn', hairStyle: 'babyHair' },
  BEN1: { body: 'toddler', variant: 'baby', top: 'hoodieOrange', bottom: 'denimLight', hair: 'hairAuburn', hairStyle: 'babyHair', thickBrows: true, skin: 'skinBaby' },
  BEN6: { body: 'child', top: 'hoodieOrange', hood: true, bottom: 'jeans', hair: 'hairAuburn', hairStyle: 'messy', thickBrows: true, skin: 'skinFair', iris: 'irisGreen' },
  OFFICER: { body: 'adult', variant: 'adult', top: 'sweaterNavy', longSleeve: true, bottom: 'trousersDark', hair: 'hairBlack', hairStyle: 'short', skin: 'skinTan' } };
C.VIVIAN_GOWN = { ...C.VIVIAN, top: 'gown', vneck: true, hairStyle: 'long' };

const room = (wall, floor, deco = '', o = {}) => { const wy = o.wy || 700;
  const mid = `<rect x="-900" y="-500" width="3800" height="1260" fill="${wall}"/>` + deco + texture(-900, -500, 3800, 1260, 0.07) + `<rect x="-900" y="${wy}" width="3800" height="18" fill="${M.trim.base}"/>`;
  const fl = `<rect x="-900" y="${wy + 10}" width="3800" height="1400" fill="${floor}"/><rect x="-900" y="${wy + 10}" width="3800" height="60" fill="#3a2418" opacity=".18"/>` + Array.from({ length: 12 }, (_, i) => `<line x1="-900" y1="${wy + 40 + i * 64}" x2="2900" y2="${wy + 36 + i * 66}" ${envLine(vary(floor, -0.15), 0.5)}/>`).join('') + texture(-900, wy, 3800, 1400, 0.08);
  return { sky: `<rect x="-1200" y="-800" width="4400" height="2800" fill="${vary(wall, -0.1)}"/>`, mid, back: '', floor: fl }; };
export const night = (S, k = 0.5) => { S.mid += `<rect x="-900" y="-600" width="3800" height="2400" fill="#0e1430" opacity="${k}"/>`; S.floor += `<rect x="-900" y="708" width="3800" height="1400" fill="#0e1430" opacity="${k}"/>`; return S; };
// the door with the lock: a brass lock plate with three screws (the film's object)
export const lockPlate = (x, y, s = 1, open = 0) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><rect x="-16" y="-34" width="32" height="68" rx="5" fill="#c9a24a" stroke="${OUT}" stroke-width="3"/>${[-24, 0, 24].map((yy) => `<circle cx="0" cy="${yy}" r="3.4" fill="#8a6a2a"/>`).join('')}<rect x="-5" y="-6" width="10" height="16" rx="3" fill="#3a2a1a"/>${open ? `<rect x="-14" y="-30" width="28" height="60" rx="4" fill="#2a2420" opacity="${f(open)}"/>` : ''}</g>`;
export const door = (x, y, h = 560, opts = {}) => { const w = h * 0.46, lit = opts.lit || 0, ang = opts.open || 0;
  let v = `<rect x="${f(x - w / 2 - 14)}" y="${f(y - h - 14)}" width="${f(w + 28)}" height="${f(h + 14)}" fill="${M.trim.base}" ${envLine('#8a7a62', 0.8)}/>`;
  if (lit) v += `<rect x="${f(x - w / 2)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" fill="#ffe8b0" opacity="${f(0.85 * lit)}"/><path d="M ${f(x - w / 2)} ${f(y)} L ${f(x + w / 2)} ${f(y)} L ${f(x + w * 1.6)} ${f(y + 420)} L ${f(x - w * 1.6)} ${f(y + 420)} Z" fill="#ffe8b0" opacity="${f(0.22 * lit)}"/>`;
  const dw = w * Math.cos(ang * Math.PI / 2);
  v += `<rect x="${f(x - w / 2)}" y="${f(y - h)}" width="${f(dw)}" height="${f(h)}" fill="#8a6a4e" ${envLine('#4a3424', 0.9)}/>`;
  if (dw > w * 0.4) v += `<rect x="${f(x - w / 2 + dw * 0.12)}" y="${f(y - h * 0.9)}" width="${f(dw * 0.76)}" height="${f(h * 0.34)}" fill="#7a5c42" ${envLine('#4a3424', 0.5)}/><rect x="${f(x - w / 2 + dw * 0.12)}" y="${f(y - h * 0.48)}" width="${f(dw * 0.76)}" height="${f(h * 0.38)}" fill="#7a5c42" ${envLine('#4a3424', 0.5)}/>` + lockPlate(x - w / 2 + dw * 0.86, y - h * 0.5, 1.1) + `<circle cx="${f(x - w / 2 + dw * 0.86)}" cy="${f(y - h * 0.5 + 44)}" r="11" fill="#c9a24a" stroke="${OUT}" stroke-width="3"/>`;
  return v; };
const win = (x, y, w, h, nightK = 1, rainK = 0, t = 0) => `<rect x="${x - 14}" y="${y - 14}" width="${w + 28}" height="${h + 28}" fill="${M.trim.base}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${nightK ? '#1c2440' : '#c4dcec'}"/>${nightK ? Array.from({ length: 6 }, (_, i) => `<rect x="${x + 20 + i * (w / 6)}" y="${y + h * 0.55 + rand(3, i) * 40}" width="${w / 8}" height="${h}" fill="#2a3456"/>`).join('') : ''}${rainK ? Array.from({ length: 26 }, (_, i) => { const rx = x + rand(9, i) * w, ry = y + ((rand(8, i) * h + t * 900) % h); return `<line x1="${f(rx)}" y1="${f(ry)}" x2="${f(rx - 6)}" y2="${f(Math.min(y + h, ry + 30))}" stroke="#9ab4d8" stroke-width="2" opacity=".6"/>`; }).join('') : ''}<line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="${M.trim.base}" stroke-width="10"/>`;
// Mia's bedroom (cap. 1): night, rain on the window, posters, the bed, the door with the lock plate
export function miaRoom(t, rain = 1, openWin = 0) { const S = room('#5a6a8a', '#7a6a5a', win(1280, 140, 420, 360, 1, rain, t) + `<rect x="180" y="170" width="160" height="220" fill="#e86a4a" opacity=".8"/><rect x="380" y="200" width="140" height="190" fill="#4ab0a0" opacity=".8"/>`);
  S.floor += door(760, 712, 560);   // on the actor plane, so the camera can frame the lock exactly
  S.floor += `${contactShadow(1400, 905, 600)}<rect x="1130" y="700" width="560" height="190" rx="18" fill="#c8b8d8" ${envLine('#6a5a7a', 0.7)}/><rect x="1130" y="660" width="140" height="70" rx="16" fill="#f4f0f8"/>`;
  if (openWin) S.mid += `<path d="M 1280 140 L ${f(1280 + 210 * (1 - openWin))} 160 L ${f(1280 + 210 * (1 - openWin))} 480 L 1280 500 Z" fill="#2a3456" opacity=".9"/>`;
  return night(S, 0.35); }
// the road in the rain at night, headlights flaring (screen-space finish added by the scene)
export function road(t) { const S = {}; S.sky = `<rect x="-1200" y="-800" width="4400" height="2800" fill="#121830"/>`;
  S.mid = Array.from({ length: 14 }, (_, i) => `<rect x="${-700 + i * 260}" y="${300 + rand(21, i) * 160}" width="${180 + rand(22, i) * 60}" height="600" fill="#1e2640"/>`).join('');
  S.back = ''; S.floor = `<rect x="-900" y="700" width="3800" height="900" fill="#2a2e38"/>` + Array.from({ length: 8 }, (_, i) => `<rect x="${-600 + i * 420}" y="840" width="200" height="16" fill="#d8c870" opacity=".6"/>`).join('') + `<rect x="-900" y="700" width="3800" height="900" fill="#6a8ab8" opacity=".08"/>`;
  return S; }
export const rainFX = (t, op = 0.5, n = 140) => `<g opacity="${op}">${Array.from({ length: n }, (_, i) => { const x = rand(51, i) * 2000 - 40, y = ((rand(52, i) * 1200 + t * 1500) % 1200) - 60; return `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x - 10)}" y2="${f(y + 46)}" stroke="#b8cce8" stroke-width="2.5"/>`; }).join('')}</g>`;
export const hospital = (t) => EB.maternity(t);
// the nursery: the shared nursery room + a door with the lock on the left wall
export function nursery(t, nightK = 0, doorOpts = {}) { const S = nurseryRoom(TEX, t); S.floor += door(300, 712, 520, doorOpts); if (nightK) { night(S, 0.55 * nightK); S.floor += `<g opacity="${f(0.55 * nightK)}">${door(300, 712, 520, { ...doorOpts, lit: 0 }).replace(/fill="[^"]*"/g, 'fill="#0e1430"')}</g>`; } return S; }
// kitchen (cap. 4, 5, 8): counters, cupboards, fridge, a table; night variant
export function kitchen(t, nightK = 0) { const cup = Array.from({ length: 6 }, (_, i) => `<rect x="${120 + i * 190}" y="140" width="176" height="200" fill="#e8e0d0" ${envLine('#9a9080', 0.6)}/><circle cx="${290 + i * 190 - 30}" cy="300" r="6" fill="#9a9080"/>`).join('');
  const S = room('#d8cba8', '#a89880', cup + `<rect x="100" y="480" width="1200" height="220" fill="#e8e0d0" ${envLine('#9a9080', 0.6)}/><rect x="90" y="460" width="1220" height="28" fill="#5a5048"/><rect x="1420" y="160" width="260" height="540" rx="14" fill="#eef0f2" ${envLine('#8a9098', 0.7)}/><rect x="1440" y="380" width="10" height="90" rx="5" fill="#8a9098"/>` + win(1720, 160, 260, 240, nightK, 0, t));
  S.floor += `${contactShadow(1000, 900, 700)}<rect x="720" y="740" width="580" height="30" rx="6" fill="#8a6444" ${envLine('#4a3424', 0.8)}/><rect x="750" y="770" width="20" height="140" fill="#7a5434"/><rect x="1250" y="770" width="20" height="140" fill="#7a5434"/>`;
  return nightK ? night(S, 0.5 * nightK) : S; }
// Vivian's bedroom (cap. 4): dresser with the drawer, bed, lamp
export function bedroom(t, drawer = 0) { const S = room('#b8a8b8', '#8a7a6a', `<rect x="1300" y="160" width="300" height="240" fill="#e8dcc0" stroke="#9a8a6a" stroke-width="12"/><rect x="1330" y="190" width="240" height="180" fill="#9ab0c0"/>`);
  S.floor += `${contactShadow(700, 905, 700)}<rect x="440" y="560" width="520" height="340" fill="#8a6a54" ${envLine('#4a3424', 0.8)}/>${[0, 1, 2].map((i) => `<rect x="${f(470 + (i === 2 ? 0 : 0))}" y="${590 + i * 100}" width="460" height="86" fill="#9a7a62" ${envLine('#4a3424', 0.6)}/><circle cx="700" cy="${633 + i * 100}" r="9" fill="#d4b070"/>`).join('')}`
    + (drawer ? `<rect x="470" y="${f(790 + 60 * drawer)}" width="460" height="86" fill="#a88a70" ${envLine('#4a3424', 0.8)}/><rect x="500" y="${f(770 + 60 * drawer)}" width="400" height="30" fill="#5a4030"/>` : '')
    + `<rect x="1150" y="700" width="560" height="200" rx="16" fill="#d8c8d8" ${envLine('#6a5a7a', 0.7)}/>`;
  return S; }
export const living = (t, n = 0) => EB.living(t, n);
export const court = (t) => KW.court(t);
// cemetery on Sunday: grass, a small headstone "MIA REED"
export function cemetery(t) { const S = {}; S.sky = `<rect x="-1200" y="-800" width="4400" height="2800" fill="#c8dcec"/>`;
  S.mid = Array.from({ length: 9 }, (_, i) => `<ellipse cx="${-500 + i * 380}" cy="${640 - rand(61, i) * 60}" rx="${220 + rand(62, i) * 80}" ry="${160 + rand(63, i) * 50}" fill="#7aa070"/>`).join('');
  S.back = ''; S.floor = `<rect x="-900" y="690" width="3800" height="900" fill="#8ab878"/>` + texture(-900, 690, 3800, 900, 0.08) + `${contactShadow(1300, 905, 300)}<path d="M 1180 905 L 1180 700 Q 1300 600 1420 700 L 1420 905 Z" fill="#b8b8b0" ${envLine('#6a6a64', 1)}/><text x="1300" y="770" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="40" fill="#4a4a44">MIA REED</text><text x="1300" y="815" text-anchor="middle" font-family="DejaVu Serif" font-size="24" fill="#4a4a44">2010 – 2026</text>` + [1220, 1260, 1340].map((x, i) => `<circle cx="${x}" cy="${890 - i * 4}" r="12" fill="${['#e86a8a', '#f4d060', '#ffffff'][i]}"/>`).join('');
  return S; }
// Ben's bedroom at six: the door wide open, the hall light on
export function benRoom(t, openK = 1) { const S = room('#5a6a8a', '#7a6a5a', door(1300, 700, 560, { open: openK, lit: openK }) + win(200, 160, 360, 300, 1, 0, t));
  S.floor += `${contactShadow(700, 905, 600)}<rect x="400" y="700" width="560" height="190" rx="18" fill="#e89a5a" ${envLine('#8a5a3a', 0.7)}/><rect x="400" y="660" width="150" height="70" rx="16" fill="#f4f0f8"/>`;
  return night(S, 0.3); }
// ---------- props ----------
export const flashDrive = (x, y, s = 1, rot = 0) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})"><rect x="-26" y="-11" width="40" height="22" rx="4" fill="#2a2c34" stroke="${OUT}" stroke-width="2.5"/><rect x="14" y="-7" width="16" height="14" fill="#c8ccd0" stroke="${OUT}" stroke-width="2"/></g>`;
export const diary = (x, y, s = 1, rot = 0) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})"><rect x="-60" y="-80" width="120" height="160" rx="6" fill="#c84a6a" stroke="${OUT}" stroke-width="3"/><rect x="40" y="-80" width="12" height="160" fill="#a83a5a"/><text x="-6" y="0" text-anchor="middle" font-family="DejaVu Sans" font-style="oblique" font-weight="bold" font-size="20" fill="#f4e0e8">MIA</text></g>`;
export const phoneScreen = (x, y, s, txt, sub = '') => `<rect x="${f(x - 170 * s)}" y="${f(y - 290 * s)}" width="${f(340 * s)}" height="${f(580 * s)}" rx="${f(36 * s)}" fill="#22242c" stroke="${OUT}" stroke-width="5"/><rect x="${f(x - 146 * s)}" y="${f(y - 256 * s)}" width="${f(292 * s)}" height="${f(512 * s)}" rx="${f(10 * s)}" fill="#a8d8f8"/><text x="${f(x)}" y="${f(y - 190 * s)}" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="${f(26 * s)}" fill="#1a2a4a">${sub}</text><rect x="${f(x - 130 * s)}" y="${f(y - 150 * s)}" width="${f(260 * s)}" height="${f(150 * s)}" rx="${f(14 * s)}" fill="#fff"/>${txt.map((l, i) => `<text x="${f(x - 116 * s)}" y="${f(y - 108 * s + i * 34 * s)}" font-family="Liberation Sans" font-size="${f(25 * s)}" fill="#1a1a1a">${l}</text>`).join('')}`;
export const laptop = (x, y, s = 1, screen = '') => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><path d="M -170 0 L 170 0 L 200 26 L -200 26 Z" fill="#9aa0a8" stroke="${OUT}" stroke-width="3"/><rect x="-160" y="-220" width="320" height="214" rx="10" fill="#2a2c34" stroke="${OUT}" stroke-width="3"/><rect x="-146" y="-206" width="292" height="186" fill="#e8f0f8"/>${screen}</g>`;
export const pills = (x, y, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><rect x="-22" y="-50" width="44" height="60" rx="8" fill="#e8a040" opacity=".9" stroke="${OUT}" stroke-width="3"/><rect x="-26" y="-62" width="52" height="18" rx="4" fill="#f4f4f4" stroke="${OUT}" stroke-width="3"/></g>`;
export const briefcase = (x, y, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><rect x="-70" y="-50" width="140" height="100" rx="10" fill="#4a3424" stroke="${OUT}" stroke-width="3"/><path d="M -24 -50 L -24 -68 L 24 -68 L 24 -50" fill="none" stroke="${OUT}" stroke-width="6"/></g>`;
export const paperDoc = (x, y, s = 1, rot = 0, title = '', stamp = '') => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})"><rect x="-150" y="-200" width="300" height="400" fill="#f4ecd8" stroke="${OUT}" stroke-width="3"/><text x="-130" y="-160" font-family="Liberation Sans" font-weight="bold" font-size="18" fill="#2a1e14">${title}</text>${Array.from({ length: 9 }, (_, i) => `<rect x="-130" y="${-130 + i * 30}" width="${200 + rand(4, i) * 60}" height="8" rx="4" fill="#3a2a1a" opacity=".35"/>`).join('')}${stamp ? `<text x="0" y="160" text-anchor="middle" font-family="DejaVu Sans" font-style="oblique" font-weight="bold" font-size="40" fill="#1e3a8a" transform="rotate(-8 0 150)">${stamp}</text>` : ''}</g>`;
export const headlights = (k) => k <= 0 ? '' : `<defs><radialGradient id="hl"><stop offset="0" stop-color="#fffbe8" stop-opacity="1"/><stop offset=".5" stop-color="#fff0b0" stop-opacity=".5"/><stop offset="1" stop-color="#fff0b0" stop-opacity="0"/></radialGradient></defs><circle cx="${f(820 - 200 * k)}" cy="640" r="${f(140 + 900 * k * k)}" fill="url(#hl)"/><circle cx="${f(1100 + 200 * k)}" cy="640" r="${f(140 + 900 * k * k)}" fill="url(#hl)"/><rect width="1920" height="1080" fill="#fffbe8" opacity="${f(clamp((k - 0.7) / 0.3))}"/>`;
export { KW };
