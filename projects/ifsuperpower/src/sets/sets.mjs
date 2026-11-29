// Backgrounds. Softer than the characters: thin low-contrast lines or none, mid-values kept, texture on large
// surfaces, haze as a vertical gradient near the horizon only. Each set returns its depth planes separately so the
// scene camera can parallax them: sky (0.15), mid (0.35), back (0.7), floor (1.0, under the characters), fg (1.25).
import { f, rand, lerp, clamp } from '../lib/util.mjs';
import { M, vary } from '../style/palette.mjs';
import { envLine, OUT } from '../style/lines.mjs';
import { haze, texture, groundShadow, contactShadow, cel, shine } from '../lib/components.mjs';
import { GROUND } from '../style/light.mjs';

// static patterns (built once, added to the page defs): bricks with per-brick variation, hospital panels
export function setDefs() {
  let br = ''; const bw = 44, bh = 16;
  for (let row = 0; row < 8; row++) for (let c = -1; c < 12; c++) { const x = c * bw + (row % 2) * bw / 2, k = (rand(7, row * 31 + c) - 0.5) * 0.09;
    br += `<rect x="${x + 1.5}" y="${row * bh + 1.5}" width="${bw - 3}" height="${bh - 3}" rx="1.5" fill="${vary(M.brick.base, k)}"/>`; }
  for (let i = 0; i < 6; i++) br += `<rect x="${rand(9, i) * 480}" y="${rand(9, i + 50) * 120}" width="${30 + rand(9, i + 9) * 60}" height="${8 + rand(9, i + 19) * 10}" fill="${M.brick.shadow}" opacity=".18"/>`;
  return `<pattern id="bricks" width="${bw * 11}" height="${bh * 8}" patternUnits="userSpaceOnUse"><rect width="${bw * 11}" height="${bh * 8}" fill="${M.mortar.base}"/>${br}</pattern>`;
}
const sky = (x, y, w, h, top, mid, low, id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".6" stop-color="${mid}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
const clouds = (tex, t, list, op = 1) => list.map(([x, y, w, k], i) => `<image href="${tex.cloud[k % 3]}" x="${f(x + t * (6 + i * 3))}" y="${y}" width="${w}" height="${w * 0.4}" opacity="${op}"/>`).join('');
// lumpy tree canopy: 3 value clumps, seeded, no hard outline
export function tree(x, y, r, seed, o = {}) {
  const dark = o.dark || M.leafDark.base, mid = o.mid || M.leafMid.base, lite = o.lite || M.leafLight.base;
  let v = groundShadow(x, y, r * 0.9, r * 1.6, 0.26) + contactShadow(x, y + 2, r * 0.9);
  v += `<path d="M ${f(x - r * 0.1)} ${f(y)} L ${f(x - r * 0.07)} ${f(y - r * 1.2)} L ${f(x + r * 0.07)} ${f(y - r * 1.2)} L ${f(x + r * 0.11)} ${f(y)} Z" fill="${cel('trunk')}" ${envLine(M.trunk.line, 0.6)}/>`;
  const cy = y - r * 1.55, blob = (n, rr, ox, oy, col, sd) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + rand(seed + sd, i), d = rr * (0.45 + rand(seed + sd, i + 40) * 0.35);
    return `<circle cx="${f(x + ox + Math.cos(a) * d)}" cy="${f(cy + oy + Math.sin(a) * d * 0.85)}" r="${f(rr * (0.42 + rand(seed + sd, i + 80) * 0.25))}" fill="${col}"/>`; }).join('');
  v += blob(11, r, 0, 0, dark, 1) + blob(8, r * 0.72, -r * 0.16, -r * 0.14, mid, 2) + blob(5, r * 0.38, -r * 0.34, -r * 0.36, lite, 3);
  v += blob(3, r * 0.25, r * 0.3, r * 0.25, dark, 4);
  return v;
}

// ---------- the schoolyard ----------
export function yard(tex, t) {
  const S = {};
  S.sky = sky(-1500, -700, 5200, 1400, M.sky.top, M.sky.mid, M.sky.low, 'ysk') + clouds(tex, t, [[-600, -40, 820, 0], [500, -80, 700, 1], [1500, -20, 900, 2], [2500, -60, 760, 0]]) +
    Array.from({ length: 26 }, (_, i) => `<circle cx="${-900 + i * 180}" cy="${300 + (i % 3) * 12}" r="${80 + rand(3, i) * 40}" fill="#a8b49a"/>`).join('') + haze(-1500, 120, 5200, 280, '#eadfcc', 0.35);
  // school building (midground): warm red-orange brick, cream trims, framed windows, doors, downpipes
  let b = `<rect x="-1200" y="160" width="4600" height="430" fill="url(#bricks)"/>`;
  b += `<rect x="-1200" y="148" width="4600" height="24" fill="${M.trim.base}" ${envLine(M.trim.line)}/><rect x="-1200" y="560" width="4600" height="32" fill="${M.brick.shadow}"/>`;
  for (let i = 0; i < 18; i++) for (const wy of [222, 392]) { const x = -1100 + i * 260;
    b += `<rect x="${x - 9}" y="${wy - 9}" width="168" height="138" rx="3" fill="${M.trim.base}"/><rect x="${x}" y="${wy}" width="150" height="120" fill="${M.glass.base}"/><path d="M ${x} ${wy} L ${x + 150} ${wy} L ${x + 150} ${wy + 30} L ${x} ${wy + 78} Z" fill="${M.glass.highlight}" opacity=".45"/><rect x="${x + 72}" y="${wy}" width="6" height="120" fill="${M.trim.base}"/><rect x="${x - 15}" y="${wy + 126}" width="180" height="10" fill="${M.trim.shadow}"/><rect x="${x}" y="${wy}" width="150" height="14" fill="${M.glass.shadow}" opacity=".5"/>`; }
  b += [180, 2000].map((x) => `<rect x="${x}" y="392" width="130" height="170" rx="4" fill="${M.trunk.base}"/><rect x="${x + 8}" y="402" width="54" height="160" fill="${M.trunk.highlight}" opacity=".5"/><rect x="${x - 22}" y="374" width="174" height="20" fill="${M.trim.base}"/>`).join('');
  b += [860, 1740, 2620].map((x) => `<rect x="${x}" y="150" width="12" height="430" fill="#8e8a86" opacity=".7"/>`).join('');
  S.mid = `<rect x="-1500" y="580" width="5200" height="1500" fill="${vary(M.asphalt.base, 0.05)}"/>` + b + `<rect x="-1200" y="148" width="4600" height="444" fill="url(#paint)" opacity=".08" style="mix-blend-mode:soft-light"/>` + haze(-1200, 140, 4600, 460, '#efe2cc', 0.14);
  // back plane: trees + fence + its shadows
  let k = `<rect x="-1500" y="630" width="5200" height="1500" fill="${vary(M.asphalt.base, 0.02)}"/>` + Array.from({ length: 10 }, (_, i) => tree(-760 + i * 470 + rand(5, i) * 80, 640, 92 + rand(5, i + 9) * 26, 20 + i, i % 3 === 1 ? { dark: '#3c6448', mid: '#55845c', lite: '#86b47a' } : i % 3 === 2 ? { dark: '#4a6a36', mid: '#6a9244', lite: '#a3c066' } : {})).join('');
  k += `<g opacity=".55" stroke="${M.fence.shadow}" stroke-width="1.6">${Array.from({ length: 190 }, (_, i) => `<line x1="${-1200 + i * 26}" y1="476" x2="${-1150 + i * 26}" y2="640"/><line x1="${-1150 + i * 26}" y1="476" x2="${-1200 + i * 26}" y2="640"/>`).join('')}</g>`;
  k += `<rect x="-1200" y="470" width="5200" height="9" rx="4" fill="${cel('fence')}"/>` + Array.from({ length: 30 }, (_, i) => `${groundShadow(-1200 + i * 180 + 5, 642, 10, 170, 0.2)}<rect x="${-1200 + i * 180}" y="470" width="10" height="172" fill="${cel('fence')}" ${envLine(M.fence.line, 0.5)}/>`).join('');
  S.back = k;
  // floor (character plane): asphalt with stains, cracks, AO at the fence base, court lines, hopscotch, cast shadows
  let g = `<defs><linearGradient id="yfl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${vary(M.asphalt.base, 0.03)}"/><stop offset="1" stop-color="${vary(M.asphalt.base, -0.06)}"/></linearGradient><linearGradient id="yao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2418" stop-opacity=".32"/><stop offset="1" stop-color="#3a2418" stop-opacity="0"/></linearGradient></defs>`;
  g += `<rect x="-1500" y="640" width="5200" height="1400" fill="url(#yfl)"/><rect x="-1500" y="640" width="5200" height="60" fill="url(#yao)"/>`;
  g += Array.from({ length: 26 }, (_, i) => `<ellipse cx="${-900 + rand(8, i) * 4200}" cy="${700 + rand(8, i + 30) * 900}" rx="${60 + rand(8, i + 60) * 160}" ry="${14 + rand(8, i + 90) * 30}" fill="${rand(8, i + 7) > 0.5 ? M.asphalt.shadow : M.asphalt.highlight}" opacity="${f(0.1 + rand(8, i + 3) * 0.12)}"/>`).join('');
  g += Array.from({ length: 10 }, (_, i) => { const x = -800 + rand(6, i) * 4000, y = 720 + rand(6, i + 20) * 800; return `<path d="M ${f(x)} ${f(y)} l 36 10 l 22 -8 l 46 16 l 20 -6" ${envLine(M.asphalt.shadow, 0.7)} fill="none"/>`; }).join('');
  g += `<path d="M -1500 990 L 3700 990" stroke="#efe6d6" stroke-width="9" opacity=".65"/><ellipse cx="2300" cy="990" rx="380" ry="70" fill="none" stroke="#efe6d6" stroke-width="9" opacity=".65"/>`;
  g += [0, 1, 2, 3, 4].map((i) => `<g transform="skewX(-20)"><rect x="${560 + i * 112}" y="1020" width="102" height="70" fill="none" stroke="#e9d572" stroke-width="7" opacity=".7"/><text x="${596 + i * 112}" y="1072" font-family="Liberation Sans" font-weight="bold" font-size="40" fill="#e9d572" opacity=".7">${i + 1}</text></g>`).join('');
  g += texture(-1500, 640, 5200, 1400, 0.09);
  S.floor = g;
  // foreground props (blurred slightly, darker): a backpack and the edge of a bench
  S.fg = (x0) => { x0 += 120; return `<g filter="url(#fgblur)" opacity=".96"><path d="M ${x0} 1180 L ${x0} 980 Q ${x0 + 10} 930 ${x0 + 70} 928 L ${x0 + 210} 928 Q ${x0 + 260} 930 ${x0 + 262} 980 L ${x0 + 262} 1180 Z" fill="${vary(M.shirtGreen.shadow, -0.08)}"/><rect x="${x0 + 30}" y="1000" width="200" height="90" rx="20" fill="${vary(M.shirtGreen.shadow, -0.14)}"/><path d="M ${x0 + 60} 930 Q ${x0 + 130} 860 ${x0 + 200} 930" stroke="#2a2a26" stroke-width="14" fill="none"/></g>`; };
  return S;
}

// ---------- hospital exterior (morning) ----------
export function hospital(tex, t, open = 0) {
  const S = {};
  S.sky = sky(-1500, -800, 5200, 1500, '#8fb6d8', '#d8dde0', '#f0e0c6', 'hsk') + clouds(tex, t, [[-500, -60, 900, 1], [700, -100, 760, 2], [1700, -40, 840, 0]]) +
    Array.from({ length: 22 }, (_, i) => `<rect x="${-1000 + i * 230}" y="${170 + rand(4, i) * 120}" width="${120 + rand(4, i + 5) * 90}" height="500" fill="#b4bcc6"/>`).join('') + haze(-1500, 100, 5200, 420, '#eae4da', 0.4);
  let b = `<rect x="80" y="100" width="1760" height="760" fill="${M.hospitalWall.base}"/><rect x="1840" y="160" width="420" height="700" fill="${M.hospitalWall.shadow}"/><rect x="60" y="84" width="1800" height="26" fill="${M.hospitalTrim.base}"/>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) { const x = 140 + c * 190, y = 150 + r * 150, lit = rand(12, r * 9 + c) > 0.8;
    b += `<rect x="${x - 6}" y="${y - 6}" width="132" height="102" fill="${M.hospitalTrim.base}"/><rect x="${x}" y="${y}" width="120" height="90" fill="${lit ? '#f0d49a' : M.hospitalGlass.base}"/><path d="M ${x} ${y} L ${x + 120} ${y} L ${x + 120} ${y + 22} L ${x} ${y + 60} Z" fill="${M.hospitalGlass.highlight}" opacity="${lit ? 0.15 : 0.4}"/><rect x="${x - 10}" y="${y + 92}" width="140" height="9" fill="${M.hospitalWall.shadow}"/>`; }
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) b += `<rect x="${1880 + c * 120}" y="${200 + r * 150 + c * 4}" width="70" height="88" fill="${M.hospitalGlass.shadow}"/>`;
  // entrance: canopy, sign, sliding doors with warm interior light
  b += `<rect x="600" y="690" width="720" height="170" fill="#3a2e28"/><rect x="600" y="690" width="720" height="170" fill="#ffd890" opacity="${f(0.18 + open * 0.3)}"/>`;
  b += `<rect x="${f(600 - open * 330)}" y="690" width="360" height="170" fill="${M.doorGlass.base}" opacity=".55" ${envLine(M.door.line)}/><rect x="${f(960 + open * 330)}" y="690" width="360" height="170" fill="${M.doorGlass.base}" opacity=".55" ${envLine(M.door.line)}/>`;
  b += `<path d="M 520 650 L 1400 650 L 1440 690 L 480 690 Z" fill="${M.hospitalTrim.base}" ${envLine(M.hospitalTrim.line)}/><rect x="1120" y="572" width="380" height="58" rx="8" fill="${M.sign.base}"/><text x="1310" y="613" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="34" fill="#fbf4ea" letter-spacing="2">+ CITY HOSPITAL</text>`;
  S.mid = `<rect x="-1500" y="850" width="5200" height="1500" fill="#bdb6ac"/>` + b + `<rect x="60" y="84" width="2200" height="780" fill="url(#paint)" opacity=".07" style="mix-blend-mode:soft-light"/>` + haze(-200, 80, 2600, 800, '#efe8dc', 0.12);
  S.back = `<rect x="-1500" y="855" width="5200" height="1500" fill="#b4ada3"/>` + tree(250, 862, 110, 61) + tree(1700, 862, 120, 64, { dark: '#3c6448', mid: '#55845c', lite: '#86b47a' }) + [380, 1540].map((x) => `${groundShadow(x, 862, 14, 300, 0.22)}<rect x="${x - 6}" y="560" width="12" height="302" fill="${cel('fence')}"/><rect x="${x - 30}" y="552" width="60" height="16" rx="6" fill="${M.trim.base}"/>${contactShadow(x, 864, 40)}`).join('');
  let g = `<defs><linearGradient id="hfl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9b2a8"/><stop offset="1" stop-color="#958d84"/></linearGradient></defs><rect x="-1500" y="860" width="5200" height="1200" fill="url(#hfl)"/>`;
  g += `<rect x="-1500" y="860" width="5200" height="40" fill="#3a2418" opacity=".18"/>` + Array.from({ length: 30 }, (_, i) => `<line x1="${-1400 + i * 180}" y1="900" x2="${-1400 + i * 180 + (i * 180 - 960) * 1.4}" y2="1800" ${envLine('#7a726a', 0.4)}/>`).join('') + [960, 1060, 1200, 1400].map((y) => `<line x1="-1500" y1="${y}" x2="3700" y2="${y}" ${envLine('#7a726a', 0.35)}/>`).join('');
  g += texture(-1500, 860, 5200, 1200, 0.09);
  S.floor = g;
  S.fg = () => `<g filter="url(#fgblur)"><path d="M -120 1180 C -100 1000 40 940 160 980 C 260 940 340 1000 360 1180 Z" fill="${vary(M.leafDark.base, -0.1)}"/><path d="M 1720 1180 C 1740 1010 1860 960 1960 1000 C 2050 980 2120 1040 2140 1180 Z" fill="${vary(M.leafDark.base, -0.12)}"/></g>`;
  return S;
}

// ---------- ward corridor with the nursery doors ----------
export function ward(tex, t, close = 1, hit = -1) {
  const S = {};
  S.sky = `<rect x="-800" y="-600" width="3600" height="2400" fill="${M.wardWall.shadow}"/>`;
  let m = `<rect x="-600" y="40" width="3200" height="880" fill="${M.wardWall.base}"/><rect x="-600" y="600" width="3200" height="320" fill="${vary(M.wardWall.base, -0.06)}"/><rect x="-600" y="590" width="3200" height="14" fill="${M.trim.base}"/>`;
  m += [0, 1, 2].map((i) => `<rect x="${-300 + i * 1100}" y="40" width="240" height="18" rx="9" fill="#fff6dc"/><ellipse cx="${-180 + i * 1100}" cy="60" rx="300" ry="90" fill="#fff4d8" opacity=".25"/>`).join('');
  // doorframe + the two leaves (close: 0 open .. 1 shut, with spring overshoot handled by the scene)
  m += `<rect x="-600" y="640" width="3200" height="16" rx="8" fill="${M.fence.base}"/>` + [-300, 1700, 2300].map((x) => `<rect x="${x}" y="630" width="10" height="40" fill="${M.fence.shadow}"/>`).join('');
  m += `<circle cx="1660" cy="300" r="46" fill="#f6f2ea" ${envLine(M.door.line, 0.8)}/><line x1="1660" y1="300" x2="1660" y2="268" stroke="#3a3a40" stroke-width="5"/><line x1="1660" y1="300" x2="${f(1660 + 24 * Math.cos(t * 0.5))}" y2="${f(300 + 24 * Math.sin(t * 0.5))}" stroke="#3a3a40" stroke-width="4"/>`;
  m += `<rect x="100" y="240" width="200" height="260" fill="#f2e8d6" ${envLine(M.door.line, 0.6)}/><rect x="122" y="262" width="156" height="110" fill="#a8c4d8"/><rect x="122" y="390" width="156" height="12" fill="#c9b8a8"/><rect x="122" y="412" width="110" height="10" fill="#c9b8a8"/>`;
  m += `<rect x="1580" y="470" width="44" height="110" rx="14" fill="${M.sign.base}" ${envLine(M.sign.line, 0.7)}/><rect x="1586" y="452" width="30" height="22" fill="#3a3a40"/>`;
  m += `<rect x="500" y="150" width="920" height="780" fill="#2a2420"/><rect x="560" y="190" width="800" height="740" fill="#f0d8a4" opacity="${f(0.6 * (1 - clamp(close)))}"/><path d="M 900 700 L 1020 700 L 1040 930 L 880 930 Z" fill="#8a6a4a" opacity="${f(0.7 * (1 - clamp(close)))}"/>`;
  const Lx = 560 - (1 - close) * 380, Rx = 960 + (1 - close) * 380;
  for (const xx of [Lx, Rx]) m += `<rect x="${f(xx)}" y="190" width="400" height="740" fill="${M.door.base}" ${envLine(M.door.line, 0.7)}/><rect x="${f(xx + 80)}" y="270" width="240" height="200" rx="6" fill="${M.doorGlass.base}"/><path d="M ${f(xx + 80)} 270 L ${f(xx + 320)} 270 L ${f(xx + 320)} 300 L ${f(xx + 80)} 400 Z" fill="${M.doorGlass.highlight}" opacity=".5"/><rect x="${f(xx + 150)}" y="560" width="100" height="16" rx="8" fill="#9aa2a8"/><rect x="${f(xx)}" y="860" width="400" height="70" fill="${M.door.shadow}"/>`;
  m += `<rect x="730" y="118" width="460" height="44" rx="6" fill="#f4f0e6" ${envLine(M.door.line)}/><text x="960" y="150" text-anchor="middle" font-family="Liberation Mono" font-weight="bold" font-size="26" fill="#2e3c5c">NURSERY · STAFF ONLY</text>`;
  S.mid = m + texture(-600, 40, 3200, 880, 0.07) + `<rect x="-600" y="40" width="3200" height="880" fill="#fff6e0" opacity="${f(0.03 + 0.02 * Math.sin(t * 23) * Math.sin(t * 7))}"/>`;
  S.back = '';
  let g = `<rect x="-800" y="920" width="3600" height="900" fill="${M.wardFloor.base}"/><rect x="-800" y="920" width="3600" height="50" fill="#3a2418" opacity=".2"/>` + Array.from({ length: 14 }, (_, i) => `<line x1="${-700 + i * 260}" y1="920" x2="${-700 + i * 260 + (i * 260 - 1660) * 0.9}" y2="1800" ${envLine(M.wardFloor.shadow, 0.6)}/>`).join('');
  g += `<rect x="560" y="930" width="800" height="200" fill="#fff4d8" opacity=".12"/>` + [560 - (1 - close) * 380, 960 + (1 - close) * 380].map((xx) => `<rect x="${f(xx)}" y="932" width="400" height="120" fill="${M.door.base}" opacity=".16"/>`).join('') + texture(-800, 920, 3600, 900, 0.09);
  S.floor = g;
  S.fg = () => `<g filter="url(#fgblur)"><rect x="-140" y="700" width="380" height="520" rx="20" fill="${vary(M.wardWall.shadow, -0.2)}"/><rect x="-100" y="640" width="320" height="80" rx="16" fill="${vary(M.coat.shadow, -0.2)}"/></g>`;
  return S;
}

// ---------- nursery room ----------
export function nurseryRoom(tex, t) {
  const S = {};
  S.sky = `<rect x="-900" y="-600" width="3800" height="2400" fill="${M.nurseryWall.shadow}"/>`;
  let m = `<rect x="-700" y="-200" width="3400" height="900" fill="${M.nurseryWall.base}"/>` + Array.from({ length: 60 }, (_, i) => `<path d="M ${-600 + (i % 12) * 280 + (Math.floor(i / 12) % 2) * 140} ${-120 + Math.floor(i / 12) * 150} l 8 18 l 18 3 l -13 13 l 3 18 l -16 -9 l -16 9 l 3 -18 l -13 -13 l 18 -3 Z" fill="${M.nurseryWall.highlight}" opacity=".45"/>`).join('');
  m += `<rect x="1320" y="60" width="460" height="380" fill="#dbeaf2"/><rect x="1320" y="60" width="460" height="380" fill="none" stroke="${M.trim.base}" stroke-width="18"/><line x1="1550" y1="60" x2="1550" y2="440" stroke="${M.trim.base}" stroke-width="12"/><path d="M 1290 40 Q 1330 250 1290 480 L 1250 480 L 1250 40 Z" fill="${cel('shirtRed')}" opacity=".55"/><path d="M 1810 40 Q 1770 250 1810 480 L 1850 480 L 1850 40 Z" fill="${cel('shirtRed')}" opacity=".55"/>`;
  m += `<path d="M 1340 80 L 1700 80 L 1100 1100 L 700 1100 Z" fill="#fff8e4" opacity=".12"/>`;
  S.mid = m + texture(-700, -200, 3400, 900, 0.08) + `<rect x="-700" y="690" width="3400" height="16" fill="${M.trim.base}"/>`;
  S.back = '';
  // cot (behind the baby) + floor
  let g = `<rect x="-900" y="700" width="3800" height="1100" fill="${M.nurseryFloor.base}"/>` + Array.from({ length: 12 }, (_, i) => `<line x1="-900" y1="${720 + i * 60}" x2="2900" y2="${712 + i * 62}" ${envLine(M.nurseryFloor.shadow, 0.5)}/>`).join('') + texture(-900, 700, 3800, 1100, 0.09);
  g += `${contactShadow(960, 990, 900)}<rect x="500" y="560" width="920" height="420" rx="16" fill="${M.cotWood.shadow}" opacity=".5"/><rect x="540" y="800" width="840" height="120" rx="20" fill="${M.blanket.base}"/>`;
  S.floor = g;
  // the front rail and bars (foreground plane in the close-ups)
  S.cotFront = `${Array.from({ length: 13 }, (_, i) => `<rect x="${528 + i * 70}" y="620" width="18" height="360" rx="9" fill="${cel('cotWood')}" stroke="${OUT}" stroke-width="3" paint-order="stroke" vector-effect="non-scaling-stroke"/>`).join('')}<rect x="490" y="600" width="940" height="34" rx="16" fill="${cel('cotWood')}" stroke="${OUT}" stroke-width="5" paint-order="stroke" vector-effect="non-scaling-stroke"/><rect x="490" y="960" width="940" height="34" rx="14" fill="${cel('cotWood')}" stroke="${OUT}" stroke-width="5" paint-order="stroke" vector-effect="non-scaling-stroke"/>`;
  S.fg = () => '';
  return S;
}

// ---------- dusk window behind the doctor (portrait) ----------
export function duskOffice(tex, t) {
  const S = {};
  S.sky = sky(-800, -500, 3600, 1500, M.duskTop, M.duskMid, M.duskLow, 'dsk') + clouds(tex, t, [[-300, 80, 900, 0], [900, 20, 800, 1]], 0.55);
  S.mid = `<g>${Array.from({ length: 20 }, (_, i) => { const x = -600 + i * 170, h = 260 + rand(31, i) * 300; return `<rect x="${x}" y="${900 - h}" width="${130 + rand(31, i + 3) * 30}" height="${h + 200}" fill="${vary(M.city.base, (rand(31, i + 7) - 0.5) * 0.06)}"/>` + Array.from({ length: 6 }, (_, j) => rand(32, i * 7 + j) > 0.5 ? `<rect x="${x + 18 + (j % 2) * 50}" y="${930 - h + 30 + Math.floor(j / 2) * 60}" width="22" height="26" fill="#f2c27a" opacity=".85"/>` : '').join(''); }).join('')}</g>` + haze(-800, 380, 3600, 700, '#e8a888', 0.22);
  S.back = `<rect x="-800" y="-500" width="420" height="2000" fill="#3a2e3a"/><rect x="2300" y="-500" width="420" height="2000" fill="#3a2e3a"/><rect x="-800" y="-500" width="3600" height="200" fill="#3a2e3a"/><rect x="-380" y="-300" width="18" height="1600" fill="#4a3c46"/>`;
  S.floor = '';
  S.fg = () => `<g filter="url(#fgblur)"><path d="M 1700 1200 C 1720 900 1800 760 1900 700 C 1860 820 1850 960 1880 1200 Z" fill="#2e3a2a"/><path d="M 1860 1200 C 1900 950 2000 820 2100 780 C 2040 900 2010 1040 2020 1200 Z" fill="#26321f"/></g>`;
  return S;
}
