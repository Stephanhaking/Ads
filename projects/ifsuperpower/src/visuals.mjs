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

// ---------- more widgets (reference: one visual per phrase, goal HUD, proof cards) ----------
Object.assign(W, {
  // a proof / fact card: big icon area + a caption strip ("THE PROOF · ONE SNEAKER")
  card({ svg = '', title = '', sub = '', col = red }, u) { return shadow(460, 380) + `<rect x="-230" y="-190" width="460" height="380" rx="26" fill="${paper}" stroke="${OUT}" stroke-width="5"/>` + `<g transform="translate(0 -30)">${svg}</g>` + `<rect x="-230" y="110" width="460" height="80" fill="${col}"/><rect x="-230" y="110" width="460" height="80" rx="26" fill="none"/><text x="0" y="150" text-anchor="middle" ${font(30)} fill="#fff">${title}</text>` + (sub ? `<text x="0" y="180" text-anchor="middle" ${font(20)} fill="#fff" opacity=".9">${sub}</text>` : ''); },
  // a counter that counts up to n (e.g. SUITS: 40)
  counter({ label = '', n = 0, col = ink }, u) { const k = Math.round(n * sm(u / 0.8)), w = Math.max(360, (label.length + String(n).length) * 33 + 60); return shadow(w, 110, 20) + `<rect x="${-w / 2}" y="-55" width="${w}" height="110" rx="20" fill="${paper}" stroke="${OUT}" stroke-width="5"/><text x="0" y="18" text-anchor="middle" ${font(54)} fill="${col}">${label}${k}</text>`; },
  // a framed photo with an optional stamp across it (e.g. "20 YEARS", "NORA · 26")
  photo({ svg = '', stamp = '', caption = '', tint = 0 }, u) { let v = shadow(380, 300, 10) + `<g transform="rotate(-3)"><rect x="-190" y="-150" width="380" height="300" fill="#e8dcc0" stroke="#7a5a3a" stroke-width="14"/><rect x="-168" y="-128" width="336" height="256" fill="#cfd8dc"/><g>${svg}</g>${tint ? `<rect x="-168" y="-128" width="336" height="256" fill="#d8b88a" opacity="${tint}" style="mix-blend-mode:multiply"/>` : ''}`;
    if (caption) v += `<text x="0" y="128" text-anchor="middle" ${font(22, 'normal', 'DejaVu Serif')} fill="#5a4a3a" dy="40">${caption}</text>`;
    v += '</g>';
    if (stamp) { const k = spring(clamp((u - 0.45) * 2.4)); const sw = stamp.length * 26 + 40; v += `<g transform="translate(60 80) rotate(-10) scale(${f(1.6 - 0.6 * k)})" opacity="${f(clamp(k * 1.5))}"><rect x="${f(-sw / 2)}" y="-40" width="${f(sw)}" height="80" rx="10" fill="#fff" fill-opacity=".35" stroke="${red}" stroke-width="7"/><text x="0" y="16" text-anchor="middle" ${font(44)} fill="${red}">${stamp}</text></g>`; }
    return v; },
  // a phone with a message or a call screen
  phone({ title = '', lines = [], call = false }, u) { let v = shadow(300, 520, 40) + `<rect x="-150" y="-260" width="300" height="520" rx="40" fill="#22242c" stroke="${OUT}" stroke-width="5"/><rect x="-128" y="-230" width="256" height="460" rx="12" fill="${call ? '#1e3a2a' : '#dfeef8'}"/>`;
    if (call) v += `<circle cx="0" cy="-80" r="60" fill="#3a6a4a"/><text x="0" y="-60" text-anchor="middle" ${font(56)} fill="#fff">${(title[0] || '?')}</text><text x="0" y="30" text-anchor="middle" ${font(28)} fill="#fff">${title}</text><text x="0" y="70" text-anchor="middle" ${font(20, 'normal')} fill="#bfe6cf">calling…</text><circle cx="${f(-60)}" cy="160" r="30" fill="${red}"/><circle cx="60" cy="160" r="${f(30 + 4 * Math.sin(u * 10))}" fill="#3ab05a"/>`;
    else { v += `<text x="0" y="-190" text-anchor="middle" ${font(24)} fill="${ink}">${title}</text>`; lines.forEach((l, i) => { const k = sm((u - 0.2 - i * 0.25) / 0.2); v += `<g opacity="${f(k)}"><rect x="-110" y="${-160 + i * 80}" width="220" height="62" rx="14" fill="#fff" stroke="#c8d0d8" stroke-width="2"/><text x="-96" y="${-122 + i * 80}" ${font(20, 'normal')} fill="${ink}">${l}</text></g>`; }); }
    return v; },
  // a till receipt with a handwritten phone number
  receipt({ head = 'VANCE BAKERY #7', number = '555-0142', note = '' }, u) { let v = shadow(260, 420, 4) + `<path d="M -130 -210 L 130 -210 L 130 190 L 110 210 L 90 190 L 70 210 L 50 190 L 30 210 L 10 190 L -10 210 L -30 190 L -50 210 L -70 190 L -90 210 L -110 190 L -130 210 Z" fill="#fbf8f0" stroke="${OUT}" stroke-width="4"/><text x="0" y="-170" text-anchor="middle" ${font(20, 'bold', 'Liberation Mono')} fill="${ink}">${head}</text>`;
    for (let i = 0; i < 5; i++) v += `<text x="-110" y="${-120 + i * 30}" ${font(18, 'normal', 'Liberation Mono')} fill="#5a4a3a">${['ROLLS x6', 'RYE LOAF', 'COFFEE', 'CROISSANT', 'TOTAL'][i]}</text><text x="110" y="${-120 + i * 30}" text-anchor="end" ${font(18, 'normal', 'Liberation Mono')} fill="#5a4a3a">${['4.20', '3.80', '1.90', '2.40', '12.30'][i]}</text>`;
    v += `<text x="0" y="100" text-anchor="middle" ${font(44, 'bold', 'DejaVu Sans')} font-style="oblique" fill="${blue}" opacity="${f(sm((u - 0.3) / 0.5))}">${number}</text>` + (note ? `<text x="0" y="150" text-anchor="middle" ${font(22, 'normal', 'DejaVu Sans')} font-style="oblique" fill="${blue}" opacity="${f(sm((u - 0.6) / 0.4))}">${note}</text>` : '');
    return v; },
  // an email on a screen, the sender highlighted
  email({ from = 'S. Crane', subject = '', body = [] }, u) { let v = shadow(560, 360, 14) + `<rect x="-280" y="-180" width="560" height="360" rx="14" fill="#f4f6f8" stroke="${OUT}" stroke-width="5"/><rect x="-280" y="-180" width="560" height="50" rx="14" fill="#3a4a6a"/><text x="-250" y="-146" ${font(22)} fill="#fff">✉  Inbox</text>`;
    v += `<text x="-250" y="-90" ${font(24)} fill="${ink}">From: </text><text x="-170" y="-90" ${font(24)} fill="${red}">${from}</text>` + draw(`M -175 -82 L ${f(-175 + from.length * 14)} -82`, sm((u - 0.4) / 0.3), red, 4);
    v += `<text x="-250" y="-55" ${font(22, 'normal')} fill="#4a4a4a">Subject: ${subject}</text>`; body.forEach((l, i) => { v += `<text x="-250" y="${-5 + i * 34}" ${font(22, 'normal')} fill="${ink}">${l}</text>`; });
    return v; },
  // a manila folder that opens to photos
  folder({ label = 'PHOTOS · EMAILS · DATES' }, u) { const k = sm((u - 0.2) / 0.4); let v = shadow(460, 320, 10) + `<rect x="-230" y="-150" width="460" height="300" rx="10" fill="#d8b878" stroke="${OUT}" stroke-width="5"/><path d="M -230 -150 L -230 -180 L -60 -180 L -40 -150 Z" fill="#c8a868" stroke="${OUT}" stroke-width="5"/>`;
    for (let i = 0; i < 3; i++) v += `<g transform="translate(${f(-120 + i * 120)} ${f(-20 - 120 * k)}) rotate(${-8 + i * 8})"><rect x="-60" y="-75" width="120" height="150" fill="#fff" stroke="${OUT}" stroke-width="3"/><rect x="-50" y="-65" width="100" height="100" fill="#8a9aa8"/></g>`;
    return v + `<text x="0" y="120" text-anchor="middle" ${font(26)} fill="${ink}">${label}</text>`; },
  // a fountain pen (rolls when roll>0)
  pen({ roll = 0 }, u) { return `<g transform="rotate(${f(-20 + roll * u * 360)})"><rect x="-150" y="-16" width="250" height="32" rx="16" fill="#1a1a22" stroke="${OUT}" stroke-width="4"/><rect x="40" y="-18" width="24" height="36" fill="#d4b070"/><path d="M 100 -14 L 160 0 L 100 14 Z" fill="#c8c8c8" stroke="${OUT}" stroke-width="3"/><rect x="-120" y="-24" width="70" height="10" rx="4" fill="#d4b070"/></g>`; },
  // the whistle: two notes (low, high) and the third (high, short) in another colour
  whistle({ notes = 2 }, u) { let v = ''; const ys = [40, -40, -90], xs = [-150, 0, 150];
    for (let i = 0; i < notes; i++) { const k = spring(clamp((u - i * 0.45) * 2.6)); if (k <= 0.01) continue; const c = i === 2 ? '#f4d060' : '#fff';
      v += `<g transform="translate(${xs[i]} ${ys[i]}) scale(${f(k)})"><ellipse cx="0" cy="40" rx="34" ry="26" fill="${c}" stroke="${OUT}" stroke-width="6" transform="rotate(-20 0 40)"/><rect x="26" y="-80" width="10" height="120" fill="${c}" stroke="${OUT}" stroke-width="4"/><path d="M 36 -80 Q 80 -60 70 -20" stroke="${c}" stroke-width="12" fill="none"/></g>`; }
    return v; },
  // a radial burst backdrop (screen-space, behind characters is not possible -> used as a full card)
  burst({ col = '#8a2a3a', svg = '' }, u) { let v = `<rect x="-1000" y="-600" width="2000" height="1200" fill="${col}"/>`; for (let i = 0; i < 24; i++) v += `<path d="M 0 0 L ${f(1400 * Math.cos((i * 15 + u * 6) * Math.PI / 180))} ${f(1400 * Math.sin((i * 15 + u * 6) * Math.PI / 180))} L ${f(1400 * Math.cos((i * 15 + 7 + u * 6) * Math.PI / 180))} ${f(1400 * Math.sin((i * 15 + 7 + u * 6) * Math.PI / 180))} Z" fill="#fff" opacity=".07"/>`; return v + svg; },
});
// goal HUD: day + countdown + "SECRET KNOWN BY n ● ● ○ ○" (+ an optional goal line); pulses when a value changes
export function goalHUD({ day = '', left = '', known = 0, of = 4, goal = '', pulse = 0, label = 'SECRET KNOWN BY', showZero = false }) {
  const t1 = `${day}${left ? ' · ' + left : ''}`, w1 = t1.length * 20 + 70, dots = Array.from({ length: of }, (_, i) => `<circle cx="${f(i * 30)}" cy="0" r="10" fill="${i < known ? red : 'none'}" stroke="${i < known ? red : '#fff'}" stroke-width="3"/>`).join('');
  const sc = 1 + 0.12 * pulse;
  let v = `<g transform="translate(40 34) scale(${f(sc)})"><rect width="${w1}" height="58" rx="29" fill="#1a1416" opacity=".85"/><rect x="14" y="15" width="28" height="28" rx="5" fill="${red}"/><rect x="14" y="15" width="28" height="9" fill="#fff" opacity=".8"/><text x="54" y="39" ${font(26)} fill="#fff">${t1}</text></g>`;
  if (known || showZero) v += `<g transform="translate(${f(1880 - 400)} 34)"><rect width="400" height="58" rx="29" fill="#1a1416" opacity=".85"/><text x="22" y="38" ${font(20)} fill="#fff">${label} ${known}</text><g transform="translate(${f(400 - 26 - (of - 1) * 30)} 29)">${dots}</g></g>`;
  if (goal) v += `<g transform="translate(40 102)"><rect width="${goal.length * 15 + 60}" height="40" rx="20" fill="#f4d060"/><text x="20" y="27" ${font(19)} fill="${ink}">GOAL: ${goal}</text></g>`;
  return v; }
// name tag next to a character (screen space): "CRANE · THE PARTNER"
export const nameTag = (txt, sub, x, y, k) => k <= 0 ? '' : `<g opacity="${f(clamp(k * 1.5))}" transform="translate(${f(x)} ${f(y)}) scale(${f(0.7 + 0.3 * spring(k * 1.2))})"><rect x="0" y="-30" width="${Math.max(txt.length, (sub || '').length * 0.7) * 22 + 50}" height="${sub ? 86 : 60}" rx="14" fill="${paper}" stroke="${OUT}" stroke-width="4"/><text x="22" y="12" ${font(32)} fill="${ink}">${txt}</text>${sub ? `<text x="22" y="44" ${font(20, 'normal')} fill="#6a5a4a">${sub}</text>` : ''}</g>`;
// lower-third caption of a quoted line
export const quoteCap = (txt, k) => k <= 0 ? '' : `<g opacity="${f(clamp(k))}"><rect x="${f(960 - Math.min(1600, txt.length * 19 + 80) / 2)}" y="880" width="${Math.min(1600, txt.length * 19 + 80)}" height="64" rx="12" fill="#1a1416" opacity=".72"/><text x="960" y="922" text-anchor="middle" ${font(32, 'bold')} fill="#fff">“${txt}”</text></g>`;
// the title card at the end of the hook
export const titleCard = (lines, u) => { let v = `<rect width="1920" height="1080" fill="#5a1e2a" opacity="${f(0.82 * clamp(u / 0.4))}"/>`; lines.forEach((l, i) => { const k = spring(clamp((u - 0.2 - i * 0.35) * 2.2)); const big = i === lines.length - 1;
  v += `<g transform="translate(960 ${380 + i * 120}) scale(${f(k)})"><text text-anchor="middle" ${font(big ? 120 : 70)} fill="${big ? '#f4d060' : '#fff'}" stroke="${OUT}" stroke-width="${big ? 12 : 8}" paint-order="stroke">${l}</text></g>`; }); return v; };

// ---------- the layer ----------
const POS = { left: [430, 470], right: [1490, 470], center: [960, 520], topRight: [1500, 330], topLeft: [420, 330] };
export function cueLayer(g, cues) { let v = '', dim = 0;
  for (const c of cues) { const u = g - c.t, d = c.d || 2.2; if (u < 0 || u > d + 0.35) continue;
    const kin = spring(clamp(u / 0.35) * 1.1, 170, 13), kout = 1 - sm((u - d) / 0.3), s = (c.scale || 1) * (0.55 + 0.45 * kin), [x, y] = POS[c.side || 'right'];
    const fl = Math.sin(u * 1.6) * 4;
    if ((c.side || 'right') === 'center') dim = Math.max(dim, 0.28 * kout * clamp(u / 0.25));
    v += `<g opacity="${f(clamp(kin * 1.4) * kout)}" transform="translate(${f(x)} ${f(y + fl)}) scale(${f(s)}) rotate(${f((c.rot || 0) + (1 - kin) * -6)})">${W[c.kind](c, u)}</g>`; }
  return (dim > 0 ? `<rect width="1920" height="1080" fill="#0a0c14" opacity="${f(dim)}"/>` : '') + v; }
