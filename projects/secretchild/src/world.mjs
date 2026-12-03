// Cast, sets and props for "What If You Were Reborn as Your Father's Secret Child?" on the shared style system.
// Sets return { sky, mid, back, floor } in world space (wall/floor line ~700, feet ~905). Things the camera must frame
// exactly (doors, cribs, shelves, counters) live on the floor/actor plane.
import { f, rand, clamp, lerp } from '../../ifsuperpower/src/lib/util.mjs';
import { M, vary } from '../../ifsuperpower/src/style/palette.mjs';
import { envLine, OUT } from '../../ifsuperpower/src/style/lines.mjs';
import { texture, contactShadow } from '../../ifsuperpower/src/lib/components.mjs';
import * as EB from '../../enemy-baby/src/sets.mjs';

export const C = {
  WALTER: { body: 'adult', variant: 'adult', top: 'shirtBlue', longSleeve: true, bottom: 'trousersGrey', hair: 'hairGrey', hairStyle: 'sidePart', skin: 'skin', iris: 'irisBrown' },
  CAMILLE: { body: 'adultF', top: 'shirtRed', longSleeve: true, bottom: 'jeans', hair: 'hairDark', hairStyle: 'ponytail', lashes: true, skin: 'skinTan', iris: 'irisBrown' },
  JOAN: { body: 'adultF', top: 'shirtGreen', longSleeve: true, bottom: 'trousersGrey', hair: 'hairGrey', hairStyle: 'bun', lashes: true, skin: 'skinFair', iris: 'irisGreen', glasses: true },
  THEO: { body: 'adult', variant: 'adult', top: 'teeBlue', bottom: 'khaki', hair: 'hairBrown', hairStyle: 'sidePart', skin: 'skin', iris: 'irisBrown' },
  CRANE: { body: 'adult', variant: 'adult', top: 'suitGrey', longSleeve: true, vneck: true, tie: 'tie', bottom: 'suitGrey', hair: 'hairBlack', hairStyle: 'short', skin: 'skinFair', iris: 'irisBrown', glasses: true },
  NORA: { body: 'adultF', top: 'gown', vneck: true, bottom: 'trousersGrey', hair: 'hairBrown', hairStyle: 'long', lashes: true, skin: 'skinFair', iris: 'irisGreen' },
  NORA_KID: { body: 'child', top: 'shirtRed', bottom: 'jeans', hair: 'hairBrown', hairStyle: 'ponytail', skin: 'skinFair', iris: 'irisGreen' },
  BABY: { swaddle: 'stripe', hair: 'hairBrown', hairStyle: 'babyHair' } };
C.WALTER_SUIT = { ...C.WALTER, top: 'suitGrey', vneck: true, tie: 'tie', bottom: 'suitGrey' };
C.WALTER_OLD = { ...C.WALTER, top: 'sweaterNavy' };

const room = (wall, floor, deco = '', o = {}) => { const wy = o.wy || 700;
  const mid = `<rect x="-900" y="-500" width="3800" height="1260" fill="${wall}"/>` + deco + texture(-900, -500, 3800, 1260, 0.07) + `<rect x="-900" y="${wy}" width="3800" height="18" fill="${M.trim.base}"/>`;
  const fl = `<rect x="-900" y="${wy + 10}" width="3800" height="1400" fill="${floor}"/><rect x="-900" y="${wy + 10}" width="3800" height="60" fill="#3a2418" opacity=".18"/>` + Array.from({ length: 12 }, (_, i) => `<line x1="-900" y1="${wy + 40 + i * 64}" x2="2900" y2="${wy + 36 + i * 66}" ${envLine(vary(floor, -0.15), 0.5)}/>`).join('') + texture(-900, wy, 3800, 1400, 0.08);
  return { sky: `<rect x="-1200" y="-800" width="4400" height="2800" fill="${vary(wall, -0.1)}"/>`, mid, back: '', floor: fl }; };
export const night = (S, k = 0.5) => { S.mid += `<rect x="-900" y="-600" width="3800" height="2400" fill="#0e1430" opacity="${k}"/>`; S.floor += `<rect x="-900" y="708" width="3800" height="1400" fill="#0e1430" opacity="${k}"/>`; return S; };
const win = (x, y, w, h, nightK = 1, curtain = 0) => `<rect x="${x - 14}" y="${y - 14}" width="${w + 28}" height="${h + 28}" fill="${M.trim.base}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${nightK ? '#1c2440' : '#c4dcec'}"/>${nightK ? Array.from({ length: 5 }, (_, i) => `<rect x="${x + 16 + i * (w / 5)}" y="${y + h * 0.5 + rand(3, i) * 40}" width="${w / 7}" height="${h}" fill="#2a3456"/>`).join('') : ''}<line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="${M.trim.base}" stroke-width="10"/>` + (curtain ? `<path d="M ${x - 30} ${y - 30} L ${x + w * 0.5 * curtain + 10} ${y - 30} L ${x + w * 0.5 * curtain} ${y + h + 30} L ${x - 30} ${y + h + 30} Z" fill="#c86a5a"/><path d="M ${x + w + 30} ${y - 30} L ${x + w - w * 0.5 * curtain - 10} ${y - 30} L ${x + w - w * 0.5 * curtain} ${y + h + 30} L ${x + w + 30} ${y + h + 30} Z" fill="#c86a5a"/>` : '');
// a crib on the actor plane; cribFront() = the front rail + bars drawn over the baby
export const crib = (cx = 960) => `${contactShadow(cx, 960, 620)}<rect x="${cx - 300}" y="640" width="600" height="320" rx="14" fill="#c8a070" opacity=".55"/><rect x="${cx - 280}" y="820" width="560" height="90" rx="18" fill="#f0e8dc"/>`;
export const cribFront = (cx = 960) => Array.from({ length: 9 }, (_, i) => `<rect x="${cx - 280 + i * 70}" y="660" width="16" height="300" rx="8" fill="#d8b080" stroke="${OUT}" stroke-width="3"/>`).join('') + `<rect x="${cx - 320}" y="640" width="640" height="30" rx="14" fill="#e0b888" stroke="${OUT}" stroke-width="4"/><rect x="${cx - 320}" y="940" width="640" height="24" rx="10" fill="#c89868" stroke="${OUT}" stroke-width="3"/>`;
// a dining table at real height: top at y 700 (adult waist), legs to the floor (905)
export const table = (x0, x1, top = 700) => `${contactShadow((x0 + x1) / 2, 905, x1 - x0)}<rect x="${x0}" y="${top}" width="${x1 - x0}" height="24" rx="6" fill="#8a6444" stroke="${OUT}" stroke-width="3"/><rect x="${x0 + 20}" y="${top + 24}" width="16" height="${905 - top - 24}" fill="#7a5434" stroke="${OUT}" stroke-width="2"/><rect x="${x1 - 36}" y="${top + 24}" width="16" height="${905 - top - 24}" fill="#7a5434" stroke="${OUT}" stroke-width="2"/>`;
// Camille's flat above the laundromat: crib, shelf with Nora's graduation photo, table, fridge (croissant magnet), door
export function flat(t, nightK = 0, o = {}) { const S = room('#e2cfa8', '#9a7a5a', win(1420, 160, 300, 260, nightK, o.curtain || 0) + `<rect x="160" y="300" width="300" height="16" fill="#8a6444"/><rect x="200" y="200" width="90" height="100" fill="#e8dcc0" stroke="#7a5a3a" stroke-width="8"/><circle cx="245" cy="240" r="22" fill="#d8a888"/><path d="M 225 230 L 245 214 L 265 230 Z" fill="#2a2a32"/><rect x="225" y="262" width="40" height="30" fill="#2a2a32"/><rect x="330" y="240" width="70" height="60" fill="#a8c8a0"/>`);
  S.floor += `<rect x="1720" y="300" width="200" height="410" rx="12" fill="#eef0f2" ${envLine('#8a9098', 0.7)}/><rect x="1740" y="480" width="8" height="70" rx="4" fill="#8a9098"/><path d="M 1790 380 q 20 -24 40 0 q -20 14 -40 0" fill="#e8b060" stroke="${OUT}" stroke-width="3"/>` + (o.receipt ? `<rect x="1780" y="400" width="60" height="90" fill="#fbf8f0" stroke="${OUT}" stroke-width="2" transform="rotate(4 1810 445)"/>` : '')
    + `<rect x="0" y="280" width="200" height="430" fill="#8a6a4e" ${envLine('#4a3424', 0.9)}/><circle cx="180" cy="500" r="9" fill="#c9a24a"/>` + crib(960)
    + (o.noTable ? '' : table(1240, 1660));
  S.cribFront = cribFront(960);
  return nightK ? night(S, 0.5 * nightK) : S; }
// the stairs above the laundromat (night): steep stairs, a bare bulb, the WASH sign glowing below
export function stairs(t) { const S = room('#6a5a5a', '#4a3a34', `<circle cx="980" cy="60" r="16" fill="#fff4c8"/><ellipse cx="980" cy="120" rx="400" ry="260" fill="#fff4c8" opacity=".12"/>`);
  S.floor += Array.from({ length: 9 }, (_, i) => `<rect x="${200 + i * 160}" y="${900 - i * 70}" width="220" height="30" fill="#7a5a44" ${envLine('#3a2418', 0.8)}/><rect x="${200 + i * 160}" y="${930 - i * 70}" width="220" height="${70 + i * 70}" fill="#5a4034"/>`).join('') + `<path d="M 180 760 L 1640 130" stroke="#3a2a22" stroke-width="14"/>`;
  S.floor += `<rect x="-300" y="980" width="900" height="200" fill="#1a2a3a"/><text x="150" y="1080" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="90" fill="#7ae0f0" opacity="${f(0.7 + 0.3 * Math.sin(t * 3))}">WASH</text>`;
  return night(S, 0.35); }
// Joan's dining room: the table set for three
export function dining(t) { const S = room('#c8b8a0', '#8a6a54', win(1300, 160, 360, 280, 1) + `<rect x="300" y="180" width="200" height="260" fill="#e8dcc0" stroke="#9a8a6a" stroke-width="10"/>`);
  // a real dining table at waist height, three chairs behind it, a tablecloth, three places set, a candle
  const chair = (x) => `<rect x="${x - 70}" y="520" width="140" height="190" rx="14" fill="#6a4a34" stroke="${OUT}" stroke-width="4"/><rect x="${x - 52}" y="540" width="104" height="150" rx="10" fill="#7a5a40"/>`;
  S.floor += [760, 960, 1160].map(chair).join('') + table(600, 1320) + `<path d="M 590 700 L 1330 700 L 1310 770 L 610 770 Z" fill="#f4f0e8" stroke="${OUT}" stroke-width="3"/>`
    + [760, 960, 1160].map((x) => `<ellipse cx="${x}" cy="694" rx="64" ry="12" fill="#fff" stroke="#9a9a9a" stroke-width="3"/><rect x="${x + 76}" y="668" width="6" height="28" fill="#c8c8d0"/><rect x="${x - 82}" y="668" width="6" height="28" fill="#c8c8d0"/>`).join('')
    + `<rect x="1240" y="640" width="14" height="52" fill="#f4ecd8" stroke="${OUT}" stroke-width="2"/><path d="M 1247 626 q 8 8 0 16 q -8 -8 0 -16" fill="#ffc860"/>`;
  return night(S, 0.25); }
export const hospital = (t) => EB.maternity(t);
// the porch at dusk (flashback): steps, railing, warm window, the street
export function porch(t) { const S = {}; S.sky = `<rect x="-1200" y="-800" width="4400" height="2800" fill="#e8a878"/><circle cx="1500" cy="420" r="90" fill="#ffd8a0" opacity=".8"/>`;
  S.mid = Array.from({ length: 8 }, (_, i) => `<ellipse cx="${-500 + i * 420}" cy="${600}" rx="240" ry="170" fill="#8a7a6a" opacity=".7"/>`).join('');
  S.back = ''; S.floor = `<rect x="-900" y="700" width="3800" height="900" fill="#8ab070"/><rect x="200" y="120" width="900" height="600" fill="#c8b898" ${envLine('#6a5a4a', 0.8)}/><rect x="300" y="260" width="200" height="180" fill="#ffd890" opacity=".9"/><rect x="700" y="380" width="160" height="320" fill="#7a5a44"/><rect x="150" y="690" width="1000" height="30" fill="#9a8a72"/><rect x="200" y="720" width="900" height="30" fill="#8a7a62"/><rect x="250" y="750" width="800" height="30" fill="#7a6a52"/>` + Array.from({ length: 12 }, (_, i) => `<rect x="${170 + i * 80}" y="600" width="10" height="90" fill="#efe6d4"/>`).join('') + `<rect x="160" y="590" width="960" height="14" fill="#efe6d4"/>`;
  return S; }
// Vance Bakery Number Seven, 5 a.m.: the glass counter, bread racks, the door with the bell
export function bakery(t) { const S = room('#e8d8b8', '#b89878', win(1500, 140, 340, 300, 0.6) + `<rect x="470" y="100" width="520" height="80" rx="10" fill="#3a5a4a"/><text x="730" y="153" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="36" fill="#f4e8c8">VANCE BAKERY Nº7</text>` + Array.from({ length: 3 }, (_, r) => `<rect x="160" y="${230 + r * 130}" width="320" height="12" fill="#8a6444"/>` + Array.from({ length: 6 }, (_, i) => `<ellipse cx="${190 + i * 52}" cy="${218 + r * 130}" rx="24" ry="14" fill="#c88a48" stroke="#7a4a20" stroke-width="2"/>`).join('')).join(''));
  S.floor += `${contactShadow(960, 905, 1000)}<rect x="520" y="560" width="900" height="300" fill="#d8c0a0" ${envLine('#6a5038', 0.8)}/><rect x="540" y="580" width="860" height="160" fill="#cfe6f0" opacity=".75" stroke="#8aa0a8" stroke-width="3"/>` + Array.from({ length: 10 }, (_, i) => `<ellipse cx="${590 + i * 84}" cy="700" rx="34" ry="18" fill="#d89a58" stroke="#7a4a20" stroke-width="2"/>`).join('') + `<rect x="1700" y="260" width="200" height="450" fill="#7a5a44" ${envLine('#3a2418', 0.9)}/><rect x="1720" y="300" width="160" height="200" fill="#a8c8d8" opacity=".8"/><circle cx="1800" cy="250" r="16" fill="#d4b070" stroke="${OUT}" stroke-width="3"/>`;
  return S; }
// Crane's glass office, 32nd floor, noon: skyline, long table
export function office(t) { const S = {}; S.sky = `<rect x="-1200" y="-800" width="4400" height="2800" fill="#bcd8ec"/>` + Array.from({ length: 22 }, (_, i) => `<rect x="${-800 + i * 170}" y="${200 + rand(7, i) * 300}" width="${120 + rand(8, i) * 60}" height="900" fill="${vary('#8a9ab0', (rand(9, i) - 0.5) * 0.1)}"/>`).join('');
  S.mid = ''; S.back = Array.from({ length: 6 }, (_, i) => `<rect x="${-200 + i * 420}" y="-200" width="14" height="920" fill="#5a6470"/>`).join('') + `<rect x="-900" y="700" width="3800" height="20" fill="#5a6470"/>`;
  S.floor = `<rect x="-900" y="710" width="3800" height="900" fill="#a8acb0"/>` + texture(-900, 710, 3800, 900, 0.05) + `${contactShadow(960, 900, 1300)}`;
  return S; }
// outside the rented room at night: front steps, a streetlight
export function steps(t) { const S = {}; S.sky = `<rect x="-1200" y="-800" width="4400" height="2800" fill="#141a30"/>` + Array.from({ length: 30 }, (_, i) => `<circle cx="${-600 + rand(41, i) * 3200}" cy="${-300 + rand(42, i) * 500}" r="2" fill="#fff8d8" opacity=".7"/>`).join('');
  S.mid = `<rect x="-900" y="300" width="3800" height="600" fill="#2a2e40"/>`; S.back = '';
  S.floor = `<rect x="-900" y="700" width="3800" height="900" fill="#2a2a30"/><rect x="600" y="160" width="700" height="560" fill="#4a4a58"/><rect x="860" y="380" width="180" height="320" fill="#2a2230"/><rect x="760" y="700" width="380" height="30" fill="#5a5a62"/><rect x="720" y="730" width="460" height="30" fill="#4a4a52"/><rect x="1500" y="120" width="14" height="600" fill="#3a3a44"/><circle cx="1507" cy="120" r="26" fill="#ffe8a0"/><path d="M 1507 140 L 1300 720 L 1720 720 Z" fill="#ffe8a0" opacity=".12"/>`;
  return S; }
// ---------- small props for the cues ----------
export const ICON = {
  rattle: `<g><rect x="-10" y="0" width="20" height="150" rx="10" fill="#e8b84a" stroke="${OUT}" stroke-width="5"/><circle cx="0" cy="-40" r="70" fill="#e86a4a" stroke="${OUT}" stroke-width="6"/><circle cx="-20" cy="-60" r="14" fill="#fff" opacity=".6"/></g>`,
  pills: `<g>${Array.from({ length: 11 }, (_, i) => `<ellipse cx="${-150 + (i % 6) * 60}" cy="${-40 + Math.floor(i / 6) * 80}" rx="22" ry="12" fill="${['#f4f4f4', '#e8a040', '#a8d0e8'][i % 3]}" stroke="${OUT}" stroke-width="3" transform="rotate(${i * 17} ${-150 + (i % 6) * 60} ${-40 + Math.floor(i / 6) * 80})"/>`).join('')}</g>`,
  bag: `<g><path d="M -110 -60 L 110 -60 L 130 140 L -130 140 Z" fill="#f4d040" stroke="${OUT}" stroke-width="6"/><path d="M -50 -60 Q -50 -130 0 -130 Q 50 -130 50 -60" fill="none" stroke="${OUT}" stroke-width="8"/></g>`,
  bread: `<g>${Array.from({ length: 30 }, (_, i) => `<ellipse cx="${-180 + (i % 6) * 72}" cy="${-80 + Math.floor(i / 6) * 40}" rx="30" ry="16" fill="#d89a58" stroke="#7a4a20" stroke-width="3"/>`).join('')}</g>`,
  laptop: `<g><rect x="-170" y="-130" width="340" height="220" rx="12" fill="#2a2c34" stroke="${OUT}" stroke-width="5"/><rect x="-154" y="-114" width="308" height="188" fill="#dfeef8"/><path d="M -200 90 L 200 90 L 220 120 L -220 120 Z" fill="#9aa0a8" stroke="${OUT}" stroke-width="5"/></g>`,
  scarf: `<g><path d="M -120 -60 Q 0 20 120 -60 L 130 -20 Q 0 70 -130 -20 Z" fill="#e8843a" stroke="${OUT}" stroke-width="5"/><rect x="60" y="-20" width="50" height="160" fill="#e8843a" stroke="${OUT}" stroke-width="5"/>${[0, 1, 2].map((i) => `<rect x="60" y="${10 + i * 40}" width="50" height="10" fill="#c86a2a"/>`).join('')}</g>`,
  suit: `<g><path d="M -120 -110 L 0 -60 L 120 -110 L 140 140 L -140 140 Z" fill="#5a5e6a" stroke="${OUT}" stroke-width="6"/><path d="M 0 -60 L -30 140 L 30 140 Z" fill="#a83a3a"/></g>`,
  camera: `<g><rect x="-140" y="-90" width="280" height="180" rx="20" fill="#2a2c34" stroke="${OUT}" stroke-width="6"/><circle cx="0" cy="0" r="60" fill="#5a6a8a" stroke="${OUT}" stroke-width="6"/><circle cx="0" cy="0" r="30" fill="#1a1a22"/><rect x="60" y="-120" width="60" height="30" rx="6" fill="#2a2c34"/></g>`,
  calendarRed: '', heartbeat: `<g><path d="M -200 0 L -80 0 L -50 -70 L -10 80 L 30 -40 L 60 0 L 200 0" stroke="#e8584a" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>` };
export const gradPhoto = `<g><circle cx="0" cy="-20" r="56" fill="#f0c8a8"/><path d="M -60 -40 Q 0 -110 60 -40 L 70 30 L -70 30 Z" fill="#7a4a2a"/><circle cx="0" cy="-10" r="48" fill="#f0c8a8"/><path d="M -70 -64 L 0 -96 L 70 -64 L 0 -40 Z" fill="#1a1a22"/><path d="M -100 128 Q 0 40 100 128 Z" fill="#1a1a22"/></g>`;
