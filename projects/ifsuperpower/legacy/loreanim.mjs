// Motion test in style B (cinema cel-shaded, first-version environments), after the user's reference clip:
// portrait push-in + spaced title + "(...)", a walk out toward camera, a door slam with dust and shake,
// a side-view run + leap at a labelled target, an extreme close-up that pulls back. 30 fps.
import { chromium } from 'playwright';
import fs from 'fs';
import { INK, SK, SKS, L, defs, fin, serif, hand, chip, man, babyFace } from './lorelib.mjs';
const OUT = '/tmp/claude-0/-home-user-Ads/39da0d2d-0a28-5f4d-8f2b-387f68a03331/scratchpad/motionB/';
fs.mkdirSync(OUT + 'f', { recursive: true });
const FPS = 30, f = (n) => (+n).toFixed(1), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const eo = (x) => 1 - Math.pow(1 - clamp(x), 3);
const cam = (z, cx, cy, sx = 0, sy = 0) => `translate(${f(960 - cx * z + sx)} ${f(540 - cy * z + sy)}) scale(${z.toFixed(4)})`;
const limb = (A, B, w, col) => `<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke="${INK}" stroke-width="${f(w + 10)}" stroke-linecap="round"/><line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round"/>`;
const puff = (x, y, k, r = 60) => k <= 0 || k >= 1 ? '' : `<g opacity="${f(1 - k)}">${[-1.4, -0.7, 0, 0.7, 1.4].map((a, i) => `<circle cx="${f(x + a * r * (0.6 + k * 1.6))}" cy="${f(y - Math.abs(Math.sin(i)) * r * 0.5 * k - r * 0.3)}" r="${f(r * (0.5 + k * 0.7) * (1 - Math.abs(a) * 0.15))}" fill="#d8ccb8" ${L}/>`).join('')}</g>`;
const FIN = (n) => fin().replace('<rect width="1920" height="1080" filter="url(#grain)"', `<rect width="1920" height="1080" filter="url(#grain${n % 4})"`);
const DEFS = defs.replace('</defs>', [0, 1, 2, 3].map((k) => `<filter id="grain${k}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${k * 7 + 3}"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.22"/></feComponentTransfer></filter>`).join('') + '</defs>');
// the doctor, full body: man() bust + trousers walking (feet at y)
let CLIPN = 0;
function doctor(x, y, s, ph, o = {}) {
  const cy = y - 1160 * s, Y = (b) => cy + (b - 560) * s, X = (a) => x + (a - 960) * s, bob = Math.abs(Math.sin(ph)) * 10 * s;
  const lift = (a) => Math.max(0, Math.cos(ph + a)) * 40 * s, id = 'dc' + (++CLIPN);
  const leg = (dx, a) => { const fy = y - lift(a); return limb([X(960 + dx), Y(1300)], [X(960 + dx * 1.1), fy - 12 * s], 74 * s, '#3a3a48') + `<ellipse cx="${f(X(960 + dx * 1.1) + 14 * s)}" cy="${f(fy)}" rx="${f(54 * s)}" ry="${f(22 * s)}" fill="#1a1414" ${L}/>`; };
  const arm = (side, a) => { const sw = Math.sin(ph + a) * 0.35, sh = [X(960 + side * 190), Y(860)], hd = [sh[0] + Math.sin(sw) * 380 * s + side * 30 * s, sh[1] + Math.cos(sw) * 380 * s];
    return limb(sh, hd, 70 * s, side > 0 ? '#c8c2b8' : '#e8e4dc') + `<circle cx="${f(hd[0])}" cy="${f(hd[1])}" r="${f(32 * s)}" fill="${SK}" ${L}/>`; };
  let v = `<ellipse cx="${f(x)}" cy="${f(y + 6 * s)}" rx="${f(170 * s)}" ry="${f(24 * s)}" fill="#000" opacity=".25"/>${leg(-70, 0)}${leg(70, Math.PI)}<g transform="translate(0 ${f(-bob)})">`;
  v += arm(-1, Math.PI);
  v += `<path d="M ${f(X(770))} ${f(Y(850))} Q ${f(X(960))} ${f(Y(800))} ${f(X(1150))} ${f(Y(850))} L ${f(X(1170))} ${f(Y(1360))} L ${f(X(750))} ${f(Y(1360))} Z" fill="#e8e4dc" ${L}/><path d="M ${f(X(1060))} ${f(Y(830))} Q ${f(X(1150))} ${f(Y(850))} ${f(X(1150))} ${f(Y(850))} L ${f(X(1170))} ${f(Y(1360))} L ${f(X(1080))} ${f(Y(1360))} Z" fill="#c0bab0"/>`;
  v += `<path d="M ${f(X(890))} ${f(Y(815))} L ${f(X(960))} ${f(Y(1000))} L ${f(X(1030))} ${f(Y(815))} Z" fill="#7a9ac0" ${L}/><path d="M ${f(X(948))} ${f(Y(860))} L ${f(X(972))} ${f(Y(860))} L ${f(X(985))} ${f(Y(1000))} L ${f(X(935))} ${f(Y(1000))} Z" fill="#7a2a2a" ${L}/><path d="M ${f(X(870))} ${f(Y(812))} L ${f(X(950))} ${f(Y(1060))} M ${f(X(1050))} ${f(Y(812))} L ${f(X(970))} ${f(Y(1060))} M ${f(X(960))} ${f(Y(1060))} L ${f(X(960))} ${f(Y(1360))}" fill="none" ${L}/>`;
  v += `<rect x="${f(X(1030))}" y="${f(Y(930))}" width="${f(70 * s)}" height="${f(16 * s)}" fill="#3a6aa0"/>`;
  v += `<defs><clipPath id="${id}"><rect x="-4000" y="-4000" width="9000" height="${f(Y(830) + 4000)}"/></clipPath></defs><g clip-path="url(#${id})">${man(x, cy, s, { coat: true, iris: '#5a7a5a', ...o })}</g>`;
  v += arm(1, 0) + '</g>';
  return v;
}
// side-view kid (B style): human head, brown hair
function kidSide(x, y, s, ph, o = {}) {
  const d = o.flip ? -1 : 1, hip = [x, y - 130 * s], sh = [x + d * 16 * s, y - 250 * s], air = o.air || 0, top = o.top || '#c84a3a';
  const leg = (a) => { const sw = Math.sin(ph + a) * (1 - air), knee = [hip[0] + d * (sw * 54 * s + air * 46 * s), hip[1] + 60 * s - air * 24 * s], foot = [knee[0] - d * (Math.max(0, -Math.cos(ph + a)) * 44 * s + air * 56 * s), y - Math.max(0, Math.cos(ph + a)) * 32 * s * (1 - air) - air * 44 * s]; return limb(hip, knee, 34 * s, '#2a3a5a') + limb(knee, foot, 30 * s, '#2a3a5a') + `<ellipse cx="${f(foot[0] + d * 10 * s)}" cy="${f(foot[1])}" rx="${f(26 * s)}" ry="${f(12 * s)}" fill="#f4f0e8" ${L}/>`; };
  const arm = (a, sh2) => { const sw = o.reach ? -2.3 : Math.sin(ph + a), el = [sh[0] + d * Math.sin(sw) * 54 * s, sh[1] + Math.cos(sw) * 54 * s], hd = [el[0] + d * Math.sin(sw + (o.reach ? 0 : 0.9)) * 48 * s, el[1] + Math.cos(sw + (o.reach ? 0 : 0.9)) * 48 * s]; return limb(sh, el, 30 * s, sh2) + limb(el, hd, 24 * s, SK) + `<circle cx="${f(hd[0])}" cy="${f(hd[1])}" r="${f(15 * s)}" fill="${SK}" ${L}/>`; };
  let v = arm(Math.PI, '#9a3428') + leg(Math.PI);
  v += `<path d="M ${f(sh[0] - 50 * s)} ${f(sh[1] - 4 * s)} Q ${f(sh[0])} ${f(sh[1] - 24 * s)} ${f(sh[0] + 50 * s)} ${f(sh[1] - 4 * s)} L ${f(hip[0] + 44 * s)} ${f(hip[1] + 12 * s)} L ${f(hip[0] - 44 * s)} ${f(hip[1] + 12 * s)} Z" fill="${top}" ${L}/><path d="M ${f(sh[0] + d * 50 * s)} ${f(sh[1] - 4 * s)} L ${f(hip[0] + d * 44 * s)} ${f(hip[1] + 12 * s)} L ${f(hip[0] + d * 10 * s)} ${f(hip[1] + 12 * s)} Z" fill="#9a3428"/>`;
  v += leg(0) + arm(0, top);
  const hx = sh[0] + d * 10 * s, hy = sh[1] - 66 * s, r = 62 * s;
  v += `<circle cx="${f(hx)}" cy="${f(hy)}" r="${f(r)}" fill="${SK}" ${L}/><path d="M ${f(hx + d * 10 * s)} ${f(hy - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(hx + d * r)} ${f(hy)} L ${f(hx + d * 30 * s)} ${f(hy + 40 * s)} Z" fill="${SKS}" opacity=".0"/>`;
  v += `<path d="M ${f(hx - d * r * 1.02)} ${f(hy + 10 * s)} C ${f(hx - d * r * 1.1)} ${f(hy - r * 1.2)} ${f(hx + d * r * 1.0)} ${f(hy - r * 1.3)} ${f(hx + d * r * 0.95)} ${f(hy - r * 0.35)} C ${f(hx + d * r * 0.4)} ${f(hy - r * 0.6)} ${f(hx - d * r * 0.2)} ${f(hy - r * 0.5)} ${f(hx - d * r * 0.4)} ${f(hy + 6 * s)} Z" fill="#5a3a20" ${L}/>`;
  v += `<ellipse cx="${f(hx - d * 14 * s)}" cy="${f(hy + 6 * s)}" rx="${f(12 * s)}" ry="${f(18 * s)}" fill="${SKS}" ${L}/>`;
  const ex = hx + d * 34 * s, ey = hy - 4 * s;
  v += `<path d="M ${f(ex - 12 * s)} ${f(ey)} Q ${f(ex)} ${f(ey - 12 * s)} ${f(ex + 12 * s)} ${f(ey)} Q ${f(ex)} ${f(ey + 8 * s)} ${f(ex - 12 * s)} ${f(ey)} Z" fill="#f2ece0" ${L}/><circle cx="${f(ex + d * 4 * s)}" cy="${f(ey)}" r="${f(5 * s)}" fill="#3a2a1a"/>`;
  v += `<path d="M ${f(ex - 16 * s)} ${f(ey - (o.mad ? 10 : 18) * s)} L ${f(ex + 16 * s)} ${f(ey - (o.mad ? 22 : 18) * s)}" stroke="#4a2a10" stroke-width="${f(7 * s)}" stroke-linecap="round" transform="${d < 0 ? `scale(1 1)` : ''}"/>`;
  v += `<path d="M ${f(hx + d * r * 0.95)} ${f(hy + 6 * s)} l ${f(d * 12 * s)} ${f(14 * s)} l ${f(-d * 12 * s)} ${f(4 * s)}" fill="${SK}" ${L}/><path d="M ${f(hx + d * 30 * s)} ${f(hy + 36 * s)} q ${f(d * 14 * s)} ${f((o.smile ? 6 : -4) * s)} ${f(d * 26 * s)} 0" fill="none" ${L}/>`;
  return v;
}
// v1 environments
const hospitalV1 = () => { let v = `<rect width="1920" height="1080" fill="#9aa4ae"/><rect y="0" width="1920" height="260" fill="#c4ccd2"/><path d="M 0 140 L 1920 110 L 1920 1080 L 0 1080 Z" fill="#b8bcc0" ${L}/><path d="M 1500 120 L 1920 110 L 1920 1080 L 1500 1080 Z" fill="#9aa0a6"/>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) { const x = 40 + c * 215, y = 190 + r * 160; v += `<rect x="${x}" y="${y}" width="150" height="100" fill="${(r * 3 + c) % 7 === 0 ? '#e8b860' : '#3a4450'}" ${L}/><rect x="${x}" y="${y}" width="150" height="16" fill="#8a9098"/><line x1="${x + 75}" y1="${y}" x2="${x + 75}" y2="${y + 100}" stroke="${INK}" stroke-width="4"/>`; }
  return v; };
const fieldV1 = () => { let v = `<rect x="-600" y="-200" width="3200" height="1500" fill="#9ac0e0"/>${[[320, 160, 220], [1100, 120, 300], [1640, 200, 180], [2300, 150, 240]].map(([x, y, w]) => `<path d="M ${x - w} ${y + 50} C ${x - w} ${y - 20}, ${x - w / 2} ${y - 40}, ${x - w / 3} ${y} C ${x - w / 4} ${y - 70}, ${x + w / 3} ${y - 70}, ${x + w / 3} ${y} C ${x + w / 2} ${y - 30}, ${x + w} ${y - 10}, ${x + w} ${y + 50} Z" fill="#f6f8fa" ${L}/>`).join('')}`;
  v += `<path d="M -600 470 C 200 400 400 430 600 410 C 800 390 1000 440 1200 420 C 1500 390 1700 430 2600 410 L 2600 560 L -600 560 Z" fill="#3a6a3a" ${L}/><path d="M -600 520 L 2600 500 L 2600 1300 L -600 1300 Z" fill="#8aa85a" ${L}/>`;
  for (let i = 0; i < 140; i++) { const x = -600 + (i * 197) % 3200, y = 560 + (i * 89) % 500; v += `<path d="M ${x} ${y} q 6 -30 18 -44 M ${x + 10} ${y} q 2 -24 -8 -40" stroke="#5a7a3a" stroke-width="4" fill="none"/>`; }
  return v; };
const SH = [];
// 1) portrait push-in, spaced title, blink
SH.push({ d: 4.0, draw(t, n) {
  const blink = (t % 2.3) > 2.18, s = 1.15, cx = 1000, cy = 560, P = (x, y) => [cx + (x - 960) * s, cy + (y - 560) * s];
  let v = `<rect width="1920" height="1080" fill="url(#dusk)"/>${[[300, 300, 260], [1500, 220, 320], [1100, 420, 200]].map(([x, y, w]) => `<ellipse cx="${x + t * 14}" cy="${y}" rx="${w}" ry="${w * 0.22}" fill="#f4c8b0" opacity=".45" filter="url(#soft)"/>`).join('')}`;
  v += man(cx, cy, s, { coat: true, iris: '#5a7a5a' });
  if (blink) for (const [a, b] of [[850, 925], [995, 1070]]) { const A = P(a - 6, 530), B = P(b + 6, 572); v += `<rect x="${f(A[0])}" y="${f(A[1])}" width="${f(B[0] - A[0])}" height="${f(B[1] - A[1])}" fill="${SK}"/><path d="M ${f(A[0])} ${f(B[1] - 18)} Q ${f((A[0] + B[0]) / 2)} ${f(B[1] - 6)} ${f(B[0])} ${f(B[1] - 18)}" stroke="${INK}" stroke-width="6" fill="none"/>`; }
  const z = 1.0 + 0.12 * sm(t / 4), tk = eo((t - 0.6) / 1.4), sub = clamp((t - 1.7) / 0.4);
  const title = t < 0.6 ? '' : `<g opacity="${f(tk)}"><text x="380" y="420" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif" font-weight="bold" font-size="62" letter-spacing="${f(26 - 18 * tk)}" fill="#f4ecdc" stroke="${INK}" stroke-width="10" paint-order="stroke">DR. R. HALE</text></g><text x="380" y="470" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif" font-style="italic" font-size="30" fill="#f4ecdc" stroke="${INK}" stroke-width="5" paint-order="stroke" opacity="${f(sub)}">(he delivered you)</text>`;
  return `<g transform="${cam(z, 1000, 540)}">${v}</g>${FIN(n)}${title}${chip('I · The Hospital')}`;
} });
// 2) the doctor walks out of the hospital toward camera
SH.push({ d: 4.5, draw(t, n) {
  const open = sm(t / 0.9), k = sm((t - 0.4) / 3.8), s = 0.32 + 0.3 * k, x = 960 + Math.sin(t * 1.2) * 16, y = 1000 + 200 * k;
  let v = hospitalV1();
  v += `<rect x="560" y="820" width="800" height="40" fill="#d8dcdf" ${L}/><rect x="640" y="860" width="640" height="160" fill="#14181e" ${L}/><ellipse cx="960" cy="960" rx="300" ry="120" fill="#ffe8b0" opacity=".35" filter="url(#soft)"/>`;
  v += `<rect x="${f(640 - open * 300)}" y="860" width="320" height="160" fill="#a8c4d8" fill-opacity=".55" ${L}/><rect x="${f(960 + open * 300)}" y="860" width="320" height="160" fill="#a8c4d8" fill-opacity=".55" ${L}/>`;
  v += `<rect x="-400" y="1000" width="2720" height="600" fill="#6a6e72"/><path d="M -400 1000 L 2320 1000" stroke="${INK}" stroke-width="5"/><path d="M 640 1000 L 1280 1000 L 1700 1500 L 220 1500 Z" fill="#7e8288"/>`;
  v += doctor(x, y, s, t * 7);
  const z = 1.0 + 0.08 * sm(t / 4.5);
  return `<g transform="${cam(z, 960, 640)}">${v}<rect x="-400" y="-200" width="2720" height="1800" fill="#40506a" opacity=".2" style="mix-blend-mode:multiply"/></g>${FIN(n)}${serif(130, 170, 'MARCH 2031', 80)}${chip('I · The Hospital')}`;
} });
// 3) the ward door slams: dust + shake (low angle)
SH.push({ d: 2.4, draw(t, n) {
  const c = eo(t / 0.45), hit = t - 0.45, shake = hit > 0 && hit < 0.4 ? Math.sin(hit * 90) * 16 * (1 - hit / 0.4) : 0;
  let v = `<rect width="1920" height="1080" fill="#2a3440"/><path d="M 300 1080 L 400 100 L 1520 100 L 1620 1080 Z" fill="#8a96a2" ${L}/><rect x="560" y="200" width="800" height="820" fill="#0e1218" ${L}/>`;
  v += `<ellipse cx="960" cy="600" rx="300" ry="420" fill="#ffd890" opacity="${f(0.5 * (1 - c))}" filter="url(#soft)"/>`;
  const Lx = 560 - (1 - c) * 360, Rx = 960 + (1 - c) * 360;
  for (const xx of [Lx, Rx]) v += `<rect x="${f(xx)}" y="200" width="400" height="820" fill="#c8ccd0" ${L}/><rect x="${f(xx + 70)}" y="280" width="260" height="200" fill="#6a8aa8" ${L}/><rect x="${f(xx + 70)}" y="280" width="90" height="200" fill="#a8c4d8" opacity=".5"/><rect x="${f(xx + 160)}" y="600" width="80" height="14" fill="#8a8e92" ${L}/>`;
  v += `<rect x="-200" y="1020" width="2320" height="300" fill="#4a5058"/><path d="M -200 1020 L 2120 1020" stroke="${INK}" stroke-width="5"/>`;
  v += puff(760, 1030, hit / 1.0, 70) + puff(1160, 1030, (hit - 0.05) / 1.0, 70);
  v += `<rect x="760" y="150" width="400" height="44" fill="#e8e4dc" ${L}/><text x="960" y="183" text-anchor="middle" font-family="Liberation Mono" font-weight="bold" font-size="28" fill="#2a3a5a">NURSERY · STAFF ONLY</text>`;
  const z = 1.0 + 0.04 * sm(t / 2.4);
  return `<g transform="${cam(z, 960, 600, shake, shake * 0.6)}">${v}</g>${FIN(n)}${chip('I · The Hospital')}`;
} });
// 4) side view: you (age 5) run, leap and snatch the ball from the bully
SH.push({ d: 5.0, draw(t, n) {
  const camx = 800 + sm(t / 3) * 500;
  const run = clamp(t / 2.2), jt = clamp((t - 2.2) / 0.9), land = t > 3.1;
  const yx = 300 + run * 900 + jt * 330 + (land ? Math.min(140, (t - 3.1) * 400) : 0), yy = 900 - Math.sin(Math.PI * jt) * 380;
  const bx = 1460, got = t > 2.75, held = [bx - 70, 560 + Math.sin(t * 6) * 6], mine = [yx + 50, yy - 240], q = sm((t - 2.6) / 0.25), ball = [held[0] + (mine[0] - held[0]) * q, held[1] + (mine[1] - held[1]) * q];
  let v = `<g transform="translate(${f((camx - 960) * 0.5)} 0)">${fieldV1()}</g>`;
  v += kidSide(bx, 900, 1.35, 0, { flip: true, top: '#5a4a9a', smile: !got, mad: got });
  if (!got) v += limb([bx - 22, 900 - 337], [bx - 70, 570], 30, '#5a4a9a') + `<circle cx="${f(bx - 70)}" cy="570" r="18" fill="${SK}" ${L}/>`;
  v += kidSide(yx, yy, 1.0, t * 14, { air: jt > 0 && jt < 1 ? Math.sin(Math.PI * jt) : 0, reach: jt > 0.3 && t < 3.3, mad: !got, smile: got });
  v += `<circle cx="${f(ball[0])}" cy="${f(ball[1])}" r="36" fill="#e8763a" ${L}/><path d="M ${f(ball[0] - 36)} ${f(ball[1])} Q ${f(ball[0])} ${f(ball[1] + 18)} ${f(ball[0] + 36)} ${f(ball[1])} M ${f(ball[0])} ${f(ball[1] - 36)} L ${f(ball[0])} ${f(ball[1] + 36)}" stroke="${INK}" stroke-width="5" fill="none"/>`;
  v += t < 2.2 ? puff(yx - 60, 906, (t * 3) % 1, 26) : '';
  v += land && t < 3.6 ? puff(yx, 906, (t - 3.1) / 0.5, 50) : '';
  const lab = t > 0.8 && !got ? hand(bx - 40, 250, 'THE BULLY', bx + 100, 280, bx + 20, 440) : '';
  const z = 1.0 + 0.05 * Math.sin(Math.PI * jt);
  return `<g transform="${cam(z, camx, 600)}">${v}${lab}</g>${FIN(n)}${serif(80, 170, 'FIVE YEARS LATER', 64)}${chip('II · The Playground')}`;
} });
// 5) extreme close-up on your eyes, then pull back to the cot
SH.push({ d: 4.5, draw(t, n) {
  const k = sm((t - 1.5) / 2.3), z = 4.0 - 3.0 * k;
  let v = `<rect width="1920" height="1080" fill="#2a3440"/><rect x="0" y="0" width="1920" height="620" fill="#4a5a6a"/><rect x="1360" y="120" width="420" height="320" fill="#a8c4d8" ${L}/><line x1="1570" y1="120" x2="1570" y2="440" stroke="${INK}" stroke-width="10"/><ellipse cx="1570" cy="280" rx="520" ry="380" fill="#c8e0f0" opacity=".25" filter="url(#soft)"/>`;
  v += `<rect x="0" y="620" width="1920" height="460" fill="#6a6058"/><path d="M 360 600 L 1560 600 L 1600 980 L 320 980 Z" fill="#d8dce0" ${L}/><path d="M 360 600 L 1560 600 L 1560 640 L 360 640 Z" fill="#a8b0b8" ${L}/>`;
  v += babyFace(960, 640, 1.2);
  if ((t % 1.9) > 1.8) v += `<rect x="${f(960 - 160)}" y="${f(640 - 52)}" width="320" height="56" fill="${SK}"/>`;
  v += `<g opacity="${f(0.2 + 0.8 * k)}"><path d="M 320 760 L 1600 760 L 1600 1080 L 320 1080 Z" fill="#c8d0d8" fill-opacity=".55" ${L}/>${Array.from({ length: 13 }, (_, i) => `<line x1="${360 + i * 100}" y1="760" x2="${360 + i * 100}" y2="1080" stroke="${INK}" stroke-width="5" opacity=".6"/>`).join('')}<rect x="560" y="790" width="300" height="70" fill="#f4ecdc" ${L}/><text x="710" y="838" text-anchor="middle" font-family="Liberation Mono" font-weight="bold" font-size="34" fill="#2a3a5a">BABY BOY</text></g>`;
  const lab = t > 3.0 ? hand(1180, 290, 'YOU · AGE 0', 1340, 330, 1170, 560) : '';
  return `<g transform="${cam(z, 960, 618 - 78 * k)}">${v}</g>${FIN(n)}<g opacity="${f(clamp((t - 3) / 0.3))}">${lab}</g>${chip('I · The Hospital')}`;
} });
// ---- render ----
const XF = 0.35; let total = 0; const starts = SH.map((s) => { const a = total; total += s.d; return a; });
const N = Math.round(total * FPS);
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.setContent(`<html><body style="margin:0;width:1920px;height:1080px;overflow:hidden;position:relative;background:#000"><svg id="A" width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;inset:0"></svg><svg id="B" width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;inset:0"></svg></body></html>`);
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
for (let n = 0; n < N; n++) { const g = n / FPS; if (only && !only.some((x) => Math.abs(x - g) < 0.5 / FPS)) continue;
  let i = SH.length - 1; while (i > 0 && g < starts[i]) i--; const t = g - starts[i];
  const a = DEFS + SH[i].draw(t, n); let b = '', op = 0;
  if (i > 0 && t < XF) { b = DEFS + SH[i - 1].draw(SH[i - 1].d - XF + t, n); op = 1 - t / XF; }
  await page.evaluate(([A, B, o]) => { document.getElementById('A').innerHTML = A; const e = document.getElementById('B'); e.innerHTML = B; e.style.opacity = o; }, [a, b.replace(/id="(\w+)"/g, 'id="b_$1"').replace(/url\(#(\w+)\)/g, 'url(#b_$1)'), op]);
  await page.screenshot({ path: `${OUT}f/${String(n).padStart(4, '0')}.png` });
  if (n % 120 === 0) console.log('frame', n, '/', N); }
await browser.close(); console.log('done', N);
