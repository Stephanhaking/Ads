// Word-synced visual cues: the moment the narrator says a concrete thing, it appears on screen (a focused object,
// a calendar that circles the day, a building, a document whose signature writes itself, a stack of signed pages…).
// cueLayer(g, cues): cues = [{ t, d, kind, side: 'left'|'right'|'center', ...args }] in film time (seconds).
// Each card springs in (0.35 s), holds with a slow float, and eases out (0.3 s); a 'center' card also dims the scene.
import { f, clamp, lerp, spring, easeInOut } from './lib/util.mjs';
import { M } from './style/palette.mjs';
import { OUT } from './style/lines.mjs';
const sm = (x) => easeInOut(clamp(x));
const ink = '#2e221c', paper = '#f7f0de', red = '#d8443a', blue = '#1e3a8a';
const font = (s, w = 'bold', fam = 'Liberation Sans') => `font-family="${fam}" font-weight="${w}" font-size="${s}"`;
// a stroke that draws itself: k in 0..1
const draw = (d, k, col = red, w = 7, extra = '') => k <= 0 ? '' : `<path d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${f(1 - clamp(k))}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const shadow = (w, h, r = 24) => `<rect x="${f(-w / 2 + 10)}" y="${f(-h / 2 + 16)}" width="${w}" height="${h}" rx="${r}" fill="#000" opacity=".25"/>`;
const sigPath = 'M 0 30 C 20 -20 40 -10 30 30 C 25 50 50 10 70 0 C 80 -6 76 26 90 20 C 104 14 108 0 120 6 C 132 12 126 28 140 24 L 200 10';

// ---------- widgets (drawn around 0,0; u = seconds since the card appeared) ----------
export const W = {
  // calendar: one week, the day circles itself; strike: number of weeks crossed off one after another (rows)
  calendar({ title = 'THIS WEEK', mark = 'FRI', note = '', rows = 1, strike = 0 }, u) {
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'], cw = 74, w = cw * 7 + 40, h = 150 + rows * 70;
    let v = shadow(w, h) + `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="22" fill="${paper}" stroke="${OUT}" stroke-width="5"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="70" rx="22" fill="${red}"/><rect x="${-w / 2}" y="${-h / 2 + 46}" width="${w}" height="24" fill="${red}"/>`;
    v += `<text x="0" y="${-h / 2 + 48}" text-anchor="middle" ${font(34)} fill="#fff">${title}</text>`;
    days.forEach((d, i) => { const x = -w / 2 + 20 + cw * i + cw / 2; v += `<text x="${x}" y="${-h / 2 + 106}" text-anchor="middle" ${font(22)} fill="${d === mark ? red : '#6a5a4a'}">${d}</text>`;
      for (let r = 0; r < rows; r++) v += `<text x="${x}" y="${-h / 2 + 160 + r * 70}" text-anchor="middle" ${font(30, 'normal')} fill="${ink}">${(r * 7 + i + 2) % 31 + 1}</text>`; });
    const mi = days.indexOf(mark); if (mi >= 0) { const x = -w / 2 + 20 + cw * mi + cw / 2, y = -h / 2 + 150;
      v += draw(`M ${x + 30} ${y - 26} C ${x + 44} ${y + 10} ${x + 10} ${y + 34} ${x - 22} ${y + 24} C ${x - 46} ${y + 12} ${x - 40} ${y - 30} ${x - 8} ${y - 38} C ${x + 14} ${y - 42} ${x + 34} ${y - 32} ${x + 38} ${y - 18}`, sm((u - 0.3) / 0.45)); }
    for (let r = 0; r < strike; r++) { const y = -h / 2 + 150 + r * 70; v += draw(`M ${-w / 2 + 30} ${y} L ${w / 2 - 30} ${y - 6}`, sm((u - 0.3 - r * 0.35) / 0.3), red, 6); }
    if (note) v += `<g transform="translate(${f(w / 2 - 70)} ${f(-h / 2 - 10)}) rotate(8) scale(${f(sm((u - 0.7) / 0.3))})"><rect x="-80" y="-26" width="160" height="52" rx="8" fill="#f4d060" stroke="${OUT}" stroke-width="4"/><text x="0" y="10" text-anchor="middle" ${font(28)} fill="${ink}">${note}</text></g>`;
    return v; },
  // a building card: the place named (clinic, bank, station…)
  building({ label = 'CLINIC', cross = true }, u) {
    let v = shadow(420, 340) + `<rect x="-210" y="-170" width="420" height="340" rx="22" fill="#cfe4f0" stroke="${OUT}" stroke-width="5"/><rect x="-210" y="90" width="420" height="80" rx="0" fill="#8ab878"/>`;
    v += `<rect x="-130" y="-90" width="260" height="190" fill="#f4f6f8" stroke="${OUT}" stroke-width="4"/><path d="M -150 -90 L 0 -150 L 150 -90 Z" fill="#9aa8b8" stroke="${OUT}" stroke-width="4"/>`;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) v += `<rect x="${-105 + i * 80}" y="${-60 + j * 60}" width="50" height="38" fill="#a8d0e8" stroke="${OUT}" stroke-width="2"/>`;
    v += `<rect x="-24" y="40" width="48" height="60" fill="#6a8aa8" stroke="${OUT}" stroke-width="3"/>`;
    if (cross) v += `<g transform="translate(0 -118) scale(${f(sm((u - 0.25) / 0.3))})"><rect x="-8" y="-22" width="16" height="44" fill="${red}"/><rect x="-22" y="-8" width="44" height="16" fill="${red}"/></g>`;
    v += `<g transform="translate(0 ${f(140)})"><rect x="-150" y="-26" width="300" height="52" rx="10" fill="${paper}" stroke="${OUT}" stroke-width="4"/><text x="0" y="10" text-anchor="middle" ${font(28)} fill="${ink}">${label}</text></g>`;
    return v; },
  // a document; the signature writes itself; refuse=true draws a big red X over it
  doc({ title = 'TRANSFER', sig = true, refuse = false, rot = 0 }, u) {
    let v = `<g transform="rotate(${rot})">` + shadow(320, 420, 8) + `<rect x="-160" y="-210" width="320" height="420" rx="8" fill="${paper}" stroke="${OUT}" stroke-width="4"/><text x="-130" y="-160" ${font(24)} fill="${ink}">${title}</text>`;
    for (let i = 0; i < 7; i++) v += `<rect x="-130" y="${-125 + i * 30}" width="${200 + ((i * 37) % 60)}" height="9" rx="4" fill="#3a2a1a" opacity=".3"/>`;
    v += `<line x1="-130" y1="150" x2="60" y2="150" stroke="#3a2a1a" stroke-width="2" opacity=".5"/>`;
    if (sig) v += `<g transform="translate(-120 110) scale(0.9)">${draw(sigPath, sm((u - 0.2) / 0.6), blue, 5)}</g>`;
    if (refuse) v += draw('M -120 -170 L 120 170', sm((u - 0.5) / 0.25), red, 14) + draw('M 120 -170 L -120 170', sm((u - 0.75) / 0.25), red, 14);
    return v + '</g>'; },
  // pages fanning in one by one, each signed with the same name
  docStack({ n = 5, name = 'V. Reed' }, u) { let v = '';
    for (let i = 0; i < n; i++) { const k = spring(clamp((u - i * 0.28) * 2.5)); if (k <= 0.01) continue;
      v += `<g transform="translate(${f(-200 + i * 100)} ${f(20 - i * 8)}) rotate(${f(-12 + i * 6)}) scale(${f(0.55 * k)})">${W.doc({ title: 'PAGE ' + (i + 1), sig: true }, u - i * 0.28)}<text x="-110" y="190" ${font(26, 'bold', 'DejaVu Sans')} font-style="oblique" fill="${blue}" opacity="${f(sm((u - i * 0.28 - 0.5) / 0.3))}">${name}</text></g>`; }
    return v; },
  // any object in focus (svg drawn around 0,0) on a soft spotlight
  object({ svg = '', label = '' }, u) { return `<circle cx="0" cy="0" r="230" fill="#fff8e0" opacity=".25"/>` + svg + (label ? `<text x="0" y="230" text-anchor="middle" ${font(40)} fill="#fff" stroke="${OUT}" stroke-width="5" paint-order="stroke">${label}</text>` : ''); },
  // a clock face whose hands sweep to the time
  clock({ h = 9, m = 0, label = '' }, u) { const k = sm((u - 0.1) / 0.6), ha = (h % 12 + m / 60) * 30 * k, ma = m * 6 * k + 360 * (1 - k);
    return shadow(300, 300, 150) + `<circle cx="0" cy="0" r="150" fill="${paper}" stroke="${OUT}" stroke-width="6"/>` + Array.from({ length: 12 }, (_, i) => `<line x1="0" y1="-128" x2="0" y2="-112" stroke="${ink}" stroke-width="5" transform="rotate(${i * 30})"/>`).join('') + `<line x1="0" y1="0" x2="0" y2="-70" stroke="${ink}" stroke-width="10" stroke-linecap="round" transform="rotate(${f(ha)})"/><line x1="0" y1="0" x2="0" y2="-110" stroke="${red}" stroke-width="6" stroke-linecap="round" transform="rotate(${f(ma)})"/><circle r="10" fill="${ink}"/>` + (label ? `<text x="0" y="200" text-anchor="middle" ${font(36)} fill="#fff" stroke="${OUT}" stroke-width="5" paint-order="stroke">${label}</text>` : ''); },
};
// ---------- the layer ----------
const POS = { left: [430, 470], right: [1490, 470], center: [960, 520], topRight: [1500, 330], topLeft: [420, 330] };
export function cueLayer(g, cues) { let v = '', dim = 0;
  for (const c of cues) { const u = g - c.t, d = c.d || 2.2; if (u < 0 || u > d + 0.35) continue;
    const kin = spring(clamp(u / 0.35) * 1.1, 170, 13), kout = 1 - sm((u - d) / 0.3), s = (c.scale || 1) * (0.55 + 0.45 * kin), [x, y] = POS[c.side || 'right'];
    const fl = Math.sin(u * 1.6) * 4;
    if ((c.side || 'right') === 'center') dim = Math.max(dim, 0.28 * kout * clamp(u / 0.25));
    v += `<g opacity="${f(clamp(kin * 1.4) * kout)}" transform="translate(${f(x)} ${f(y + fl)}) scale(${f(s)}) rotate(${f((c.rot || 0) + (1 - kin) * -6)})">${W[c.kind](c, u)}</g>`; }
  return (dim > 0 ? `<rect width="1920" height="1080" fill="#0a0c14" opacity="${f(dim)}"/>` : '') + v; }
