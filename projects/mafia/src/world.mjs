// Cast, sets and props for "What If You Were Reborn as a Mafia Boss's Only Weakness?" (shared style system).
// Sets return { sky, mid, back, floor } in world space: wall/floor line ~700, feet ~905. Furniture the camera must frame
// exactly lives on the floor (actor) plane, at real heights: table tops ~700, crib rail ~640.
import { f, rand, clamp, lerp } from '../../ifsuperpower/src/lib/util.mjs';
import { M, vary } from '../../ifsuperpower/src/style/palette.mjs';
import { envLine, OUT } from '../../ifsuperpower/src/style/lines.mjs';
import { texture, contactShadow } from '../../ifsuperpower/src/lib/components.mjs';
import { table as dinTable, crib, cribFront } from '../../secretchild/src/world.mjs';
export { crib, cribFront };
export const table = dinTable;

export const C = {
  VALE: { body: 'adult', variant: 'adult', top: 'teeDark', longSleeve: true, vneck: true, tie: 'tie', bottom: 'trousersDark', hair: 'hairBlack', hairStyle: 'sidePart', skin: 'skin', iris: 'irisBrown', beard: true },
  RUIZ: { body: 'adult', variant: 'adult', top: 'suitGrey', longSleeve: true, vneck: true, tie: 'tie', bottom: 'suitGrey', hair: 'hairGrey', hairStyle: 'bald', skin: 'skinTan', iris: 'irisBrown', glasses: true },
  PIA: { body: 'adultF', top: 'scrubs', longSleeve: true, bottom: 'trousersDark', hair: 'hairBlack', hairStyle: 'bun', lashes: true, skin: 'skinTan', iris: 'irisBrown' },
  SATO: { body: 'adult', variant: 'adult', top: 'coat', coat: true, bottom: 'trousersGrey', hair: 'hairBlack', hairStyle: 'short', skin: 'skinFair', iris: 'irisBrown', glasses: true },
  LENA: { body: 'adultF', top: 'sweaterPlum', longSleeve: true, bottom: 'jeans', hair: 'hairBlack', hairStyle: 'long', lashes: true, skin: 'skin', iris: 'irisGreen' },
  ORR: { body: 'adult', variant: 'adult', top: 'sweaterNavy', longSleeve: true, bottom: 'trousersDark', hair: 'hairGrey', hairStyle: 'sidePart', skin: 'skinFair', iris: 'irisGreen' },
  ELLIE: { body: 'adultF', top: 'scrubs', vneck: true, bottom: 'scrubs', hair: 'hairBrown', hairStyle: 'ponytail', lashes: true, skin: 'skinFair', iris: 'irisBrown' },
  GUARD: { body: 'adult', variant: 'adult', top: 'teeDark', longSleeve: true, vneck: true, tie: 'tie', bottom: 'trousersDark', hair: 'hairDark', hairStyle: 'short', skin: 'skinTan', glasses: false },
  BABY: { swaddle: 'swaddle', hair: 'hairBlack', hairStyle: 'babyHair' },
  BEAN1: { body: 'toddler', variant: 'baby', top: 'shirtRed', bottom: 'denimLight', hair: 'hairBlack', hairStyle: 'babyHair', thickBrows: true, skin: 'skinBaby' } };
C.GUARDS = ['skinTan', 'skinDeep', 'skinFair', 'skin', 'skinDeep', 'skinTan'].map((sk, i) => ({ ...C.GUARD, skin: sk, hair: ['hairDark', 'hairBlack', 'hairBrown', 'hairBlack', 'hairGrey', 'hairDark'][i], hairStyle: ['short', 'bald', 'short', 'sidePart', 'short', 'bald'][i] }));

const room = (wall, floor, deco = '', o = {}) => { const wy = o.wy || 700;
  const mid = `<rect x="-900" y="-500" width="3800" height="1260" fill="${wall}"/>` + deco + texture(-900, -500, 3800, 1260, 0.07) + `<rect x="-900" y="${wy}" width="3800" height="18" fill="${M.trim.base}"/>`;
  const fl = `<rect x="-900" y="${wy + 10}" width="3800" height="1400" fill="${floor}"/><rect x="-900" y="${wy + 10}" width="3800" height="60" fill="#1a1210" opacity=".2"/>` + Array.from({ length: 12 }, (_, i) => `<line x1="-900" y1="${wy + 40 + i * 64}" x2="2900" y2="${wy + 36 + i * 66}" ${envLine(vary(floor, -0.15), 0.5)}/>`).join('') + texture(-900, wy, 3800, 1400, 0.08);
  return { sky: `<rect x="-1200" y="-800" width="4400" height="2800" fill="${vary(wall, -0.1)}"/>`, mid, back: '', floor: fl }; };
export const night = (S, k = 0.5) => { S.mid += `<rect x="-900" y="-600" width="3800" height="2400" fill="#0e1430" opacity="${k}"/>`; S.floor += `<rect x="-900" y="708" width="3800" height="1400" fill="#0e1430" opacity="${k}"/>`; return S; };
const win = (x, y, w, h, nightK = 0, bars = 0) => `<rect x="${x - 16}" y="${y - 16}" width="${w + 32}" height="${h + 32}" fill="#3a3436"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${nightK ? '#1c2440' : '#b8cfe0'}"/><path d="M ${x} ${y} L ${x + w * 0.35} ${y} L ${x} ${y + h * 0.5} Z" fill="#fff" opacity=".12"/>` + (bars ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#8a9aa8" stroke-width="6" opacity=".6"/><text x="${x + w / 2}" y="${y + h - 12}" text-anchor="middle" font-family="Liberation Sans" font-size="16" fill="#cfe0ec" opacity=".7">BULLETPROOF</text>` : '');
// the nursery in the mansion: dark wood panels, a bulletproof window, the crib, a wall phone
export function nursery(t, nightK = 0, o = {}) { const S = room('#5a4a44', '#3a2a24', Array.from({ length: 12 }, (_, i) => `<rect x="${-600 + i * 300}" y="-200" width="280" height="880" fill="#6a5650" ${envLine('#3a2a24', 0.5)}/>`).join('') + win(1380, 140, 360, 300, nightK, 1) + `<rect x="300" y="120" width="120" height="170" rx="10" fill="#e8d8b8" stroke="${OUT}" stroke-width="4"/><rect x="318" y="140" width="84" height="40" rx="6" fill="#2a2a30"/>${Array.from({ length: 9 }, (_, i) => `<circle cx="${330 + (i % 3) * 30}" cy="${205 + Math.floor(i / 3) * 24}" r="8" fill="#c8c0b0" stroke="${OUT}" stroke-width="2"/>`).join('')}<path d="M 360 290 Q 380 340 340 380" stroke="#2a2a30" stroke-width="5" fill="none"/>`);
  S.floor += crib(960); S.cribFront = cribFront(960); return nightK ? night(S, 0.5 * nightK) : S; }
// the wall phone's handset (ringing = shakes)
export const wallPhoneRing = (k) => k <= 0 ? '' : `<g transform="translate(${f(360 + 4 * Math.sin(k * 80))} 200)"><path d="M -60 -60 l -30 -20 M 60 -60 l 30 -20 M -70 -20 l -30 0 M 70 -20 l 30 0" stroke="#f4d060" stroke-width="6" stroke-linecap="round"/></g>`;
// the long meeting room: a long table at waist height, chairs, the city at night behind
export function meeting(t, o = {}) { const S = room('#3a3436', '#2a2224', win(-200, 100, 2300, 420, 1) + Array.from({ length: 20 }, (_, i) => `<rect x="${-180 + i * 115}" y="${300 + rand(9, i) * 140}" width="90" height="300" fill="#2a3456" opacity=".9"/>`).join(''));
  if (!o.noTable) S.floor += table(300, 1620); return S; }
// laundry room: machines, a basket, folded blankets
export function laundry(t) { const S = room('#cfd8d8', '#9aa4a4', `<rect x="200" y="150" width="500" height="20" fill="#8a9494"/>` + Array.from({ length: 6 }, (_, i) => `<rect x="${220 + i * 76}" y="${110 - (i % 2) * 10}" width="66" height="40" rx="6" fill="${['#e8d8f0', '#d8e8f0', '#f0e8d8'][i % 3]}" stroke="${OUT}" stroke-width="2"/>`).join(''));
  S.floor += [1250, 1520].map((x) => `${contactShadow(x, 905, 240)}<rect x="${x - 120}" y="600" width="240" height="305" rx="16" fill="#f4f6f8" ${envLine('#8a9098', 0.8)}/><circle cx="${x}" cy="770" r="80" fill="#c8d8e4" stroke="${OUT}" stroke-width="5"/><circle cx="${x}" cy="770" r="54" fill="#a8c4d8"/><rect x="${x - 100}" y="620" width="200" height="40" rx="8" fill="#d8dce0"/>`).join('');
  return S; }
// the back hallway with the door (night)
export function hallway(t) { const S = room('#4a3e3a', '#2e2420', `<rect x="1300" y="240" width="260" height="460" fill="#3a2a22" ${envLine('#1a1210', 0.9)}/><circle cx="1530" cy="480" r="10" fill="#c9a24a"/><rect x="200" y="200" width="160" height="220" fill="#d8c8a0" stroke="#8a7a5a" stroke-width="10"/>`);
  return night(S, 0.45); }
// a garage at 2 a.m.
export function garage(t) { const S = room('#5a5e62', '#3a3e42', `<rect x="-900" y="-80" width="3800" height="30" fill="#f4fbff" opacity=".7"/>`); return night(S, 0.35); }
// inside a car at night: dashboard, windshield, street lights sliding by
export function carNight(t) { const S = {}, sh = (t * 500) % 700;
  S.sky = `<rect x="-1200" y="-800" width="4400" height="2800" fill="#141a30"/>`; S.mid = Array.from({ length: 10 }, (_, i) => { const x = -600 + ((i * 340 - sh * 2) % 3400 + 3400) % 3400; return `<circle cx="${x}" cy="${180 + rand(5, i) * 60}" r="${10 + rand(6, i) * 8}" fill="#ffd890" opacity=".8"/>`; }).join('');
  S.back = `<rect x="-900" y="0" width="3800" height="90" fill="#1a1a20"/><path d="M -900 0 L 140 0 L 320 700 L -900 700 Z" fill="#1a1a20"/><path d="M 2900 0 L 1780 0 L 1600 700 L 2900 700 Z" fill="#1a1a20"/>`;
  S.floor = `<rect x="-900" y="560" width="3800" height="900" fill="#26222a"/>` + [700, 1250].map((x) => `<rect x="${x - 170}" y="380" width="340" height="560" rx="60" fill="#3a3038" stroke="#120e12" stroke-width="5"/><rect x="${x - 90}" y="300" width="180" height="110" rx="30" fill="#3a3038" stroke="#120e12" stroke-width="5"/>`).join('');
  S.dash = `<path d="M -900 860 Q 960 800 2900 860 L 2900 1500 L -900 1500 Z" fill="#18161c" stroke="#0a080c" stroke-width="6"/><rect x="900" y="880" width="120" height="50" rx="8" fill="#2a3a5a"/>`; return S; }
// a closed warehouse at night, a black car, a streetlight
export function warehouse(t) { const S = {}; S.sky = `<rect x="-1200" y="-800" width="4400" height="2800" fill="#121830"/>`;
  S.mid = `<rect x="-900" y="200" width="3800" height="520" fill="#2a2e3a"/>` + Array.from({ length: 8 }, (_, i) => `<rect x="${-700 + i * 420}" y="260" width="300" height="200" fill="#343a48" stroke="#1a1e28" stroke-width="6"/>`).join('');
  S.back = ''; S.floor = `<rect x="-900" y="700" width="3800" height="900" fill="#2a2c30"/><rect x="1500" y="120" width="14" height="600" fill="#3a3a44"/><circle cx="1507" cy="120" r="26" fill="#ffe8a0"/><path d="M 1507 140 L 1300 720 L 1720 720 Z" fill="#ffe8a0" opacity=".1"/>`;
  return S; }
export const blackCar = (x, y = 905) => `${contactShadow(x, y, 620)}<path d="M ${x - 320} ${y - 40} L ${x - 300} ${y - 140} L ${x - 160} ${y - 220} L ${x + 140} ${y - 220} L ${x + 260} ${y - 140} L ${x + 320} ${y - 120} L ${x + 330} ${y - 40} Z" fill="#14161c" stroke="${OUT}" stroke-width="4"/><path d="M ${x - 140} ${y - 205} L ${x + 120} ${y - 205} L ${x + 220} ${y - 140} L ${x - 270} ${y - 140} Z" fill="#3a4a5e"/><circle cx="${x - 190}" cy="${y - 30}" r="52" fill="#0a0a0c" stroke="#4a4a52" stroke-width="10"/><circle cx="${x + 200}" cy="${y - 30}" r="52" fill="#0a0a0c" stroke="#4a4a52" stroke-width="10"/><rect x="${x + 300}" y="${y - 120}" width="26" height="22" rx="4" fill="#ffd890"/>`;
// the docks at night in the fog: planks, mooring posts, the water, cranes
export function docks(t) { const S = {}; S.sky = `<rect x="-1200" y="-800" width="4400" height="2800" fill="#1a2030"/>`;
  S.mid = `<rect x="-900" y="520" width="3800" height="200" fill="#20283a"/>` + [200, 1500].map((x) => `<path d="M ${x} 520 L ${x} 60 L ${x + 300} 60" stroke="#3a4050" stroke-width="16" fill="none"/>`).join('') + Array.from({ length: 6 }, (_, i) => `<rect x="${-600 + i * 520}" y="${380 + (i % 2) * 40}" width="360" height="160" fill="${['#6a3a2a', '#2a4a6a', '#5a5a3a'][i % 3]}" opacity=".7"/>`).join('');
  S.back = ''; S.floor = `<rect x="-900" y="700" width="3800" height="900" fill="#4a3e34"/>` + Array.from({ length: 30 }, (_, i) => `<line x1="${-900 + i * 130}" y1="700" x2="${-900 + i * 130 - 200}" y2="1600" stroke="#2e2620" stroke-width="5"/>`).join('') + [100, 1820].map((x) => `<rect x="${x - 26}" y="640" width="52" height="90" rx="10" fill="#2a2420" stroke="${OUT}" stroke-width="4"/>`).join('');
  return S; }
export const fog = (t, op = 0.35) => `<g opacity="${op}">${Array.from({ length: 6 }, (_, i) => `<ellipse cx="${f(((i * 420 + t * 30) % 2600) - 340)}" cy="${700 + (i % 3) * 120}" rx="520" ry="110" fill="#c8d0dc"/>`).join('')}</g>`;
// Lena's kitchen, a year later: warm daylight, a drawer, a pot
export function kitchen(t) { const S = room('#e8d8b8', '#b89878', win(1400, 150, 380, 280, 0) + Array.from({ length: 5 }, (_, i) => `<rect x="${120 + i * 200}" y="140" width="186" height="200" fill="#f4ecd8" ${envLine('#9a8a70', 0.6)}/>`).join(''));
  S.floor += `<rect x="100" y="560" width="1100" height="345" fill="#f4ecd8" ${envLine('#9a8a70', 0.7)}/><rect x="90" y="540" width="1120" height="26" fill="#6a5a4a"/><rect x="420" y="600" width="300" height="70" fill="#e8dcc0" ${envLine('#9a8a70', 0.7)}/><circle cx="570" cy="635" r="8" fill="#9a8a70"/>`;
  return S; }
// the ER where Ellie died (flashback)
export function er(t) { const S = room('#cfe4e0', '#a8b8b4', `<rect x="1300" y="160" width="300" height="200" rx="10" fill="#2a3440"/><path d="M 1320 260 L 1380 260 L 1400 210 L 1430 300 L 1460 240 L 1480 260 L 1580 260" stroke="#7ae0a0" stroke-width="6" fill="none"/>`);
  S.floor += `${contactShadow(960, 905, 800)}<rect x="560" y="700" width="800" height="90" rx="16" fill="#f4f6f8" stroke="${OUT}" stroke-width="4"/><rect x="580" y="790" width="20" height="115" fill="#c8ccd2"/><rect x="1320" y="790" width="20" height="115" fill="#c8ccd2"/>`;
  return S; }
// ---------- props ----------
// the silver coin, seen face-on (heads) or edge-on (spinning); k = spin phase
export const coin = (x, y, s = 1, k = 0, face = 'H') => { const w = Math.abs(Math.cos(k)) * 26 * s + 2;
  return `<g transform="translate(${f(x)} ${f(y)})"><ellipse rx="${f(w)}" ry="${f(26 * s)}" fill="#d8dce4" stroke="${OUT}" stroke-width="3"/><ellipse rx="${f(w * 0.78)}" ry="${f(20 * s)}" fill="none" stroke="#9aa0ac" stroke-width="2"/>${w > 14 * s ? `<text y="${f(9 * s)}" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="${f(26 * s)}" fill="#6a707c">${face}</text>` : ''}</g>`; };
export const coinBig = `<g><circle r="120" fill="#d8dce4" stroke="#2e221c" stroke-width="8"/><circle r="96" fill="none" stroke="#9aa0ac" stroke-width="6"/><circle cx="0" cy="-12" r="36" fill="#b8bec8"/><path d="M -46 60 Q 0 10 46 60" fill="#b8bec8"/><text y="100" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="26" fill="#6a707c">HEADS</text></g>`;
export const ICON = {
  pills: `<g><rect x="-50" y="-60" width="100" height="140" rx="16" fill="#e8a040" opacity=".9" stroke="#2e221c" stroke-width="6"/><rect x="-58" y="-86" width="116" height="36" rx="8" fill="#f4f4f4" stroke="#2e221c" stroke-width="6"/><rect x="-40" y="-10" width="80" height="50" fill="#fff"/></g>`,
  bag: `<g><path d="M -150 -40 L 150 -40 L 170 120 L -170 120 Z" fill="#3a2a22" stroke="#2e221c" stroke-width="8"/><path d="M -60 -40 Q -60 -110 0 -110 Q 60 -110 60 -40" fill="none" stroke="#2e221c" stroke-width="12"/><rect x="-20" y="10" width="40" height="40" fill="#e84a4a"/><rect x="-6" y="16" width="12" height="28" fill="#fff"/><rect x="-14" y="24" width="28" height="12" fill="#fff"/></g>`,
  envelope: `<g><rect x="-180" y="-110" width="360" height="220" fill="#d8c8a0" stroke="#2e221c" stroke-width="8"/><path d="M -180 -110 L 0 20 L 180 -110" fill="none" stroke="#2e221c" stroke-width="6"/></g>`,
  camera: `<g><rect x="-140" y="-90" width="280" height="180" rx="20" fill="#2a2c34" stroke="#2e221c" stroke-width="6"/><circle r="60" fill="#5a6a8a" stroke="#2e221c" stroke-width="6"/><circle r="30" fill="#1a1a22"/></g>`,
  carSeat: `<g><path d="M -90 -120 Q 0 -160 90 -120 L 110 90 Q 0 130 -110 90 Z" fill="#2a2c34" stroke="#2e221c" stroke-width="8"/><path d="M -60 -90 L -20 60 M 60 -90 L 20 60" stroke="#e8a040" stroke-width="12"/></g>` };
