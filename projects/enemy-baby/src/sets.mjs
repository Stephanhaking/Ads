// Sets for "Reborn as Your Biggest Enemy's Baby". Same rules as the shared system: soft, low-contrast backgrounds,
// thin env lines, mid-values kept, painterly texture on big surfaces, haze only near the horizon, depth planes.
// Each returns { sky (0.15), mid (0.35), back (0.7), floor (1.0) } in world space (wall/floor line ~700, feet ~900–980).
import { f, rand, clamp, lerp } from '../../ifsuperpower/src/lib/util.mjs';
import { M, vary } from '../../ifsuperpower/src/style/palette.mjs';
import { envLine, OUT, NONSCALE } from '../../ifsuperpower/src/style/lines.mjs';
import { haze, texture, groundShadow, contactShadow, cel, shine } from '../../ifsuperpower/src/lib/components.mjs';
import { tree, nurseryRoom } from '../../ifsuperpower/src/sets/sets.mjs';
import { TEX } from '../../ifsuperpower/src/core.mjs';
import { poster, balloons, rain } from './props.mjs';

const room = (wall, floor, o = {}) => {
  let mid = `<rect x="-900" y="-500" width="3800" height="1260" fill="${wall}"/>` + (o.wallDeco || '') + texture(-900, -500, 3800, 1260, 0.07) + `<rect x="-900" y="${o.wy || 700}" width="3800" height="18" fill="${M.trim.base}"/>`;
  let floorS = `<rect x="-900" y="${(o.wy || 700) + 10}" width="3800" height="1400" fill="${floor}"/>` + `<rect x="-900" y="${(o.wy || 700) + 10}" width="3800" height="60" fill="#3a2418" opacity=".18"/>` + Array.from({ length: 12 }, (_, i) => `<line x1="-900" y1="${(o.wy || 700) + 40 + i * 64}" x2="2900" y2="${(o.wy || 700) + 34 + i * 66}" ${envLine(vary(floor, -0.1), 0.5)}/>`).join('') + texture(-900, (o.wy || 700) + 10, 3800, 1400, 0.09);
  return { sky: `<rect x="-1200" y="-800" width="4400" height="2800" fill="${vary(wall, -0.08)}"/>`, mid, back: o.back || '', floor: floorS };
};
const window_ = (x, y, w, h, sky, night) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${sky}"/>${night ? Array.from({ length: 8 }, (_, i) => `<circle cx="${x + 20 + rand(77, i) * (w - 40)}" cy="${y + 20 + rand(78, i) * (h * 0.5)}" r="2.5" fill="#fff8d8"/>`).join('') : `<path d="M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h * 0.18} L ${x} ${y + h * 0.55} Z" fill="#fff" opacity=".18"/>`}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${M.trim.base}" stroke-width="16"/><line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="${M.trim.base}" stroke-width="10"/><line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" stroke="${M.trim.base}" stroke-width="8"/>`;

// prologue: the birthday party (evening, indoors): streamers, balloons, fairy lights, a framed photo wall
export function party(t) { const S = room('#c98d6e', '#9a6e4e', { wallDeco:
  window_(1380, 120, 360, 300, '#2a3460', true) + `<path d="M -600 60 Q -300 140 0 60 Q 300 140 600 60 Q 900 140 1200 60 Q 1500 140 1800 60 Q 2100 140 2400 60" stroke="#f6eedc" stroke-width="3" fill="none"/>` + Array.from({ length: 26 }, (_, i) => `<circle cx="${-560 + i * 116}" cy="${84 + Math.abs(Math.sin(i * 0.9)) * 26}" r="9" fill="${['#ffd890', '#ffb3a0', '#c8f0ff'][i % 3]}"/><circle cx="${-560 + i * 116}" cy="${84 + Math.abs(Math.sin(i * 0.9)) * 26}" r="22" fill="#ffe0a0" opacity="${f(0.18 + 0.1 * Math.sin(t * 3 + i))}"/>`).join('') +
  [0, 1, 2, 3].map((i) => `<rect x="${-200 + i * 170}" y="${250 + (i % 2) * 40}" width="120" height="96" fill="${M.trim.base}"/><rect x="${-188 + i * 170}" y="${262 + (i % 2) * 40}" width="96" height="72" fill="${['#a8c4d8', '#d8b8a0', '#b8d0a8', '#d0b0c8'][i]}"/>`).join('') +
  `<rect x="300" y="210" width="760" height="70" rx="10" fill="#f6eedc"/><text x="680" y="262" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="48" fill="#b8453c" letter-spacing="4">HAPPY 22nd</text>` });
  S.back = balloons(1100, 300, 1.0, t) + balloons(-300, 330, 0.9, t + 2, ['teeBlue', 'lampStar', 'shirtRed']);
  return S; }
// finale: the backyard party (day): fence, trees, string lights, grass
export function backyard(t) {
  const S = {};
  S.sky = `<defs><linearGradient id="bysk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ab8dc"/><stop offset="1" stop-color="#f0e2c4"/></linearGradient></defs><rect x="-1500" y="-800" width="5200" height="1500" fill="url(#bysk)"/>` + [[-400, -40, 800, 0], [800, -80, 700, 1], [1800, -30, 860, 2]].map(([x, y, w, k], i) => `<image href="${TEX.cloud[k]}" x="${f(x + t * (5 + i * 2))}" y="${y}" width="${w}" height="${w * 0.4}"/>`).join('') + haze(-1500, 200, 5200, 360, '#eee2cc', 0.3);
  S.mid = `<rect x="-1500" y="560" width="5200" height="1500" fill="#8aa860"/>` + Array.from({ length: 12 }, (_, i) => tree(-1100 + i * 420, 600, 120 + rand(9, i) * 30, 70 + i)).join('');
  S.back = `<rect x="-1500" y="520" width="5200" height="200" fill="#c8a478"/>` + Array.from({ length: 70 }, (_, i) => `<rect x="${-1500 + i * 76}" y="500" width="64" height="220" rx="4" fill="${vary('#c8a478', (rand(4, i) - 0.5) * 0.08)}" ${envLine('#8a6a48', 0.4)}/>`).join('') +
    `<path d="M -1200 380 Q -600 470 0 380 Q 600 470 1200 380 Q 1800 470 2400 380" stroke="#4a3a30" stroke-width="3" fill="none"/>` + Array.from({ length: 30 }, (_, i) => `<circle cx="${-1150 + i * 120}" cy="${400 + Math.abs(Math.sin(i * 0.52)) * 36}" r="9" fill="#ffe6a8"/>`).join('');
  S.floor = `<rect x="-1500" y="716" width="5200" height="1400" fill="#96b46a"/>` + Array.from({ length: 160 }, (_, i) => { const x = rand(12, i) * 4200 - 1000, y = 730 + rand(12, i + 300) * 600; return `<path d="M ${f(x)} ${f(y)} q 4 -18 10 -26 M ${f(x + 6)} ${f(y)} q 2 -14 -6 -24" stroke="#6e9248" stroke-width="3" fill="none"/>`; }).join('') + texture(-1500, 716, 5200, 1400, 0.09);
  return S; }
// maternity room (I): pale sage wall, window with morning light, monitor, the bed
export function maternity(t) { const S = room('#c9d6c4', '#b8b0a2', { wallDeco: window_(1300, 90, 420, 330, '#cfe4f0', false) +
  `<rect x="140" y="210" width="230" height="160" rx="12" fill="#2c3440"/><path d="M 160 300 L 200 300 L 218 258 L 240 340 L 262 286 L 280 300 L 350 300" stroke="#7ae0a0" stroke-width="5" fill="none" stroke-linejoin="round"/><rect x="246" y="370" width="16" height="330" fill="#a8b0b8"/>` +
  `<path d="M 1300 120 L 1720 120 L 1100 1100 L 680 1100 Z" fill="#fff8e4" opacity=".12"/>` });
  S.back = `${contactShadow(980, 900, 1100)}<rect x="420" y="560" width="1120" height="320" rx="30" fill="${M.white.base}" ${envLine('#9aa0a6', 0.7)}/><rect x="430" y="640" width="1100" height="240" rx="26" fill="${M.gown.highlight}"/><rect x="400" y="430" width="60" height="460" rx="20" fill="#b8c0c8"/><rect x="1500" y="500" width="60" height="390" rx="20" fill="#b8c0c8"/>`;
  return S; }
// the purple room with the crib (II–IV); night variant darkens and lets the star lamp glow
export function purpleRoom(t, night = 0) { const S = nurseryRoom(TEX, t);
  if (night) { S.mid += `<rect x="-900" y="-600" width="3800" height="2400" fill="#0e1030" opacity="${f(0.62 * night)}"/>`; S.floor += `<rect x="-900" y="600" width="3800" height="1400" fill="#0e1030" opacity="${f(0.62 * night)}"/>`; }
  return S; }
// Dr. Okafor's clinic (II): light blue wall, eye chart, scale, a certificate
export function clinic(t) { return room('#bcd2dc', '#a8a49c', { wallDeco: `<rect x="160" y="170" width="200" height="280" fill="#f6f2ea"/>` + ['E', 'F P', 'T O Z', 'L P E D'].map((l, i) => `<text x="260" y="${230 + i * 52}" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="${44 - i * 8}" fill="#2a2a30">${l}</text>`).join('') +
  `<rect x="1460" y="200" width="200" height="150" fill="#efe2c4" stroke="#b8945a" stroke-width="10"/><rect x="1490" y="235" width="140" height="10" fill="#8a7a60"/><rect x="1490" y="262" width="100" height="8" fill="#8a7a60"/>` + window_(700, 120, 360, 280, '#cfe4f0', false),
  back: `${contactShadow(1600, 860, 300)}<rect x="1480" y="640" width="240" height="220" rx="10" fill="#d8d4cc" ${envLine('#8a8880', 0.6)}/><rect x="1500" y="600" width="200" height="40" rx="8" fill="#c8c4bc"/>` }); }
// "Baby and Me" studio (II): mirror wall, mats, the banner
export function studio(t) { return room('#e6d2b8', '#c49a6a', { wallDeco: `<rect x="-400" y="120" width="2700" height="500" fill="#c4d8e2"/><path d="M -400 120 L 300 120 L -100 620 L -400 620 Z" fill="#fff" opacity=".18"/><path d="M 900 120 L 1100 120 L 700 620 L 500 620 Z" fill="#fff" opacity=".12"/>` + [0, 1, 2, 3, 4, 5].map((i) => `<line x1="${-400 + i * 540}" y1="120" x2="${-400 + i * 540}" y2="620" stroke="#a8b8c0" stroke-width="6"/>`).join('') + `<rect x="560" y="40" width="800" height="70" rx="12" fill="#f6eedc"/><text x="960" y="92" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="44" fill="#d24a46" letter-spacing="3">BABY &amp; ME</text>`,
  back: [['#e8843a', 300], ['#4a7cd2', 760], ['#5aa860', 1220], ['#d24a46', 1680]].map(([c, x]) => `<rect x="${x - 190}" y="810" width="380" height="60" rx="10" fill="${c}" opacity=".85" ${envLine(vary(c, -0.2), 0.6)}/>`).join('') }); }
// bathroom (III): tiles + tub
export function bathroom(t) { return room('#cfe2e4', '#9fb8bc', { wallDeco: Array.from({ length: 220 }, (_, i) => `<rect x="${-880 + (i % 22) * 120}" y="${-480 + Math.floor(i / 22) * 120}" width="116" height="116" fill="#d8eaec" ${envLine('#a8c4c8', 0.5)}/>`).join(''),
  back: `${contactShadow(960, 930, 1200)}<rect x="360" y="620" width="1200" height="300" rx="80" fill="${M.white.base}" ${envLine('#8aa0a8', 0.7)}/><rect x="400" y="640" width="1120" height="70" rx="30" fill="#a8d4e8"/><rect x="1440" y="520" width="20" height="120" fill="#b8c0c8"/>` }); }
// living room (V): sofa, rug, window, hallway door with a drawer cabinet; night variant
export function living(t, night = 0) { const S = room(night ? '#5a5a7a' : '#d8c4a4', night ? '#4a4050' : '#a88462', { wallDeco: window_(1360, 140, 340, 280, night ? '#20284a' : '#bcd8ec', night) + `<rect x="160" y="200" width="230" height="500" fill="${night ? '#3a3448' : '#b89a78'}" ${envLine('#6a5a48', 0.6)}/>` + `<rect x="880" y="200" width="160" height="110" fill="${M.trim.base}"/><rect x="892" y="212" width="136" height="86" fill="#d8b8a0"/>`,
  back: `${contactShadow(700, 830, 800)}<rect x="300" y="560" width="800" height="230" rx="40" fill="${night ? '#3c4a5a' : '#6a8aa6'}" ${envLine('#3a4a5a', 0.6)}/><rect x="300" y="500" width="800" height="110" rx="40" fill="${night ? '#46566a' : '#7a9ab6'}"/><rect x="1460" y="640" width="260" height="190" rx="8" fill="${night ? '#4a3a30' : '#8a6444'}" ${envLine('#4a3424', 0.6)}/><rect x="1480" y="680" width="220" height="50" rx="4" fill="${night ? '#5a4838' : '#9a7454'}"/><rect x="1575" y="700" width="30" height="10" rx="4" fill="#d8c8a0"/><ellipse cx="960" cy="930" rx="560" ry="80" fill="${night ? '#5a4a6a' : '#c8786a'}" opacity=".6"/>` });
  return S; }
// the park (VI, VIII, IX): grass, path, trees, a lamp post with MISSING posters, the bench. rain variant for the evening
export function park(t, rainy = 0) {
  const S = {}, dusk = rainy;
  S.sky = `<defs><linearGradient id="pksk${dusk ? 'r' : 'd'}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dusk ? '#4a5670' : '#8ab8dc'}"/><stop offset="1" stop-color="${dusk ? '#9a8a8e' : '#efe2c6'}"/></linearGradient></defs><rect x="-1500" y="-800" width="5200" height="1500" fill="url(#pksk${dusk ? 'r' : 'd'})"/>` + (dusk ? '' : [[-500, -30, 820, 1], [700, -70, 760, 2], [1700, -20, 880, 0]].map(([x, y, w, k], i) => `<image href="${TEX.cloud[k]}" x="${f(x + t * (5 + i * 2))}" y="${y}" width="${w}" height="${w * 0.4}"/>`).join('')) + haze(-1500, 200, 5200, 380, dusk ? '#8a8494' : '#eee2cc', 0.3);
  S.mid = `<rect x="-1500" y="540" width="5200" height="1500" fill="${dusk ? '#5a7050' : '#8aac62'}"/>` + Array.from({ length: 12 }, (_, i) => tree(-1100 + i * 420, 590, 110 + rand(19, i) * 30, 90 + i, dusk ? { dark: '#2e4632', mid: '#3e5a3e', lite: '#5a7a52' } : {})).join('');
  S.back = `<rect x="-1500" y="640" width="5200" height="1500" fill="${dusk ? '#647a56' : '#9cb86c'}"/>` + tree(-300, 700, 150, 7, dusk ? { dark: '#2e4632', mid: '#3e5a3e', lite: '#5a7a52' } : {}) + tree(2200, 700, 160, 8, dusk ? { dark: '#2e4632', mid: '#3e5a3e', lite: '#5a7a52' } : {});
  // path + lamp post with posters + bench (character plane)
  let g = `<rect x="-1500" y="720" width="5200" height="1400" fill="${dusk ? '#6a7e5a' : '#a2bc72'}"/><path d="M -1500 860 Q 400 800 1200 840 T 3700 850 L 3700 980 Q 1200 960 400 990 T -1500 1000 Z" fill="${dusk ? '#7a7470' : '#d8c8a4'}"/>`;
  g += `${groundShadow(1180, 860, 18, 520, 0.22)}<rect x="1168" y="300" width="24" height="560" fill="${cel('teeDark')}" ${envLine('#2a2a30', 0.7)}/><path d="M 1140 300 L 1220 300 L 1200 260 L 1160 260 Z" fill="${cel('teeDark')}"/><circle cx="1180" cy="318" r="${dusk ? 44 : 0}" fill="#ffe0a0" opacity=".5"/>`;
  g += poster(1180, 520, 0.75, 1, -3) + poster(1180, 690, 0.7, 0.6, 4);
  g += `${contactShadow(900, 900, 520)}<rect x="660" y="760" width="480" height="26" rx="8" fill="${cel('clipboard')}" ${envLine(M.clipboard.line, 0.8)}/><rect x="660" y="700" width="480" height="22" rx="8" fill="${cel('clipboard')}" ${envLine(M.clipboard.line, 0.8)}/><rect x="690" y="786" width="20" height="110" fill="#3a3a40"/><rect x="1090" y="786" width="20" height="110" fill="#3a3a40"/>`;
  g += texture(-1500, 720, 5200, 1400, 0.09);
  if (dusk) g += Array.from({ length: 10 }, (_, i) => `<ellipse cx="${-600 + rand(55, i) * 3200}" cy="${900 + rand(56, i) * 200}" rx="${70 + rand(57, i) * 90}" ry="10" fill="#b8c4d4" opacity=".35"/>`).join('');
  S.floor = g; S.rain = (tt) => (dusk ? rain(tt, 0.55) : '');
  return S; }
// the school track (VII): lanes, the stands with a crowd, finish line, flags
export function track(t) {
  const S = {};
  S.sky = `<defs><linearGradient id="trsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86b6dc"/><stop offset="1" stop-color="#f2e2c0"/></linearGradient></defs><rect x="-1500" y="-800" width="5200" height="1500" fill="url(#trsk)"/>` + [[-300, -20, 820, 2], [1300, -60, 780, 0]].map(([x, y, w, k], i) => `<image href="${TEX.cloud[k]}" x="${f(x + t * 6)}" y="${y}" width="${w}" height="${w * 0.4}"/>`).join('');
  let st = `<path d="M -1500 260 L 3700 260 L 3700 1600 L -1500 1600 Z" fill="#9aa4b0"/>`;
  for (let r = 0; r < 5; r++) { st += `<rect x="-1500" y="${280 + r * 64}" width="5200" height="16" fill="#c8ccd2"/>`; for (let i = 0; i < 80; i++) { const x = -1460 + i * 66 + (r % 2) * 30, c = ['#d24a46', '#4a7cd2', '#e8b83c', '#5aa860', '#f4f1ea', '#7a4a78'][(i * 7 + r) % 6];
    st += `<circle cx="${x}" cy="${266 + r * 64}" r="18" fill="${M.skin.base}" opacity=".9"/><rect x="${x - 20}" y="${282 + r * 64}" width="40" height="30" rx="10" fill="${c}" opacity=".9"/>`; } }
  S.mid = st + haze(-1500, 240, 5200, 380, '#eee2cc', 0.18) + Array.from({ length: 12 }, (_, i) => `<path d="M ${-1300 + i * 420} 180 L ${-1300 + i * 420} 250" stroke="#7a7a80" stroke-width="5"/><path d="M ${-1300 + i * 420} 180 L ${-1240 + i * 420} 196 L ${-1300 + i * 420} 212 Z" fill="${['#d24a46', '#4a7cd2', '#e8b83c'][i % 3]}"/>`).join('');
  S.back = `<rect x="-1500" y="600" width="5200" height="1500" fill="#6aa04e"/>`;
  let g = `<rect x="-1500" y="680" width="5200" height="1400" fill="#c46a4c"/>`;
  for (let i = 0; i < 7; i++) g += `<line x1="-1500" y1="${700 + i * 64}" x2="3700" y2="${700 + i * 64}" stroke="#f4ece0" stroke-width="5" opacity=".8"/>`;
  g += `<rect x="1460" y="680" width="60" height="460" fill="url(#finish)"/>` + texture(-1500, 680, 5200, 1400, 0.1);
  S.floor = `<defs><pattern id="finish" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#f4f1ea"/><rect width="15" height="15" fill="#2a2a30"/><rect x="15" y="15" width="15" height="15" fill="#2a2a30"/></pattern></defs>` + g;
  return S; }
// in the car at night (VI end): dashboard, windscreen, passing street lights
export function carNight(t) {
  const S = {};
  S.sky = `<rect x="-1500" y="-800" width="5200" height="2800" fill="#141a2c"/>` + Array.from({ length: 6 }, (_, i) => `<circle cx="${((i * 420 - t * 30) % 2400) - 200}" cy="120" r="10" fill="#ffd890"/><circle cx="${((i * 420 - t * 30) % 2400) - 200}" cy="120" r="60" fill="#ffd890" opacity=".12"/>`).join('');
  S.mid = `<rect x="-1500" y="300" width="5200" height="300" fill="#1e2438"/>` + Array.from({ length: 30 }, (_, i) => `<rect x="${-1400 + i * 180}" y="${360 - (i % 4) * 40}" width="120" height="${240 + (i % 4) * 40}" fill="#262c42"/>${rand(61, i) > 0.5 ? `<rect x="${-1370 + i * 180}" y="${380 - (i % 4) * 40}" width="20" height="24" fill="#f2c27a" opacity=".8"/>` : ''}`).join('');
  S.back = `<path d="M -600 -200 L 2520 -200 L 2520 140 Q 960 60 -600 140 Z" fill="#2a2a34"/><path d="M -600 640 Q 960 560 2520 640 L 2520 1400 L -600 1400 Z" fill="#2e2e38"/><rect x="200" y="560" width="300" height="90" rx="20" fill="#24242c"/><circle cx="350" cy="604" r="34" fill="#3a4a6a" opacity=".8"/>`;
  S.floor = '';
  return S; }
