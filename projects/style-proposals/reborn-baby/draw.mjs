// Style proposal samples for the "Reborn as your [person]'s baby" niche: warm, polished 2D vector, round black heads.
// Pure SVG (the same tech the studio engine renders), screenshotted with Playwright at 1920x1080.
import { chromium } from 'playwright';
import fs from 'fs';
const OUT = '/tmp/claude-0/-home-user-Ads/39da0d2d-0a28-5f4d-8f2b-387f68a03331/scratchpad/babystyle/';
const f = (n) => (+n).toFixed(1);
let UID = 0; const uid = (p) => `${p}${++UID}`;
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)))); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); };
const RIM = '#fff7ea';
// ---------- face on a round black head ----------
function face(cx, cy, r, ex, o = {}) {
  const ew = r * 0.24, eh = r * (ex === 'angry' ? 0.2 : ex === 'shock' ? 0.34 : 0.28), dx = r * 0.36, ey = cy - r * 0.05, lk = (o.look || 0) * r * 0.06;
  let s = '';
  for (const side of [-1, 1]) { const x = cx + side * dx;
    if (ex === 'happy') { s += `<path d="M ${f(x - ew)} ${f(ey + 4)} Q ${f(x)} ${f(ey - eh * 1.3)} ${f(x + ew)} ${f(ey + 4)}" stroke="#fff" stroke-width="${f(r * 0.09)}" fill="none" stroke-linecap="round"/>`; continue; }
    s += `<ellipse cx="${f(x)}" cy="${f(ey)}" rx="${f(ew)}" ry="${f(eh)}" fill="#fff"/>`;
    const pr = ex === 'shock' ? ew * 0.42 : ew * 0.62;
    s += `<circle cx="${f(x + lk)}" cy="${f(ey + (ex === 'angry' ? eh * 0.2 : 0))}" r="${f(pr)}" fill="#1b1430"/><circle cx="${f(x + lk + pr * 0.35)}" cy="${f(ey - pr * 0.35)}" r="${f(pr * 0.32)}" fill="#fff"/>`;
    if (ex === 'angry') s += `<path d="M ${f(x - ew * 1.3)} ${f(ey - eh * 1.2)} L ${f(x + ew * 1.3)} ${f(ey - eh * 1.2)} L ${f(x + ew * 1.3)} ${f(ey - eh * 0.25)} Z" fill="#0b0b10" transform="rotate(${side * -14} ${f(x)} ${f(ey)})"/>`;
  }
  // brows
  const bw = r * (o.adult ? 0.13 : 0.08), by = ey - eh - r * 0.14;
  for (const side of [-1, 1]) { const x = cx + side * dx; const a = ex === 'angry' ? side * 22 : ex === 'shock' ? -side * 10 : ex === 'happy' ? -side * 6 : 0, dy = ex === 'shock' ? -r * 0.1 : 0;
    s += `<path d="M ${f(x - ew * 1.05)} ${f(by + dy)} Q ${f(x)} ${f(by + dy - r * 0.07)} ${f(x + ew * 1.05)} ${f(by + dy)}" stroke="#fff" stroke-width="${f(bw)}" fill="none" stroke-linecap="round" transform="rotate(${a} ${f(x)} ${f(by)})"/>`; }
  if (o.adult && ex === 'shock') for (let i = 0; i < 2; i++) s += `<path d="M ${f(cx - r * 0.25)} ${f(cy - r * (0.62 - i * 0.1))} q ${f(r * 0.25)} ${f(-r * 0.06)} ${f(r * 0.5)} 0" stroke="#5a5a68" stroke-width="${f(r * 0.035)}" fill="none" stroke-linecap="round"/>`;
  // mouth
  const my = cy + r * 0.42;
  if (ex === 'shock') s += `<ellipse cx="${f(cx)}" cy="${f(my)}" rx="${f(r * 0.17)}" ry="${f(r * 0.2)}" fill="#7a1f38" stroke="#fff" stroke-width="${f(r * 0.05)}"/><ellipse cx="${f(cx)}" cy="${f(my + r * 0.09)}" rx="${f(r * 0.1)}" ry="${f(r * 0.06)}" fill="#ff7a8a"/>`;
  else if (ex === 'angry') s += `<path d="M ${f(cx - r * 0.22)} ${f(my + r * 0.06)} Q ${f(cx)} ${f(my - r * 0.1)} ${f(cx + r * 0.22)} ${f(my + r * 0.06)}" stroke="#fff" stroke-width="${f(r * 0.07)}" fill="none" stroke-linecap="round"/>`;
  else s += `<path d="M ${f(cx - r * 0.3)} ${f(my - r * 0.06)} Q ${f(cx)} ${f(my + r * 0.3)} ${f(cx + r * 0.3)} ${f(my - r * 0.06)} Z" fill="#7a1f38" stroke="#fff" stroke-width="${f(r * 0.05)}" stroke-linejoin="round"/><path d="M ${f(cx - r * 0.24)} ${f(my - r * 0.03)} L ${f(cx + r * 0.24)} ${f(my - r * 0.03)} L ${f(cx + r * 0.2)} ${f(my + r * 0.04)} L ${f(cx - r * 0.2)} ${f(my + r * 0.04)} Z" fill="#fff"/>`;
  if (o.adult) for (let i = 0; i < 14; i++) { const a = Math.PI * (0.18 + 0.64 * (i / 13)); s += `<circle cx="${f(cx + Math.cos(a) * r * 0.62)}" cy="${f(cy + r * 0.1 + Math.sin(a) * r * 0.62)}" r="${f(r * 0.025)}" fill="#55556a"/>`; }
  if (o.blush) for (const side of [-1, 1]) s += `<ellipse cx="${f(cx + side * r * 0.62)}" cy="${f(cy + r * 0.28)}" rx="${f(r * 0.14)}" ry="${f(r * 0.08)}" fill="#ff6f91" opacity="0.55"/>`;
  if (o.glasses) for (const side of [-1, 1]) s += `<circle cx="${f(cx + side * dx)}" cy="${f(ey)}" r="${f(r * 0.3)}" fill="none" stroke="#e8c070" stroke-width="${f(r * 0.05)}"/>` + (side < 0 ? `<path d="M ${f(cx - dx + r * 0.3)} ${f(ey)} Q ${f(cx)} ${f(ey - r * 0.08)} ${f(cx + dx - r * 0.3)} ${f(ey)}" stroke="#e8c070" stroke-width="${f(r * 0.05)}" fill="none"/>` : '');
  return s;
}
function head(cx, cy, r, ex, o = {}) {
  const g = uid('hg');
  let s = `<defs><radialGradient id="${g}" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stop-color="#3a3846"/><stop offset="0.55" stop-color="#16151c"/><stop offset="1" stop-color="#060609"/></radialGradient></defs>`;
  if (o.bun) s += `<circle cx="${f(cx + r * 0.1)}" cy="${f(cy - r * 1.02)}" r="${f(r * 0.42)}" fill="${o.bun}" stroke="${RIM}" stroke-width="${f(r * 0.07)}"/><circle cx="${f(cx)}" cy="${f(cy - r * 1.1)}" r="${f(r * 0.12)}" fill="${shade(o.bun, 1.3)}"/>`;
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#${g})" stroke="${RIM}" stroke-width="${f(Math.max(4, r * 0.07))}"/>`;
  if (o.bun) s += `<path d="M ${f(cx - r * 0.98)} ${f(cy - r * 0.1)} Q ${f(cx - r * 0.9)} ${f(cy - r * 1.05)} ${f(cx + r * 0.05)} ${f(cy - r * 0.97)} Q ${f(cx - r * 0.25)} ${f(cy - r * 0.55)} ${f(cx - r * 0.98)} ${f(cy - r * 0.1)} Z" fill="${o.bun}"/><path d="M ${f(cx + r * 0.98)} ${f(cy - r * 0.1)} Q ${f(cx + r * 0.9)} ${f(cy - r * 1.0)} ${f(cx - r * 0.05)} ${f(cy - r * 0.97)} Q ${f(cx + r * 0.4)} ${f(cy - r * 0.6)} ${f(cx + r * 0.98)} ${f(cy - r * 0.1)} Z" fill="${shade(o.bun, 0.85)}"/>`;
  if (o.tuft) s += `<path d="M ${f(cx - r * 0.08)} ${f(cy - r * 0.97)} q ${f(r * 0.1)} ${f(-r * 0.4)} ${f(r * 0.34)} ${f(-r * 0.22)} q ${f(-r * 0.2)} ${f(-r * 0.02)} ${f(-r * 0.16)} ${f(r * 0.2)}" fill="#0b0b10" stroke="${RIM}" stroke-width="${f(r * 0.05)}"/>`;
  if (o.cap) s += `<path d="M ${f(cx - r * 0.95)} ${f(cy - r * 0.25)} A ${f(r)} ${f(r)} 0 0 1 ${f(cx + r * 0.95)} ${f(cy - r * 0.25)} Z" fill="${o.cap}" stroke="${RIM}" stroke-width="${f(r * 0.06)}"/><circle cx="${f(cx)}" cy="${f(cy - r * 1.02)}" r="${f(r * 0.14)}" fill="${shade(o.cap, 1.25)}" stroke="${RIM}" stroke-width="${f(r * 0.04)}"/>`;
  s += `<ellipse cx="${f(cx - r * 0.38)}" cy="${f(cy - r * 0.5)}" rx="${f(r * 0.28)}" ry="${f(r * 0.14)}" fill="#fff" opacity="0.13" transform="rotate(-30 ${f(cx - r * 0.38)} ${f(cy - r * 0.5)})"/>`;
  return s + face(cx, cy, r, ex, o);
}
const tube = (A, B, w, col) => `<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke="${RIM}" stroke-width="${f(w + 8)}" stroke-linecap="round"/><line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round"/>`;
const hand = (p, r) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r + 4)}" fill="${RIM}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r)}" fill="#14131a"/>`;
// adult: x = centre, y = feet (or waist when o.bust). arms: 'down' | 'cradle' | 'point' | 'book' | 'hips'
function adult(x, y, s, o = {}) {
  const top = o.top || '#e9a23b', bot = o.bottom || '#3a4a6a', g = uid('tg');
  const waist = o.bust ? y : y - 230 * s, sh = waist - 190 * s, hr = 78 * s, hy = sh - hr * 0.95;
  let b = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(top, 1.12)}"/><stop offset="1" stop-color="${shade(top, 0.82)}"/></linearGradient></defs>`;
  if (!o.bust) { b += tube([x - 30 * s, waist], [x - 36 * s, y - 14 * s], 40 * s, bot) + tube([x + 30 * s, waist], [x + 36 * s, y - 14 * s], 40 * s, bot);
    b += `<ellipse cx="${f(x - 46 * s)}" cy="${f(y - 8 * s)}" rx="${f(34 * s)}" ry="${f(15 * s)}" fill="#14131a" stroke="${RIM}" stroke-width="4"/><ellipse cx="${f(x + 46 * s)}" cy="${f(y - 8 * s)}" rx="${f(34 * s)}" ry="${f(15 * s)}" fill="#14131a" stroke="${RIM}" stroke-width="4"/>`;
    if (o.skirt) b += `<path d="M ${f(x - 70 * s)} ${f(waist - 10 * s)} L ${f(x + 70 * s)} ${f(waist - 10 * s)} L ${f(x + 95 * s)} ${f(waist + 120 * s)} L ${f(x - 95 * s)} ${f(waist + 120 * s)} Z" fill="${o.skirt}" stroke="${RIM}" stroke-width="5" stroke-linejoin="round"/>`; }
  const arms = o.arms || 'down', L = [x - 78 * s, sh + 18 * s], R = [x + 78 * s, sh + 18 * s];
  const pose = { down: [[x - 100 * s, sh + 120 * s], [x - 104 * s, sh + 220 * s], [x + 100 * s, sh + 120 * s], [x + 104 * s, sh + 220 * s]],
    cradle: [[x - 105 * s, sh + 120 * s], [x + 10 * s, sh + 150 * s], [x + 105 * s, sh + 120 * s], [x - 10 * s, sh + 120 * s]],
    point: [[x - 100 * s, sh + 120 * s], [x - 104 * s, sh + 220 * s], [x + 150 * s, sh - 10 * s], [x + 230 * s, sh - 70 * s]],
    book: [[x - 100 * s, sh + 110 * s], [x - 30 * s, sh + 150 * s], [x + 100 * s, sh + 110 * s], [x + 30 * s, sh + 150 * s]],
    wave: [[x - 100 * s, sh + 120 * s], [x - 104 * s, sh + 220 * s], [x + 140 * s, sh + 40 * s], [x + 170 * s, sh - 70 * s]] }[arms];
  const back = `${tube(L, pose[0], 36 * s, shade(top, 0.9))}${tube(pose[0], pose[1], 32 * s, shade(top, 0.9))}${hand(pose[1], 20 * s)}`;
  const front = `${tube(R, pose[2], 36 * s, shade(top, 0.95))}${tube(pose[2], pose[3], 32 * s, shade(top, 0.95))}${hand(pose[3], 20 * s)}`;
  b += `<path d="M ${f(x - 82 * s)} ${f(sh)} Q ${f(x)} ${f(sh - 26 * s)} ${f(x + 82 * s)} ${f(sh)} L ${f(x + 74 * s)} ${f(waist + 12 * s)} Q ${f(x)} ${f(waist + 26 * s)} ${f(x - 74 * s)} ${f(waist + 12 * s)} Z" fill="url(#${g})" stroke="${RIM}" stroke-width="6" stroke-linejoin="round"/>`;
  if (o.cardigan) b += `<path d="M ${f(x - 22 * s)} ${f(sh - 10 * s)} L ${f(x)} ${f(sh + 40 * s)} L ${f(x + 22 * s)} ${f(sh - 10 * s)}" fill="${o.cardigan}" stroke="none"/><line x1="${f(x)}" y1="${f(sh + 40 * s)}" x2="${f(x)}" y2="${f(waist + 18 * s)}" stroke="${shade(top, 0.7)}" stroke-width="${f(4 * s)}"/>` + [0, 1, 2].map((i) => `<circle cx="${f(x + 10 * s)}" cy="${f(sh + (70 + i * 40) * s)}" r="${f(6 * s)}" fill="${shade(top, 1.35)}"/>`).join('');
  if (o.badge) b += `<rect x="${f(x - 66 * s)}" y="${f(sh + 34 * s)}" width="${f(46 * s)}" height="${f(30 * s)}" rx="${f(5 * s)}" fill="#fff"/><rect x="${f(x - 60 * s)}" y="${f(sh + 42 * s)}" width="${f(34 * s)}" height="${f(5 * s)}" fill="${o.badge}"/>`;
  if (o.apple) b += '';
  b += `<rect x="${f(x - 24 * s)}" y="${f(sh - 30 * s)}" width="${f(48 * s)}" height="${f(30 * s)}" fill="#14131a"/>`;
  return { svg: back + b + head(x, hy, hr, o.face || 'happy', o) + front, hands: [pose[1], pose[3]], head: [x, hy, hr], sh, waist };
}
// baby: swaddled (wrap) or onesie (sit). (x,y) = bottom centre
function baby(x, y, s, o = {}) {
  const hr = 70 * s, col = o.wrap || '#8ec9f0', g = uid('bg');
  let b = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(col, 1.15)}"/><stop offset="1" stop-color="${shade(col, 0.85)}"/></linearGradient></defs>`;
  let hx = x, hy;
  if (o.sit) { // chubby onesie, sitting
    const by = y - 70 * s; hy = by - 120 * s;
    b += `<ellipse cx="${f(x - 40 * s)}" cy="${f(y - 18 * s)}" rx="${f(40 * s)}" ry="${f(22 * s)}" fill="${shade(col, 0.9)}" stroke="${RIM}" stroke-width="5"/><ellipse cx="${f(x + 40 * s)}" cy="${f(y - 18 * s)}" rx="${f(40 * s)}" ry="${f(22 * s)}" fill="${shade(col, 0.9)}" stroke="${RIM}" stroke-width="5"/>`;
    b += `<ellipse cx="${f(x)}" cy="${f(by)}" rx="${f(72 * s)}" ry="${f(80 * s)}" fill="url(#${g})" stroke="${RIM}" stroke-width="6"/>`;
    b += `<circle cx="${f(x)}" cy="${f(by - 10 * s)}" r="${f(16 * s)}" fill="${shade(col, 1.35)}"/>`;
    const arm = o.cross ? [[x - 60 * s, by - 30 * s], [x + 30 * s, by - 6 * s], [x + 60 * s, by - 30 * s], [x - 30 * s, by - 2 * s]] : [[x - 62 * s, by - 30 * s], [x - 96 * s, by + 20 * s], [x + 62 * s, by - 30 * s], [x + 96 * s, by + 20 * s]];
    b += tube(arm[0], arm[1], 30 * s, shade(col, 0.92)) + hand(arm[1], 15 * s) + tube(arm[2], arm[3], 30 * s, shade(col, 0.96)) + hand(arm[3], 15 * s);
  } else { // swaddle
    hy = y - 170 * s;
    b += `<path d="M ${f(x - 92 * s)} ${f(y - 140 * s)} Q ${f(x - 110 * s)} ${f(y - 20 * s)} ${f(x)} ${f(y)} Q ${f(x + 110 * s)} ${f(y - 20 * s)} ${f(x + 92 * s)} ${f(y - 140 * s)} Q ${f(x)} ${f(y - 190 * s)} ${f(x - 92 * s)} ${f(y - 140 * s)} Z" fill="url(#${g})" stroke="${RIM}" stroke-width="6"/>`;
    b += `<path d="M ${f(x - 88 * s)} ${f(y - 120 * s)} Q ${f(x)} ${f(y - 60 * s)} ${f(x + 80 * s)} ${f(y - 150 * s)}" stroke="${shade(col, 0.75)}" stroke-width="${f(5 * s)}" fill="none"/>`;
    for (let i = 0; i < 5; i++) b += `<circle cx="${f(x - 50 * s + i * 25 * s)}" cy="${f(y - 40 * s - (i % 2) * 20 * s)}" r="${f(6 * s)}" fill="#fff" opacity="0.7"/>`;
    b += `<path d="M ${f(x - 92 * s)} ${f(y - 150 * s)} Q ${f(x - 70 * s)} ${f(y - 250 * s)} ${f(x)} ${f(y - 262 * s)} Q ${f(x + 70 * s)} ${f(y - 250 * s)} ${f(x + 92 * s)} ${f(y - 150 * s)}" fill="${shade(col, 1.05)}" stroke="${RIM}" stroke-width="6"/>`;
  }
  return { svg: b + head(hx, hy, hr, o.face || 'shock', { adult: true, tuft: !o.cap, cap: o.cap, blush: true, look: o.look || 0 }), head: [hx, hy, hr] };
}
// kid (age 5) sitting at a desk: (x,y) = seat
function kid(x, y, s, o = {}) {
  const col = o.top || '#5a8ae8', hr = 62 * s, by = y - 70 * s, hy = by - 112 * s;
  let b = `<path d="M ${f(x - 60 * s)} ${f(by - 60 * s)} Q ${f(x)} ${f(by - 80 * s)} ${f(x + 60 * s)} ${f(by - 60 * s)} L ${f(x + 56 * s)} ${f(y)} L ${f(x - 56 * s)} ${f(y)} Z" fill="${col}" stroke="${RIM}" stroke-width="6" stroke-linejoin="round"/>`;
  b += `<path d="M ${f(x - 16 * s)} ${f(by - 72 * s)} L ${f(x)} ${f(by - 40 * s)} L ${f(x + 16 * s)} ${f(by - 72 * s)} Z" fill="#fff"/><path d="M ${f(x - 6 * s)} ${f(by - 50 * s)} L ${f(x + 6 * s)} ${f(by - 50 * s)} L ${f(x + 9 * s)} ${f(by - 6 * s)} L ${f(x)} ${f(by + 4 * s)} L ${f(x - 9 * s)} ${f(by - 6 * s)} Z" fill="#e24a5a"/>`;
  const arm = [[x - 50 * s, by - 50 * s], [x + 26 * s, by - 2 * s], [x + 50 * s, by - 50 * s], [x - 26 * s, by + 4 * s]];
  b += tube(arm[0], arm[1], 28 * s, shade(col, 0.9)) + hand(arm[1], 14 * s) + tube(arm[2], arm[3], 28 * s, shade(col, 0.95)) + hand(arm[3], 14 * s);
  return { svg: b + head(x, hy, hr, o.face || 'angry', { adult: true, blush: false, tuft: true, look: o.look || 0 }), head: [x, hy, hr] };
}
// ---------- HUD (same family as the Pain chips) ----------
const MONO = "'IBM Plex Mono','DejaVu Sans Mono',monospace";
const hud = (o) => `
<div style="position:absolute;left:46px;top:34px;font:900 30px Inter;color:#fff;letter-spacing:.01em;text-shadow:0 3px 0 rgba(0,0,0,.35)">WHAT IF YOU WERE REBORN AS YOUR TEACHER'S BABY?<div style="width:64px;height:5px;background:#ff5a6e;border-radius:3px;margin-top:6px"></div></div>
<div style="position:absolute;left:46px;top:104px;display:flex;align-items:center;gap:12px;background:rgba(20,14,30,.78);border:3px solid #ffd23f;border-radius:12px;padding:8px 18px;font:800 26px ${MONO};color:#ffd23f;letter-spacing:.08em">${o.chapter}</div>
<div style="position:absolute;right:46px;top:30px;display:flex;align-items:center;gap:14px;background:#fff;border-radius:18px;padding:8px 24px 8px 14px;box-shadow:0 6px 0 rgba(0,0,0,.25)"><svg width="54" height="54" viewBox="-27 -27 54 54"><circle r="24" fill="#ffe08a"/><circle r="15" cy="2" fill="#14131a"/><circle cx="-5" cy="0" r="3" fill="#fff"/><circle cx="5" cy="0" r="3" fill="#fff"/><path d="M -10 -14 q 6 -10 14 -4" stroke="#14131a" stroke-width="4" fill="none"/></svg><div style="font:900 46px Inter;color:#14131a;letter-spacing:.02em">AGE <span style="color:#ff5a6e">${o.age}</span></div></div>
<div style="position:absolute;right:46px;top:118px;display:flex;align-items:center;gap:12px;background:rgba(20,14,30,.82);border:3px solid ${o.statCol || '#ff5a6e'};border-radius:12px;padding:6px 16px;font:800 28px ${MONO};color:#fff;letter-spacing:.05em"><div style="width:16px;height:16px;border-radius:4px;background:${o.statCol || '#ff5a6e'}"></div>${o.stat}</div>
${o.bar ? `<div style="position:absolute;right:46px;top:176px;width:330px;background:rgba(20,14,30,.82);border-radius:10px;padding:8px 12px;font:800 20px ${MONO};color:#cfc6e6;letter-spacing:.06em">${o.bar[0]}<div style="height:14px;background:#3a3150;border-radius:7px;margin-top:6px"><div style="width:${o.bar[1]}%;height:100%;background:${o.bar[2]};border-radius:7px"></div></div></div>` : ''}
${o.cap ? `<div style="position:absolute;left:50%;bottom:52px;transform:translateX(-50%);background:rgba(10,8,14,.82);border-radius:12px;padding:10px 26px;font:900 48px Inter;color:#fff;white-space:nowrap">${o.cap}</div>` : ''}`;
const bubble = (x, y, w, h, tx, ty, text, size = 120, col = '#14131a') => { size = Math.min(size, (w - 90) / (text.length * 0.66)); return `<g><path d="M ${f(x + 30)} ${f(y)} H ${f(x + w - 30)} Q ${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + 30)} V ${f(y + h - 30)} Q ${f(x + w)} ${f(y + h)} ${f(x + w - 30)} ${f(y + h)} H ${f(x + w * 0.42)} L ${f(tx)} ${f(ty)} L ${f(x + w * 0.26)} ${f(y + h)} H ${f(x + 30)} Q ${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - 30)} V ${f(y + 30)} Q ${f(x)} ${f(y)} ${f(x + 30)} ${f(y)} Z" fill="#fff" stroke="${col}" stroke-width="10" stroke-linejoin="round" transform="rotate(-3 ${f(x + w / 2)} ${f(y + h / 2)})"/>
<text x="${f(x + w / 2)}" y="${f(y + h / 2 + size * 0.36)}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${size}" fill="${col}" transform="rotate(-3 ${f(x + w / 2)} ${f(y + h / 2)})" letter-spacing="-2">${text}</text></g>`; };
const tag = (x, y, text, col = '#ffd23f', px, py) => `${px != null ? `<line x1="${f(x)}" y1="${f(y + 26)}" x2="${f(px)}" y2="${f(py)}" stroke="#fff" stroke-width="5"/><circle cx="${f(px)}" cy="${f(py)}" r="9" fill="#fff"/>` : ''}<rect x="${f(x - 10)}" y="${f(y)}" width="${f(text.length * 21 + 34)}" height="52" rx="10" fill="rgba(20,14,30,.85)" stroke="${col}" stroke-width="3"/><text x="${f(x + 8)}" y="${f(y + 36)}" font-family="IBM Plex Mono, DejaVu Sans Mono, monospace" font-weight="800" font-size="30" fill="${col}" letter-spacing="2">${text}</text>`;
const light = (cx, cy, col, op = 0.5) => { const g = uid('lg'); return `<defs><radialGradient id="${g}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="900" fill="url(#${g})"/>`; };
const vig = () => { const g = uid('vg'); return `<defs><radialGradient id="${g}" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#1a0f20" stop-opacity="0"/><stop offset="1" stop-color="#1a0f20" stop-opacity="0.45"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#${g})"/>`; };
// ---------- sets ----------
function maternity() {
  let s = `<rect width="1920" height="1080" fill="#8fd3cb"/><rect y="0" width="1920" height="1080" fill="url(#wallp)" opacity=".25"/>
  <defs><pattern id="wallp" width="80" height="80" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="6" fill="#fff"/><circle cx="60" cy="60" r="6" fill="#fff"/></pattern><linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb36b"/><stop offset="0.6" stop-color="#ff8fa3"/><stop offset="1" stop-color="#c78cf0"/></linearGradient></defs>
  <rect x="1180" y="150" width="560" height="430" rx="22" fill="url(#sun)" stroke="#fff6ea" stroke-width="18"/><circle cx="1480" cy="420" r="80" fill="#fff1b8" opacity=".9"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${1200 + i * 92}" y="${430 - (i * 37) % 90}" width="70" height="${150 + (i * 37) % 90}" fill="#7a5aa8" opacity=".7"/>`).join('')}
  <line x1="1460" y1="150" x2="1460" y2="580" stroke="#fff6ea" stroke-width="14"/><line x1="1180" y1="360" x2="1740" y2="360" stroke="#fff6ea" stroke-width="14"/>
  <path d="M 1130 120 Q 1200 360 1150 640 L 1090 640 L 1090 120 Z" fill="#ff8fab"/><path d="M 1790 120 Q 1720 360 1770 640 L 1830 640 L 1830 120 Z" fill="#ff8fab"/><rect x="1080" y="100" width="760" height="28" rx="14" fill="#e8b04a"/>
  <rect y="700" width="1920" height="380" fill="#f6e3c6"/><rect y="690" width="1920" height="22" fill="#fff6ea"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<line x1="${i * 210}" y1="712" x2="${i * 210 - 120}" y2="1080" stroke="#e6cfae" stroke-width="5"/>`).join('')}
  <rect x="140" y="220" width="250" height="170" rx="18" fill="#2a2440" stroke="#fff6ea" stroke-width="10"/><path d="M 160 320 L 210 320 L 230 270 L 255 360 L 275 300 L 290 320 L 370 320" stroke="#5ae08a" stroke-width="7" fill="none" stroke-linejoin="round"/><rect x="255" y="390" width="20" height="300" fill="#c8ccd8"/>
  ${[['#ff6f91', 250, 120], ['#ffd23f', 330, 90], ['#6ec8ff', 410, 135]].map(([c, x, y]) => `<path d="M ${x} ${y + 95} Q ${x - 20} ${y + 200} ${x + 10} ${y + 330}" stroke="#fff" stroke-width="3" fill="none"/><ellipse cx="${x}" cy="${y + 40}" rx="48" ry="58" fill="${c}" stroke="#fff6ea" stroke-width="6"/><ellipse cx="${x - 16}" cy="${y + 20}" rx="10" ry="16" fill="#fff" opacity=".5"/>`).join('')}
  <rect x="1500" y="560" width="200" height="140" rx="12" fill="#fff6ea"/><path d="M 1560 560 Q 1560 470 1600 450 M 1600 560 Q 1610 480 1650 470 M 1630 560 Q 1680 500 1700 500" stroke="#3aa860" stroke-width="8" fill="none"/>${[[1600, 450, '#ff6f91'], [1650, 465, '#ffd23f'], [1700, 495, '#ff9a4a']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="26" fill="${c}" stroke="#fff" stroke-width="5"/>`).join('')}
  <path d="M 380 640 L 1460 640 L 1460 860 L 380 860 Z" fill="#fff6ea" stroke="#d8c8b0" stroke-width="6"/><rect x="360" y="460" width="40" height="420" rx="16" fill="#c8ccd8" stroke="#fff6ea" stroke-width="6"/>
  <path d="M 520 560 Q 560 520 760 530 L 820 650 L 470 650 Z" fill="#fff" stroke="#d8c8b0" stroke-width="6"/>`;
  return s;
}
function nursery() {
  let s = `<defs><linearGradient id="nw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4a9a"/><stop offset="1" stop-color="#8a6ec0"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#nw)"/>
  ${Array.from({ length: 26 }, (_, i) => { const x = (i * 293) % 1900, y = 60 + (i * 137) % 560; return i % 3 ? `<path d="M ${x} ${y - 14} L ${x + 4} ${y - 4} L ${x + 14} ${y} L ${x + 4} ${y + 4} L ${x} ${y + 14} L ${x - 4} ${y + 4} L ${x - 14} ${y} L ${x - 4} ${y - 4} Z" fill="#ffe8a0" opacity=".55"/>` : `<g opacity=".28" fill="#fff"><circle cx="${x}" cy="${y}" r="30"/><circle cx="${x + 34}" cy="${y - 10}" r="38"/><circle cx="${x + 70}" cy="${y}" r="28"/><rect x="${x}" y="${y}" width="70" height="28"/></g>`; }).join('')}
  <rect x="1360" y="140" width="400" height="360" rx="200" fill="#1f1a4a" stroke="#fff6ea" stroke-width="16"/><circle cx="1600" cy="280" r="62" fill="#fff1b8"/><circle cx="1630" cy="262" r="56" fill="#1f1a4a"/>
  <rect y="720" width="1920" height="360" fill="#c98a5a"/><rect y="712" width="1920" height="18" fill="#fff6ea"/><ellipse cx="900" cy="930" rx="640" ry="110" fill="#ffb3c6" opacity=".85"/><ellipse cx="900" cy="930" rx="520" ry="80" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="20 18" opacity=".7"/>
  ${light(330, 560, '#ffcf6b', 0.7)}<path d="M 270 520 L 390 520 L 360 440 L 300 440 Z" fill="#ffe08a" stroke="#fff6ea" stroke-width="6"/><rect x="320" y="520" width="20" height="160" fill="#e8b04a"/><ellipse cx="330" cy="700" rx="70" ry="18" fill="#e8b04a"/>
  ${['A', 'B', 'C'].map((l, i) => `<rect x="${1500 + i * 96}" y="${830 - (i === 1 ? 90 : 0)}" width="90" height="90" rx="10" fill="${['#ff6f91', '#6ec8ff', '#ffd23f'][i]}" stroke="#fff6ea" stroke-width="6"/><text x="${1545 + i * 96}" y="${900 - (i === 1 ? 90 : 0)}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="60" fill="#fff">${l}</text>`).join('')}`;
  return s;
}
function crib(x, y, w, h, front) { // honey wood crib. front=true -> bars only
  let s = '';
  if (!front) s += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="18" fill="#a86a3a" opacity=".35"/><rect x="${x + 20}" y="${y - 70}" width="${w - 40}" height="50" rx="14" fill="#fff" stroke="#e6d6f0" stroke-width="4"/>`;
  else { s += `<rect x="${x}" y="${y - h - 20}" width="${w}" height="30" rx="14" fill="#e8b04a" stroke="#fff6ea" stroke-width="6"/><rect x="${x}" y="${y - 30}" width="${w}" height="34" rx="12" fill="#e8b04a" stroke="#fff6ea" stroke-width="6"/>`;
    for (let i = 0; i <= 12; i++) s += `<rect x="${x + 10 + i * (w - 34) / 12}" y="${y - h}" width="14" height="${h - 30}" rx="7" fill="#f0c060" stroke="#fff6ea" stroke-width="3"/>`;
    s += `<rect x="${x - 16}" y="${y - h - 60}" width="30" height="${h + 90}" rx="12" fill="#d99a3a" stroke="#fff6ea" stroke-width="6"/><rect x="${x + w - 14}" y="${y - h - 60}" width="30" height="${h + 90}" rx="12" fill="#d99a3a" stroke="#fff6ea" stroke-width="6"/>`; }
  return s;
}
function mobile(cx, y) { let s = `<line x1="${cx}" y1="0" x2="${cx}" y2="${y}" stroke="#fff" stroke-width="5"/><path d="M ${cx - 180} ${y + 20} Q ${cx} ${y - 30} ${cx + 180} ${y + 20}" stroke="#fff" stroke-width="6" fill="none"/>`;
  [[-170, 80, '#ffd23f', 'star'], [-60, 120, '#ff8fab', 'moon'], [60, 110, '#6ec8ff', 'star'], [170, 80, '#b48cff', 'moon']].forEach(([dx, l, c, k]) => { const X = cx + dx, Y = y + l; s += `<line x1="${X}" y1="${y + 10}" x2="${X}" y2="${Y - 20}" stroke="#fff" stroke-width="3"/>` + (k === 'star' ? `<path d="M ${X} ${Y - 30} L ${X + 9} ${Y - 8} L ${X + 32} ${Y - 8} L ${X + 13} ${Y + 6} L ${X + 20} ${Y + 30} L ${X} ${Y + 15} L ${X - 20} ${Y + 30} L ${X - 13} ${Y + 6} L ${X - 32} ${Y - 8} L ${X - 9} ${Y - 8} Z" fill="${c}" stroke="#fff" stroke-width="4"/>` : `<circle cx="${X}" cy="${Y}" r="26" fill="${c}" stroke="#fff" stroke-width="4"/><circle cx="${X + 12}" cy="${Y - 8}" r="22" fill="#6a58ac"/>`); });
  return s; }
function classroom() {
  return `<rect width="1920" height="1080" fill="#ffe3a8"/><rect y="0" width="1920" height="90" fill="#ffd27a"/>
  ${['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'].map((l, i) => `<path d="M ${70 + i * 150} 60 L ${170 + i * 150} 60 L ${120 + i * 150} 150 Z" fill="${['#ff6f91', '#6ec8ff', '#5ae08a', '#ffd23f'][i % 4]}" stroke="#fff6ea" stroke-width="4"/><text x="${120 + i * 150}" y="110" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="#fff">${l}</text>`).join('')}
  <rect x="230" y="210" width="1050" height="430" rx="16" fill="#2f6a4f" stroke="#c98a5a" stroke-width="22"/><rect x="250" y="610" width="1010" height="20" fill="#c98a5a"/>
  <text x="300" y="330" font-family="Comic Sans MS, Inter" font-weight="700" font-size="74" fill="#f6f2e8" opacity=".92">2 + 2 = ?</text><text x="300" y="440" font-family="Comic Sans MS, Inter" font-weight="700" font-size="58" fill="#f6f2e8" opacity=".85">SIT STILL</text>
  <path d="M 880 300 q 60 -40 120 0 q 60 40 120 0" stroke="#ffd23f" stroke-width="6" fill="none" opacity=".8"/><circle cx="1150" cy="460" r="60" fill="none" stroke="#ff8fab" stroke-width="6" opacity=".8"/>
  <rect x="1410" y="200" width="380" height="330" rx="18" fill="#8fd6ff" stroke="#fff6ea" stroke-width="16"/><line x1="1600" y1="200" x2="1600" y2="530" stroke="#fff6ea" stroke-width="12"/><circle cx="1700" cy="290" r="44" fill="#fff1b8"/><g fill="#fff"><circle cx="1480" cy="420" r="30"/><circle cx="1520" cy="405" r="40"/><circle cx="1560" cy="425" r="28"/></g>
  <circle cx="1600" cy="640" r="0"/><circle cx="1650" cy="110" r="0"/>
  <g transform="translate(1290 150)"><circle r="44" fill="#fff" stroke="#c98a5a" stroke-width="10"/><line x1="0" y1="0" x2="0" y2="-28" stroke="#14131a" stroke-width="6" stroke-linecap="round"/><line x1="0" y1="0" x2="20" y2="8" stroke="#14131a" stroke-width="6" stroke-linecap="round"/></g>
  <rect y="760" width="1920" height="320" fill="#a8c66c"/><rect y="750" width="1920" height="18" fill="#fff6ea"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => `<line x1="${i * 200}" y1="768" x2="${i * 200 - 160}" y2="1080" stroke="#98b65c" stroke-width="5"/>`).join('')}`;
}
const desk = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="34" rx="10" fill="#e8b04a" stroke="#fff6ea" stroke-width="6"/><rect x="${x + 20}" y="${y + 34}" width="18" height="130" fill="#7a6a5a"/><rect x="${x + w - 38}" y="${y + 34}" width="18" height="130" fill="#7a6a5a"/>`;
const backHead = (x, y, r, hair) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#14131a" stroke="${RIM}" stroke-width="6"/>${hair ? `<path d="M ${x - r} ${y} A ${r} ${r} 0 0 1 ${x + r} ${y} Q ${x} ${y - r * 0.4} ${x - r} ${y} Z" fill="${hair}"/>` : ''}<path d="M ${x - r * 0.9} ${y + r * 0.9} Q ${x} ${y + r * 0.4} ${x + r * 0.9} ${y + r * 0.9} L ${x + r * 1.2} ${y + r * 2.2} L ${x - r * 1.2} ${y + r * 2.2} Z" fill="${['#ff8fab', '#6ec8ff', '#5ae08a'][Math.round(x) % 3]}" stroke="${RIM}" stroke-width="6"/>`;
// ---------- frames ----------
const TEACH = { top: '#f0a43a', cardigan: '#fff3d6', bun: '#8a4a2a', glasses: true, bottom: '#3a4a6a', skirt: '#6a5aa8', blush: true };
const apple = (x, y, r = 34) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e83a4a" stroke="#fff6ea" stroke-width="6"/><ellipse cx="${x - r * 0.35}" cy="${y - r * 0.35}" rx="${r * 0.22}" ry="${r * 0.14}" fill="#fff" opacity=".55"/><path d="M ${x} ${y - r} q 4 -18 14 -22" stroke="#6a4a2a" stroke-width="6" fill="none"/><ellipse cx="${x + 18}" cy="${y - r - 10}" rx="16" ry="8" fill="#3aa860" transform="rotate(-25 ${x + 18} ${y - r - 10})"/>`;
const redpen = (x, y, a = -30) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 10}" y="${y - 80}" width="20" height="130" rx="8" fill="#e83a4a" stroke="#fff6ea" stroke-width="5"/><path d="M ${x - 10} ${y + 50} L ${x} ${y + 76} L ${x + 10} ${y + 50} Z" fill="#14131a"/></g>`;
const frames = {};
frames.maternity = () => {
  const T = adult(760, 700, 1.15, { ...TEACH, bust: true, arms: 'cradle', face: 'happy' });
  const B = baby(800, 820, 0.95, { wrap: '#8ec9f0', face: 'shock', look: -0.5 });
  const svg = `${maternity()}${light(1460, 360, '#ffcf8a', 0.55)}${T.svg}<path d="M 380 740 Q 800 690 1460 760 L 1460 880 L 380 880 Z" fill="#ffb3c6" stroke="#fff6ea" stroke-width="8"/>${B.svg}${redpen(1010, 610, 25)}${apple(560, 760)}
  ${bubble(980, 250, 640, 210, 880, 560, 'MY TEACHER?!', 108)}${tag(300, 520, 'MOM: YOUR TEACHER', '#ffd23f', 600, 470)}${vig()}`;
  return { svg, hud: hud({ chapter: 'I · THE DELIVERY ROOM', age: 0, stat: 'DETENTION: 9', bar: ['SHE REMEMBERS YOU', 85, '#ff5a6e'] }) };
};
frames.nursery = () => {
  const T = adult(1260, 900, 1.05, { ...TEACH, top: '#ff8fab', cardigan: '#fff3d6', arms: 'book', face: 'happy' });
  const book = `<g transform="rotate(-6 1262 700)"><rect x="1160" y="640" width="210" height="140" rx="10" fill="#4a7ae0" stroke="#fff6ea" stroke-width="6"/><line x1="1265" y1="640" x2="1265" y2="780" stroke="#fff6ea" stroke-width="5"/><text x="1212" y="725" text-anchor="middle" font-family="Inter" font-weight="900" font-size="30" fill="#fff">MATH</text><text x="1318" y="725" text-anchor="middle" font-family="Inter" font-weight="900" font-size="30" fill="#ffd23f">AGE 1</text></g>`;
  const B = baby(680, 790, 1.0, { sit: true, wrap: '#ffd27a', face: 'angry', cross: true, look: 0.8 });
  const svg = `${nursery()}${mobile(680, 110)}${crib(380, 800, 600, 330, false)}${B.svg}${crib(380, 800, 600, 330, true)}${T.svg}${book}
  ${bubble(220, 260, 560, 190, 560, 500, 'NOT AGAIN.', 104)}${tag(1340, 560, 'BEDTIME STORY: FRACTIONS', '#6ec8ff')}${vig()}`;
  return { svg, hud: hud({ chapter: 'II · THE NURSERY', age: 1, stat: 'HOMEWORK: DAY 212', statCol: '#6ec8ff' }) };
};
frames.school = () => {
  const T = adult(1390, 860, 1.05, { ...TEACH, arms: 'point', face: 'happy' });
  const K = kid(820, 870, 1.05, { top: '#5a8ae8', face: 'angry', look: 0.9 });
  const svg = `${classroom()}${T.svg}<line x1="1630" y1="610" x2="1240" y2="430" stroke="#c98a5a" stroke-width="12" stroke-linecap="round"/>${K.svg}${desk(640, 860, 380)}<rect x="700" y="826" width="120" height="34" rx="4" fill="#fff"/>${apple(930, 820, 30)}
  ${backHead(300, 930, 62, '#3a2a1a')}${backHead(1700, 940, 66)}${desk(160, 1000, 320)}
  ${bubble(220, 220, 560, 190, 760, 600, 'MOM. NO.', 110)}${tag(1330, 450, 'MOM · ALSO YOUR TEACHER', '#ffd23f')}${vig()}`;
  return { svg, hud: hud({ chapter: 'IV · FIRST DAY OF SCHOOL', age: 5, stat: 'DETENTION: 10', bar: ['CLASSMATES WHO KNOW', 100, '#ffd23f'] }) };
};
frames.sheet = () => {
  const bg = `<rect width="1920" height="1080" fill="#fff4e0"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 211) % 1920}" cy="${(i * 97) % 1080}" r="5" fill="#f0d8b0"/>`).join('')}`;
  const plate = (x, y, t, sub) => `<rect x="${x - 185}" y="${y}" width="370" height="96" rx="16" fill="#14131a"/><text x="${x}" y="${y + 44}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="36" fill="#fff">${t}</text><text x="${x}" y="${y + 80}" text-anchor="middle" font-family="IBM Plex Mono, DejaVu Sans Mono, monospace" font-weight="700" font-size="19" fill="#ffd23f">${sub}</text>`;
  const B0 = baby(260, 720, 0.95, { wrap: '#8ec9f0', face: 'shock' }), B1 = baby(560, 720, 0.9, { sit: true, wrap: '#ffd27a', face: 'angry', cross: true });
  const K = kid(860, 720, 1.0, { face: 'shock' }), T = adult(1260, 760, 0.95, { ...TEACH, arms: 'wave', face: 'happy' });
  const ex = ['happy', 'shock', 'angry'].map((e, i) => head(1560 + (i % 2) * 190, 330 + Math.floor(i / 2) * 200, 78, e, { adult: true, tuft: true, blush: e !== 'angry' })).join('') + head(1655 + 95, 530, 78, 'shock', { ...TEACH });
  const sw = ['#14131a', '#fff7ea', '#ff5a6e', '#ffd23f', '#8fd3cb', '#ff8fab', '#6ec8ff', '#f0a43a'].map((c, i) => `<rect x="${1480 + i * 50}" y="900" width="44" height="44" rx="10" fill="${c}" stroke="#14131a" stroke-width="3"/>`).join('');
  const svg = `${bg}<text x="60" y="110" font-family="Inter" font-weight="900" font-size="64" fill="#14131a">CHARACTER SHEET · STYLE A</text><text x="60" y="160" font-family="IBM Plex Mono, DejaVu Sans Mono, monospace" font-weight="700" font-size="28" fill="#8a6a4a">round black heads · adult face on a baby · warm pastel world</text>
  ${B0.svg}${B1.svg}${K.svg}${T.svg}${redpen(1410, 640, 20)}${apple(1120, 660, 28)}
  ${plate(260, 790, 'YOU · AGE 0', 'adult mind, baby body')}${plate(560, 790, 'YOU · AGE 1', 'onesie, arms crossed')}${plate(860, 790, 'YOU · AGE 5', 'school uniform')}${plate(1270, 790, 'SLOT: TEACHER', 'apple · red pen · bun')}
  <rect x="1460" y="200" width="400" height="460" rx="24" fill="none" stroke="#e6cfae" stroke-width="5" stroke-dasharray="14 10"/><text x="1660" y="240" text-anchor="middle" font-family="IBM Plex Mono, DejaVu Sans Mono, monospace" font-weight="800" font-size="24" fill="#8a6a4a">EXPRESSIONS</text>
  ${ex}${sw}<text x="1480" y="880" font-family="IBM Plex Mono, DejaVu Sans Mono, monospace" font-weight="800" font-size="24" fill="#8a6a4a">PALETTE</text>
  <text x="60" y="1020" font-family="Inter" font-weight="700" font-size="23" fill="#8a6a4a">Same rig for every slot: swap outfit + 1 identifying object (Teacher: apple, red pen · Doctor: scrubs, stethoscope · Coach: whistle, cap · Landlord: keys, clipboard).</text>`;
  return { svg, hud: '' };
};
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
for (const [name, fn] of Object.entries(frames)) { UID = 0; const { svg, hud: h } = fn();
  await page.setContent(`<html><body style="margin:0;width:1920px;height:1080px;overflow:hidden;position:relative;background:#000"><svg width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;left:0;top:0">${svg}</svg>${h}</body></html>`);
  await page.waitForTimeout(150); await page.screenshot({ path: `${OUT}${name}.png` }); console.log('wrote', name); }
await browser.close();
