// Playground sequence v2 (style B): proper run cycle (knees, elbows, lean, bob), anticipation + squash on the jump,
// fast cuts (wide tease, eyes, push-off, tracking run, slow-mo snatch, landing, close-up). 30 fps.
import { chromium } from 'playwright';
import fs from 'fs';
import { INK, SK, SKS, L, defs, fin, hand, chip, serif } from './lorelib.mjs';
const OUT = '/tmp/claude-0/-home-user-Ads/39da0d2d-0a28-5f4d-8f2b-387f68a03331/scratchpad/playF_before/';
fs.mkdirSync(OUT + 'f', { recursive: true });
const FPS = 30, f = (n) => (+n).toFixed(1), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const eo = (x) => 1 - Math.pow(1 - clamp(x), 3), lerp = (a, b, k) => a + (b - a) * k, R = Math.PI / 180;
const cam = (z, cx, cy, rot = 0, sx = 0, sy = 0) => `translate(${f(960 + sx)} ${f(540 + sy)}) rotate(${f(rot)}) scale(${z.toFixed(4)}) translate(${f(-cx)} ${f(-cy)})`;
const shadeC = (hex, k) => { const n = parseInt(hex.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k).toString(16).padStart(2, '0')).join(''); };
// one limb segment, cel-shaded: ink outline, fill, darker band on the shadow side
function seg(A, B, wa, wb, col) {
  const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const poly = (k0, k1, w0, w1) => `M ${f(A[0] + nx * w0 * k0)} ${f(A[1] + ny * w0 * k0)} L ${f(B[0] + nx * w1 * k0)} ${f(B[1] + ny * w1 * k0)} L ${f(B[0] + nx * w1 * k1)} ${f(B[1] + ny * w1 * k1)} L ${f(A[0] + nx * w0 * k1)} ${f(A[1] + ny * w0 * k1)} Z`;
  return `<path d="${poly(-0.5, 0.5, wa, wb)}" fill="${col}" ${L}/><path d="${poly(0.12, 0.5, wa, wb)}" fill="${shadeC(col, 0.78)}"/><circle cx="${f(A[0])}" cy="${f(A[1])}" r="${f(wa / 2)}" fill="${col}"/>`;
}
const joint = (P, w, col) => `<circle cx="${f(P[0])}" cy="${f(P[1])}" r="${f(w / 2 + 2.5)}" fill="${INK}"/><circle cx="${f(P[0])}" cy="${f(P[1])}" r="${f(w / 2 - 1)}" fill="${col}"/>`;
const at = (P, ang, len) => [P[0] + Math.sin(ang) * len, P[1] + Math.cos(ang) * len];
// 3/4 head facing d. ex: smug | angry | grin | shock | focus
function head3(x, y, r, d, ex, o = {}) {
  const hair = o.hair || '#4a2e18', hs = shadeC(hair, 0.7);
  let v = `<path d="M ${f(x - d * r * 0.95)} ${f(y - r * 0.1)} C ${f(x - d * r)} ${f(y - r * 1.15)} ${f(x + d * r * 0.9)} ${f(y - r * 1.2)} ${f(x + d * r * 0.98)} ${f(y - r * 0.1)} C ${f(x + d * r * 1.05)} ${f(y + r * 0.55)} ${f(x + d * r * 0.55)} ${f(y + r * 1.02)} ${f(x + d * r * 0.1)} ${f(y + r * 1.02)} C ${f(x - d * r * 0.45)} ${f(y + r * 1.0)} ${f(x - d * r * 0.9)} ${f(y + r * 0.6)} ${f(x - d * r * 0.95)} ${f(y - r * 0.1)} Z" fill="${SK}" ${L}/>`;
  v += `<path d="M ${f(x - d * r * 0.95)} ${f(y - r * 0.1)} C ${f(x - d * r * 0.9)} ${f(y + r * 0.6)} ${f(x - d * r * 0.45)} ${f(y + r * 1.0)} ${f(x + d * r * 0.1)} ${f(y + r * 1.02)} C ${f(x - d * r * 0.3)} ${f(y + r * 0.7)} ${f(x - d * r * 0.5)} ${f(y + r * 0.2)} ${f(x - d * r * 0.4)} ${f(y - r * 0.3)} Z" fill="${SKS}"/>`;
  v += `<ellipse cx="${f(x - d * r * 0.55)}" cy="${f(y + r * 0.12)}" rx="${f(r * 0.17)}" ry="${f(r * 0.26)}" fill="${SKS}" ${L}/>`;
  // hair cap
  if (o.buzz) v += `<path d="M ${f(x - d * r * 1.0)} ${f(y + r * 0.05)} C ${f(x - d * r * 1.05)} ${f(y - r * 1.25)} ${f(x + d * r * 0.95)} ${f(y - r * 1.25)} ${f(x + d * r * 0.95)} ${f(y - r * 0.4)} C ${f(x + d * r * 0.5)} ${f(y - r * 0.62)} ${f(x - d * r * 0.2)} ${f(y - r * 0.6)} ${f(x - d * r * 0.4)} ${f(y - r * 0.1)} Z" fill="${hair}" ${L}/>`;
  else v += `<path d="M ${f(x - d * r * 1.04)} ${f(y + r * 0.2)} C ${f(x - d * r * 1.15)} ${f(y - r * 1.3)} ${f(x + d * r * 1.0)} ${f(y - r * 1.45)} ${f(x + d * r * 1.05)} ${f(y - r * 0.35)} L ${f(x + d * r * 0.7)} ${f(y - r * 0.5)} L ${f(x + d * r * 0.62)} ${f(y - r * 0.28)} L ${f(x + d * r * 0.3)} ${f(y - r * 0.52)} L ${f(x - d * r * 0.05)} ${f(y - r * 0.42)} C ${f(x - d * r * 0.3)} ${f(y - r * 0.3)} ${f(x - d * r * 0.4)} ${f(y - r * 0.05)} ${f(x - d * r * 0.45)} ${f(y + r * 0.2)} Z" fill="${hair}" ${L}/><path d="M ${f(x - d * r * 0.9)} ${f(y - r * 0.6)} C ${f(x - d * r * 0.5)} ${f(y - r * 1.15)} ${f(x + d * r * 0.3)} ${f(y - r * 1.2)} ${f(x + d * r * 0.7)} ${f(y - r * 0.95)}" stroke="${hs}" stroke-width="${f(r * 0.08)}" fill="none" stroke-linecap="round"/>`;
  // eyes (two, the far one smaller), brows, nose, mouth
  const E = [[x + d * r * 0.18, 0.9], [x + d * r * 0.66, 0.7]];
  for (const [ex0, k] of E) { const ey = y - r * 0.05, w = r * 0.17 * k, h = ex === 'angry' || ex === 'focus' ? r * 0.08 : ex === 'shock' ? r * 0.17 : r * 0.12;
    v += `<ellipse cx="${f(ex0)}" cy="${f(ey)}" rx="${f(w)}" ry="${f(h)}" fill="#f4eee4" stroke="${INK}" stroke-width="${f(r * 0.045)}"/><circle cx="${f(ex0 + d * w * 0.3)}" cy="${f(ey + (ex === 'angry' ? h * 0.2 : 0))}" r="${f(Math.min(h, w) * 0.75)}" fill="#3a2414"/>`;
    const by = ey - r * (ex === 'shock' ? 0.36 : 0.22), tilt = ex === 'angry' || ex === 'focus' ? 0.12 : ex === 'smug' ? -0.06 : ex === 'shock' ? -0.08 : 0;
    v += `<path d="M ${f(ex0 - w * 1.2)} ${f(by - d * tilt * r * (d > 0 ? -1 : 1) * 0)} L ${f(ex0 + w * 1.2)} ${f(by + tilt * r * (ex0 === E[0][0] ? 1 : -1) * d)}" stroke="${hs}" stroke-width="${f(r * 0.1)}" stroke-linecap="round"/>`; }
  v += `<path d="M ${f(x + d * r * 0.5)} ${f(y + r * 0.05)} L ${f(x + d * r * 0.62)} ${f(y + r * 0.32)} L ${f(x + d * r * 0.44)} ${f(y + r * 0.36)}" fill="${SK}" ${L}/>`;
  const mx = x + d * r * 0.42, my = y + r * 0.6;
  if (ex === 'grin' || ex === 'smug') v += `<path d="M ${f(mx - r * 0.24)} ${f(my - (ex === 'smug' ? r * 0.06 : 0))} Q ${f(mx)} ${f(my + r * 0.2)} ${f(mx + r * 0.22)} ${f(my - r * 0.08)} ${ex === 'grin' ? `Q ${f(mx)} ${f(my + r * 0.05)} ${f(mx - r * 0.24)} ${f(my)} Z` : ''}" fill="${ex === 'grin' ? '#fff' : 'none'}" ${L}/>`;
  else if (ex === 'shock') v += `<ellipse cx="${f(mx)}" cy="${f(my + r * 0.04)}" rx="${f(r * 0.1)}" ry="${f(r * 0.15)}" fill="#5a1a1a" ${L}/>`;
  else v += `<path d="M ${f(mx - r * 0.2)} ${f(my + r * 0.02)} L ${f(mx + r * 0.2)} ${f(my - r * 0.02)}" ${L} fill="none"/>`;
  if (o.sweat) v += `<path d="M ${f(x - d * r * 0.2)} ${f(y - r * 0.9)} q ${f(-d * r * 0.12)} ${f(r * 0.2)} 0 ${f(r * 0.28)} q ${f(d * r * 0.12)} ${f(-r * 0.08)} 0 ${f(-r * 0.28)} Z" fill="#a8d8f0" ${L}/>`;
  return v;
}
// full figure. P = pose: lean, bob, legs [[thigh, knee],[thigh, knee]] (rad, + = forward), arms [[upper, elbow],..], ex, air
function figure(x, y, s, d, P, o = {}) {
  const top = o.top || '#c84a3a', pants = o.pants || '#2e3c5e', shoe = o.shoe || '#f0ece4';
  const TH = 86 * s, SH = 80 * s, UA = 58 * s, FA = 52 * s, HIP = 110 * s, HR = 64 * s * (o.headK || 1);
  const bob = P.bob || 0, lean = (P.lean || 0) * d;
  const hip = [x, y - TH - SH + 10 * s - bob - (P.crouch || 0) * 40 * s], neck = [hip[0] + Math.sin(lean) * HIP, hip[1] - Math.cos(lean) * HIP];
  const leg = (i) => { const [th, kn] = P.legs[i], K = at(hip, d * th, TH), F = at(K, d * (th - kn), SH); return { K, F }; };
  const arm = (i) => { const [ua, el] = P.arms[i], S = [neck[0] - d * (i ? -20 : 20) * s, neck[1] + 22 * s], E = at(S, d * ua + lean, UA), H = at(E, d * (ua + el) + lean, FA); return { S, E, H }; };
  const drawLeg = (i, far) => { const { K, F } = leg(i), c = far ? shadeC(pants, 0.8) : pants; return seg(hip, K, 50 * s, 42 * s, c) + seg(K, F, 42 * s, 34 * s, c) + joint(K, 42 * s, c) + `<path d="M ${f(F[0] - d * 16 * s)} ${f(F[1] - 10 * s)} L ${f(F[0] + d * 34 * s)} ${f(F[1] - 6 * s)} Q ${f(F[0] + d * 40 * s)} ${f(F[1] + 12 * s)} ${f(F[0] + d * 20 * s)} ${f(F[1] + 14 * s)} L ${f(F[0] - d * 18 * s)} ${f(F[1] + 14 * s)} Z" fill="${far ? '#c8c4bc' : shoe}" ${L}/>`; };
  const drawArm = (i, far) => { const { S, E, H } = arm(i), c = far ? shadeC(top, 0.75) : top; return seg(S, E, 38 * s, 32 * s, c) + seg(E, H, 30 * s, 26 * s, far ? SKS : SK) + joint(E, 32 * s, c) + `<circle cx="${f(H[0])}" cy="${f(H[1])}" r="${f(19 * s)}" fill="${far ? SKS : SK}" ${L}/>`; };
  let v = `<ellipse cx="${f(x + d * 10 * s)}" cy="${f(y + 4)}" rx="${f(90 * s * (1 - clamp(P.air || 0) * 0.5))}" ry="${f(14 * s)}" fill="#000" opacity="${f(0.28 * (1 - clamp(P.air || 0) * 0.6))}"/>`;
  v += drawArm(1, true) + drawLeg(1, true);
  // torso: shirt with cel shadow + stripe option
  const T = (k, w) => [lerp(hip[0], neck[0], k) + Math.cos(lean) * w, lerp(hip[1], neck[1], k) + Math.sin(lean) * w];
  const pts = [T(0, -48 * s), T(0, 48 * s), T(0.85, 66 * s), T(1.02, 40 * s), T(1.02, -40 * s), T(0.85, -66 * s)];
  v += `<path d="M ${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ')} Z" fill="${top}" ${L} />`;
  const sh2 = [T(0, -48 * s * d), T(0, -14 * s * d), T(0.85, -20 * s * d), T(0.85, -66 * s * d)];
  v += `<path d="M ${sh2.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ')} Z" fill="${shadeC(top, 0.78)}"/>`;
  if (o.stripes) for (const k of [0.25, 0.5, 0.75]) { const a = T(k, -48 * s), b = T(k, 48 * s); v += `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${o.stripes}" stroke-width="${f(10 * s)}"/>`; }
  v += `<path d="M ${f(T(0, -48 * s)[0])} ${f(T(0, -48 * s)[1])} L ${f(T(0, 48 * s)[0])} ${f(T(0, 48 * s)[1])} L ${f(T(-0.12, 44 * s)[0])} ${f(T(-0.12, 44 * s)[1])} L ${f(T(-0.12, -44 * s)[0])} ${f(T(-0.12, -44 * s)[1])} Z" fill="${pants}" ${L}/>`;
  v += drawLeg(0, false);
  const hp = [neck[0] + Math.sin(lean) * 52 * s + d * 6 * s, neck[1] - Math.cos(lean) * 52 * s - 6 * s];
  v += `<rect x="${f(neck[0] - 12 * s)}" y="${f(neck[1] - 26 * s)}" width="${f(24 * s)}" height="${f(30 * s)}" fill="${SKS}" ${L}/>`;
  v += head3(hp[0], hp[1], HR, d, P.ex || 'focus', o);
  v += drawArm(0, false);
  return { svg: v, hand: arm(0).H, hand2: arm(1).H, head: hp };
}
// run cycle (p = phase), crouch, jump, land poses
const runPose = (p, ex) => { const c = (q) => ({ th: 0.62 * Math.sin(q), kn: 0.25 + 1.25 * Math.max(0, Math.sin(q + 1.1)) });
  const a = c(p), b = c(p + Math.PI);
  return { lean: 0.26, bob: Math.abs(Math.cos(p)) * 14, legs: [[a.th, a.kn], [b.th, b.kn]], arms: [[-0.9 * Math.sin(p), -1.5], [-0.9 * Math.sin(p + Math.PI), -1.5]], ex }; };
const crouchPose = (k, ex) => ({ lean: 0.35 * k + 0.1, crouch: k, legs: [[0.9 * k, 1.7 * k], [0.4 * k, 1.5 * k]], arms: [[-1.2 * k, -0.6], [-0.9 * k, -0.4]], ex });
const airPose = (k, reach, ex) => ({ lean: 0.1, air: 1, legs: [[0.9 + 0.3 * k, 1.9], [0.2, 1.2]], arms: reach ? [[2.35, 0.0], [-0.6, -1.2]] : [[1.2, -1.2], [-0.9, -1.1]], ex });
const standPose = (ex, arms) => ({ lean: 0, legs: [[0.08, 0.05], [-0.08, 0.05]], arms: arms || [[0.15, -0.3], [-0.15, -0.3]], ex });
// ---------- the schoolyard (style B) ----------
function yard(px = 0) {
  const P = (k, svg) => `<g transform="translate(${f(-px * k)} 0)">${svg}</g>`;
  let v = `<rect x="-2000" y="-600" width="7000" height="2400" fill="#e8b890"/><rect x="-2000" y="-600" width="7000" height="700" fill="#9ab8d8"/><ellipse cx="1300" cy="140" rx="1400" ry="300" fill="#f4d8b0" opacity=".7" filter="url(#soft)"/>`;
  v += P(0.25, Array.from({ length: 6 }, (_, i) => `<path d="M ${i * 700 - 600} 120 C ${i * 700 - 560} 60 ${i * 700 - 420} 40 ${i * 700 - 380} 90 C ${i * 700 - 320} 30 ${i * 700 - 160} 40 ${i * 700 - 150} 120 Z" fill="#f6f0e8" ${L}/>`).join(''));
  // school building
  v += P(0.45, `<rect x="-800" y="150" width="4200" height="420" fill="#b85a3e" ${L}/>` + Array.from({ length: 40 }, (_, i) => `<line x1="-800" y1="${170 + i * 10}" x2="3400" y2="${170 + i * 10}" stroke="#a04a32" stroke-width="2" opacity=".5"/>`).slice(0, 40).join('') + Array.from({ length: 16 }, (_, i) => `<rect x="${-700 + i * 260}" y="220" width="150" height="120" fill="#3a4a5a" ${L}/><rect x="${-700 + i * 260}" y="220" width="150" height="20" fill="#e8e0d0" ${L}/><path d="M ${-690 + i * 260} 248 L ${-640 + i * 260} 248 L ${-690 + i * 260} 320 Z" fill="#fff" opacity=".18"/><rect x="${-700 + i * 260}" y="390" width="150" height="120" fill="#3a4a5a" ${L}/>`).join('') + `<rect x="-800" y="140" width="4200" height="24" fill="#d8ccb8" ${L}/>`);
  // fence + trees
  v += P(0.7, Array.from({ length: 9 }, (_, i) => { const x = -600 + i * 520; return `<rect x="${x + 220}" y="440" width="22" height="160" fill="#5a3e28" ${L}/><circle cx="${x + 231}" cy="410" r="110" fill="#3e6a34" ${L}/><circle cx="${x + 200}" cy="390" r="80" fill="#5a8a44"/><ellipse cx="${x + 180}" cy="360" rx="40" ry="26" fill="#7aaa56"/>`; }).join('') + `<g stroke="#8a929a" stroke-width="3" opacity=".9">${Array.from({ length: 160 }, (_, i) => `<line x1="${-800 + i * 30}" y1="470" x2="${-740 + i * 30}" y2="640"/><line x1="${-740 + i * 30}" y1="470" x2="${-800 + i * 30}" y2="640"/>`).join('')}</g><rect x="-800" y="460" width="5200" height="12" fill="#9aa2aa" ${L}/>` + Array.from({ length: 30 }, (_, i) => `<rect x="${-800 + i * 180}" y="460" width="12" height="190" fill="#9aa2aa" ${L}/>`).join(''));
  // asphalt with court lines, hopscotch
  v += `<rect x="-2000" y="640" width="7000" height="1200" fill="#8a8a92"/><path d="M -2000 640 L 5000 640" stroke="${INK}" stroke-width="5"/>${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 331) % 4000 - 800}" cy="${660 + (i * 97) % 600}" r="${3 + (i % 3)}" fill="#7a7a82"/>`).join('')}`;
  v += `<path d="M -800 980 L 4000 980" stroke="#f0e8d8" stroke-width="10" opacity=".8"/><ellipse cx="2300" cy="980" rx="380" ry="70" fill="none" stroke="#f0e8d8" stroke-width="10" opacity=".8"/>`;
  v += [0, 1, 2, 3, 4].map((i) => `<rect x="${200 + i * 110}" y="${1010}" width="100" height="70" fill="none" stroke="#f0d860" stroke-width="7" opacity=".85" transform="skewX(-20)"/><text x="${235 + i * 110}" y="1062" font-family="Liberation Sans" font-weight="bold" font-size="40" fill="#f0d860" opacity=".85" transform="skewX(-20)">${i + 1}</text>`).join('');
  v += `<rect x="3200" y="200" width="26" height="780" fill="#5a6a7a" ${L}/><rect x="3080" y="190" width="200" height="130" fill="#f4f4f4" ${L}/><ellipse cx="3150" cy="340" rx="60" ry="14" fill="none" stroke="#e8602a" stroke-width="8"/>`;
  return v;
}
const ball = (x, y, r = 34, rot = 0) => `<g transform="rotate(${f(rot)} ${f(x)} ${f(y)})"><circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#e8763a" ${L}/><path d="M ${f(x - r)} ${f(y)} L ${f(x + r)} ${f(y)} M ${f(x)} ${f(y - r)} L ${f(x)} ${f(y + r)} M ${f(x - r * 0.7)} ${f(y - r * 0.7)} Q ${f(x)} ${f(y)} ${f(x - r * 0.7)} ${f(y + r * 0.7)} M ${f(x + r * 0.7)} ${f(y - r * 0.7)} Q ${f(x)} ${f(y)} ${f(x + r * 0.7)} ${f(y + r * 0.7)}" stroke="${INK}" stroke-width="4" fill="none"/><ellipse cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.4)}" rx="${f(r * 0.25)}" ry="${f(r * 0.14)}" fill="#ffb070" opacity=".8"/></g>`;
const puff = (x, y, k, r = 60, dir = 0) => k <= 0 || k >= 1 ? '' : `<g opacity="${f(1 - k * k)}">${[-1.3, -0.6, 0, 0.6, 1.3].map((a, i) => `<circle cx="${f(x + a * r * (0.5 + k * 1.4) - dir * k * r)}" cy="${f(y - Math.abs(Math.cos(i)) * r * 0.6 * k - r * 0.25)}" r="${f(r * (0.45 + k * 0.6) * (1 - Math.abs(a) * 0.18))}" fill="#d8d0c4" ${L}/>`).join('')}</g>`;
const lines = (t, y0, y1, dir = 1) => Array.from({ length: 12 }, (_, i) => { const y = y0 + (y1 - y0) * ((i * 7) % 12) / 11, x = ((i * 397 + t * 3600 * dir) % 2600) - 340; return `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x - dir * (180 + (i % 3) * 80))}" y2="${f(y)}" stroke="#fff" stroke-width="${5 + (i % 2) * 3}" stroke-linecap="round" opacity=".55"/>`; }).join('');
const BULLY = { top: '#4a6a3a', pants: '#3a3030', stripes: '#e8d890', buzz: true, hair: '#2a1a10', headK: 1.05 };
const YOU = { top: '#c84a3a' };
// bully holding the ball up, teasing (tease = 0..1 wobble)
const bully = (x, y, t, got, ex) => { const P = got ? standPose(ex || 'shock', [[0.4, -0.6], [1.6, -0.2]]) : standPose(ex || 'smug', [[0.3, -1.2], [2.2 + 0.18 * Math.max(0, Math.sin(t * 5)), 0.3]]); P.bob = -Math.sin(t * 2.5) * 4; const B = figure(x, y, 1.2, -1, P, BULLY); B.hand = [B.hand2[0], B.hand2[1] - (got ? 0 : Math.abs(Math.sin(t * 5)) * 110)]; return B; };
const ghost = (fn, n = 2) => { let v = ''; for (let i = n; i >= 1; i--) v += `<g opacity="${f(0.18 / i)}">${fn(i).svg}</g>`; return v; };
// ---------- FRONT-VIEW characters (faces fully to camera, like the doctor portrait) ----------
function headFront(x, y, r, ex, o = {}) {
  const hair = o.hair || '#4a2e18', hs = shadeC(hair, 0.68), look = (o.look || 0) * r * 0.06;
  let v = '';
  for (const sd of [-1, 1]) v += `<ellipse cx="${f(x + sd * r * 0.98)}" cy="${f(y + r * 0.12)}" rx="${f(r * 0.17)}" ry="${f(r * 0.25)}" fill="${sd > 0 ? SKS : SK}" ${L}/>`;
  // face: rounder for kids, a soft chin
  v += `<path d="M ${f(x - r * 0.95)} ${f(y - r * 0.15)} C ${f(x - r * 0.98)} ${f(y - r * 1.1)} ${f(x + r * 0.98)} ${f(y - r * 1.1)} ${f(x + r * 0.95)} ${f(y - r * 0.15)} C ${f(x + r * 0.95)} ${f(y + r * 0.6)} ${f(x + r * 0.45)} ${f(y + r * 1.0)} ${f(x)} ${f(y + r * 1.02)} C ${f(x - r * 0.45)} ${f(y + r * 1.0)} ${f(x - r * 0.95)} ${f(y + r * 0.6)} ${f(x - r * 0.95)} ${f(y - r * 0.15)} Z" fill="${SK}" ${L}/>`;
  // cel shadow (light from the left)
  v += `<path d="M ${f(x + r * 0.35)} ${f(y - r * 0.9)} C ${f(x + r * 0.9)} ${f(y - r * 0.75)} ${f(x + r * 0.97)} ${f(y - r * 0.1)} ${f(x + r * 0.93)} ${f(y + r * 0.2)} C ${f(x + r * 0.88)} ${f(y + r * 0.65)} ${f(x + r * 0.4)} ${f(y + r * 0.98)} ${f(x + r * 0.02)} ${f(y + r * 1.0)} C ${f(x + r * 0.45)} ${f(y + r * 0.7)} ${f(x + r * 0.62)} ${f(y + r * 0.2)} ${f(x + r * 0.35)} ${f(y - r * 0.9)} Z" fill="${SKS}"/>`;
  v += `<ellipse cx="${f(x - r * 0.55)}" cy="${f(y - r * 0.35)}" rx="${f(r * 0.18)}" ry="${f(r * 0.1)}" fill="#f8dcbc" opacity=".8"/>`;
  // eyes
  const ey = y - r * 0.02, ew = r * 0.2, eh = ex === 'angry' || ex === 'focus' ? r * 0.1 : ex === 'shock' ? r * 0.21 : r * 0.15;
  for (const sd of [-1, 1]) { const cx = x + sd * r * 0.38;
    v += `<path d="M ${f(cx - ew)} ${f(ey)} Q ${f(cx)} ${f(ey - eh * 1.6)} ${f(cx + ew)} ${f(ey)} Q ${f(cx)} ${f(ey + eh * 1.1)} ${f(cx - ew)} ${f(ey)} Z" fill="#f6f0e6" stroke="${INK}" stroke-width="${f(r * 0.05)}"/>`;
    const pr = ex === 'shock' ? r * 0.08 : r * 0.1; v += `<circle cx="${f(cx + look)}" cy="${f(ey - eh * 0.15)}" r="${f(pr)}" fill="${o.iris || '#5a3a1e'}"/><circle cx="${f(cx + look)}" cy="${f(ey - eh * 0.15)}" r="${f(pr * 0.5)}" fill="${INK}"/><circle cx="${f(cx + look - pr * 0.35)}" cy="${f(ey - eh * 0.15 - pr * 0.4)}" r="${f(pr * 0.28)}" fill="#fff"/>`;
    v += `<path d="M ${f(cx - ew * 1.05)} ${f(ey - eh * 0.2)} Q ${f(cx)} ${f(ey - eh * 1.7)} ${f(cx + ew * 1.05)} ${f(ey - eh * 0.2)}" fill="none" stroke="${INK}" stroke-width="${f(r * 0.075)}" stroke-linecap="round"/>`;
    // brows
    const by = ey - r * (ex === 'shock' ? 0.42 : 0.3), inner = ex === 'angry' || ex === 'focus' ? r * 0.1 : ex === 'shock' ? -r * 0.06 : ex === 'smug' ? (sd < 0 ? r * 0.06 : -r * 0.04) : 0;
    v += `<path d="M ${f(cx - sd * ew * 1.2)} ${f(by + inner)} L ${f(cx + sd * ew * 1.1)} ${f(by - inner * 0.3)} L ${f(cx + sd * ew * 1.1)} ${f(by - inner * 0.3 - r * 0.09)} L ${f(cx - sd * ew * 1.2)} ${f(by + inner - r * 0.07)} Z" fill="${hs}" stroke="${INK}" stroke-width="${f(r * 0.03)}" stroke-linejoin="round"/>`; }
  // nose
  v += `<path d="M ${f(x + r * 0.02)} ${f(y + r * 0.05)} L ${f(x + r * 0.1)} ${f(y + r * 0.32)} Q ${f(x + r * 0.02)} ${f(y + r * 0.4)} ${f(x - r * 0.1)} ${f(y + r * 0.34)}" fill="none" stroke="${INK}" stroke-width="${f(r * 0.045)}" stroke-linecap="round"/><path d="M ${f(x + r * 0.02)} ${f(y + r * 0.05)} L ${f(x + r * 0.1)} ${f(y + r * 0.32)} L ${f(x + r * 0.16)} ${f(y + r * 0.2)} Z" fill="${SKS}"/>`;
  // mouth
  const my = y + r * 0.6;
  if (ex === 'grin') v += `<path d="M ${f(x - r * 0.32)} ${f(my - r * 0.06)} Q ${f(x)} ${f(my + r * 0.3)} ${f(x + r * 0.32)} ${f(my - r * 0.06)} Q ${f(x)} ${f(my + r * 0.04)} ${f(x - r * 0.32)} ${f(my - r * 0.06)} Z" fill="#fff" ${L}/>`;
  else if (ex === 'smug') v += `<path d="M ${f(x - r * 0.22)} ${f(my + r * 0.02)} Q ${f(x + r * 0.05)} ${f(my + r * 0.1)} ${f(x + r * 0.28)} ${f(my - r * 0.12)}" fill="none" ${L}/>`;
  else if (ex === 'shock') v += `<ellipse cx="${f(x)}" cy="${f(my + r * 0.04)}" rx="${f(r * 0.13)}" ry="${f(r * 0.19)}" fill="#5a1a1a" ${L}/>`;
  else v += `<path d="M ${f(x - r * 0.22)} ${f(my + r * 0.04)} Q ${f(x)} ${f(my - r * 0.04)} ${f(x + r * 0.22)} ${f(my + r * 0.04)}" fill="none" ${L}/>`;
  // hair: cap + fringe locks
  if (o.buzz) v += `<path d="M ${f(x - r * 0.97)} ${f(y - r * 0.1)} C ${f(x - r * 1.05)} ${f(y - r * 1.25)} ${f(x + r * 1.05)} ${f(y - r * 1.25)} ${f(x + r * 0.97)} ${f(y - r * 0.1)} C ${f(x + r * 0.9)} ${f(y - r * 0.5)} ${f(x + r * 0.5)} ${f(y - r * 0.62)} ${f(x)} ${f(y - r * 0.62)} C ${f(x - r * 0.5)} ${f(y - r * 0.62)} ${f(x - r * 0.9)} ${f(y - r * 0.5)} ${f(x - r * 0.97)} ${f(y - r * 0.1)} Z" fill="${hair}" ${L}/>`;
  else { v += `<path d="M ${f(x - r * 1.02)} ${f(y + r * 0.05)} C ${f(x - r * 1.15)} ${f(y - r * 1.4)} ${f(x + r * 1.15)} ${f(y - r * 1.4)} ${f(x + r * 1.02)} ${f(y + r * 0.05)} L ${f(x + r * 0.88)} ${f(y - r * 0.35)} L ${f(x + r * 0.62)} ${f(y - r * 0.4)} L ${f(x + r * 0.5)} ${f(y - r * 0.26)} L ${f(x + r * 0.28)} ${f(y - r * 0.5)} L ${f(x + r * 0.02)} ${f(y - r * 0.36)} L ${f(x - r * 0.22)} ${f(y - r * 0.55)} L ${f(x - r * 0.42)} ${f(y - r * 0.32)} L ${f(x - r * 0.65)} ${f(y - r * 0.48)} L ${f(x - r * 0.86)} ${f(y - r * 0.3)} Z" fill="${hair}" ${L}/>`;
    v += `<path d="M ${f(x + r * 0.2)} ${f(y - r * 1.02)} C ${f(x + r * 0.8)} ${f(y - r * 0.95)} ${f(x + r * 1.05)} ${f(y - r * 0.5)} ${f(x + r * 1.0)} ${f(y - r * 0.05)} L ${f(x + r * 0.88)} ${f(y - r * 0.35)} L ${f(x + r * 0.62)} ${f(y - r * 0.4)} Z" fill="${hs}"/><path d="M ${f(x - r * 0.6)} ${f(y - r * 0.85)} Q ${f(x - r * 0.2)} ${f(y - r * 1.05)} ${f(x + r * 0.25)} ${f(y - r * 0.95)}" stroke="${shadeC(hair, 1.35)}" stroke-width="${f(r * 0.07)}" fill="none" stroke-linecap="round"/>`; }
  if (o.sweat) v += `<path d="M ${f(x + r * 0.8)} ${f(y - r * 0.7)} q ${f(-r * 0.12)} ${f(r * 0.2)} 0 ${f(r * 0.28)} q ${f(r * 0.12)} ${f(-r * 0.08)} 0 ${f(-r * 0.28)} Z" fill="#a8d8f0" ${L}/>`;
  return v;
}
// front body. P: { arms: [[a1,a2] left, [a1,a2] right] (rad from down, + = outward), lift: [l,r] 0..1 knee lift, crouch, bob, tilt (rad), ex }
function front(x, y, s, P, o = {}) {
  const top = o.top || '#c84a3a', pants = o.pants || '#2e3c5e', shoe = o.shoe || '#f0ece4', HR = 70 * s * (o.headK || 1);
  const bob = P.bob || 0, cr = P.crouch || 0, tilt = P.tilt || 0, lift = P.lift || [0, 0];
  const hipY = y - 200 * s + cr * 60 * s - bob, shY = hipY - 140 * s, hx = x;
  let v = `<ellipse cx="${f(x)}" cy="${f(y + 6)}" rx="${f(100 * s * (1 - clamp(P.air || 0) * 0.5))}" ry="${f(18 * s)}" fill="#000" opacity="${f(0.3 * (1 - clamp(P.air || 0) * 0.6))}"/>`;
  v += `<g transform="rotate(${f(tilt / R)} ${f(x)} ${f(y)})">`;
  // legs (front view): a lifted leg = knee up toward camera, foot shorter and bigger
  const leg = (sd, l) => { const H = [hx + sd * 30 * s, hipY + 6 * s], K = [hx + sd * (34 + cr * 30) * s, hipY + (98 - l * 92 + cr * -20) * s], F = [hx + sd * (30 + cr * 26) * s, y - l * 80 * s - (P.air ? 30 * s : 0)], w = (1 + l * 0.18);
    return seg(H, K, 54 * s * w, 46 * s * w, pants) + seg(K, F, 46 * s * w, 38 * s * w, pants) + joint(K, 46 * s * w, pants) + `<path d="M ${f(F[0] - 30 * s * w)} ${f(F[1] - 4 * s)} Q ${f(F[0] - 32 * s * w)} ${f(F[1] + 18 * s * w)} ${f(F[0])} ${f(F[1] + 20 * s * w)} Q ${f(F[0] + 32 * s * w)} ${f(F[1] + 18 * s * w)} ${f(F[0] + 30 * s * w)} ${f(F[1] - 4 * s)} Z" fill="${shoe}" ${L}/><path d="M ${f(F[0] - 28 * s * w)} ${f(F[1] + 10 * s * w)} L ${f(F[0] + 28 * s * w)} ${f(F[1] + 10 * s * w)}" stroke="#c8c0b4" stroke-width="${f(5 * s)}"/>`; };
  // draw the higher-lifted leg last (it is closer)
  v += lift[0] > lift[1] ? leg(1, lift[1]) + leg(-1, lift[0]) : leg(-1, lift[0]) + leg(1, lift[1]);
  // torso
  const T = [[hx - 52 * s, hipY + 14 * s], [hx + 52 * s, hipY + 14 * s], [hx + 70 * s, shY + 20 * s], [hx + 46 * s, shY], [hx - 46 * s, shY], [hx - 70 * s, shY + 20 * s]];
  v += `<path d="M ${T.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ')} Z" fill="${top}" ${L}/><path d="M ${f(hx + 22 * s)} ${f(hipY + 14 * s)} L ${f(hx + 52 * s)} ${f(hipY + 14 * s)} L ${f(hx + 70 * s)} ${f(shY + 20 * s)} L ${f(hx + 46 * s)} ${f(shY)} L ${f(hx + 30 * s)} ${f(shY + 30 * s)} Z" fill="${shadeC(top, 0.76)}"/>`;
  if (o.stripes) for (const k of [0.3, 0.55, 0.8]) { const yy = lerp(hipY, shY, k); v += `<path d="M ${f(hx - 54 * s - k * 14 * s)} ${f(yy)} L ${f(hx + 54 * s + k * 14 * s)} ${f(yy)}" stroke="${o.stripes}" stroke-width="${f(12 * s)}"/>`; }
  v += `<path d="M ${f(hx - 52 * s)} ${f(hipY + 14 * s)} L ${f(hx + 52 * s)} ${f(hipY + 14 * s)} L ${f(hx + 52 * s)} ${f(hipY - 4 * s)} L ${f(hx - 52 * s)} ${f(hipY - 4 * s)} Z" fill="${pants}" ${L}/>`;
  v += `<path d="M ${f(hx - 22 * s)} ${f(shY)} Q ${f(hx)} ${f(shY + 26 * s)} ${f(hx + 22 * s)} ${f(shY)}" fill="${SKS}" ${L}/>`;
  // arms
  const arm = (sd, a) => { const S = [hx + sd * 62 * s, shY + 22 * s], E = [S[0] + sd * Math.sin(a[0]) * 66 * s, S[1] + Math.cos(a[0]) * 66 * s], Hn = [E[0] + sd * Math.sin(a[0] + a[1]) * 58 * s, E[1] + Math.cos(a[0] + a[1]) * 58 * s];
    return { svg: seg(S, E, 40 * s, 34 * s, sd > 0 ? shadeC(top, 0.85) : top) + seg(E, Hn, 30 * s, 26 * s, sd > 0 ? SKS : SK) + joint(E, 34 * s, top) + `<circle cx="${f(Hn[0])}" cy="${f(Hn[1])}" r="${f(20 * s)}" fill="${sd > 0 ? SKS : SK}" ${L}/>`, H: Hn }; };
  const AL = arm(-1, P.arms[0]), AR = arm(1, P.arms[1]);
  const hy = shY - HR * 0.92;
  v += `<rect x="${f(hx - 16 * s)}" y="${f(shY - 22 * s)}" width="${f(32 * s)}" height="${f(30 * s)}" fill="${SKS}" ${L}/>`;
  const armsUp = P.arms[0][0] > 1.6 || P.arms[1][0] > 1.6;
  if (armsUp) v += headFront(hx, hy, HR, P.ex || 'focus', o) + AL.svg + AR.svg; else v += AL.svg + AR.svg + headFront(hx, hy, HR, P.ex || 'focus', o);
  v += '</g>';
  const rot = (p) => { const c = Math.cos(tilt), sn = Math.sin(tilt), dx = p[0] - x, dy = p[1] - y; return [x + dx * c - dy * sn, y + dx * sn + dy * c]; };
  return { svg: v, hL: rot(AL.H), hR: rot(AR.H), head: rot([hx, hy]) };
}
const stand = (ex, arms) => ({ arms: arms || [[0.18, -0.15], [0.18, -0.15]], ex });
const runF = (p, ex) => ({ arms: [[0.3 + 1.0 * Math.max(0, Math.sin(p)), -2.2 * Math.max(0.35, Math.sin(p))], [0.3 + 1.0 * Math.max(0, -Math.sin(p)), -2.2 * Math.max(0.35, -Math.sin(p))]], lift: [Math.max(0, -Math.sin(p)), Math.max(0, Math.sin(p))], bob: Math.abs(Math.cos(p)) * 14, tilt: Math.sin(p) * 0.04, ex });
const BUL = { top: '#4a6a3a', pants: '#3a3030', stripes: '#e8d890', buzz: true, hair: '#2a1a10', headK: 1.0 };
const KID = { top: '#c84a3a' };
// the bully, facing camera, tossing the ball with his right hand (screen right)
const bullyF = (x, y, t, got, ex, sweat) => { const toss = got ? 0 : Math.abs(Math.sin(t * 5)); const B = front(x, y, 1.25, stand(ex || (got ? 'shock' : 'smug'), got ? [[0.5, -1.4], [0.5, -1.4]] : [[2.3, 0.2], [0.25, -0.2]]), { ...BUL, sweat }); B.ball = [B.hL[0], B.hL[1] - 40 - toss * 110]; return B; };
const SH = [];
// c1 wide: the tease (both facing camera)
SH.push({ d: 1.5, draw(t) { const B = bullyF(1250, 880, t, false), Y = front(620, 900, 1.0, stand('angry', [[0.15, -0.4], [0.15, -0.4]]), { ...KID, look: 0.8 });
  const v = yard(0) + B.svg + ball(B.ball[0], B.ball[1], 36, t * 200) + Y.svg;
  return { svg: `<g transform="${cam(1.0 + 0.05 * t, 960, 600)}">${v}${t > 0.3 ? hand(1380, 330, 'THE BULLY', 1520, 360, 1340, 450) : ''}</g>`, title: t < 1.3 ? 'FIVE YEARS LATER' : '' }; } });
// c2 close-up, frontal: your eyes narrow
SH.push({ d: 0.8, draw(t) { const Y = front(620, 900, 1.0, stand(t > 0.3 ? 'angry' : 'focus'), { ...KID, look: t > 0.3 ? 0 : 0.8 });
  return { svg: `<g transform="${cam(3.4 + 0.5 * eo(t / 0.8), Y.head[0], Y.head[1] + 8)}">${yard(0)}${Y.svg}</g>` }; } });
// c3 the charge: running straight at the camera, growing, speed lines from the centre
SH.push({ d: 1.4, draw(t) { const k = eo(t / 1.4), s = 0.55 + 0.85 * k, y = 760 + 300 * k, p = t * 16;
  const Y = front(960, y, s, runF(p, 'angry'), KID);
  let rad = ''; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 + 0.3, r0 = 420 + ((t * 1400 + i * 97) % 500); rad += `<line x1="${f(960 + Math.cos(a) * r0)}" y1="${f(540 + Math.sin(a) * r0 * 0.6)}" x2="${f(960 + Math.cos(a) * (r0 + 160))}" y2="${f(540 + Math.sin(a) * (r0 + 160) * 0.6)}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".5"/>`; }
  for (let i = 0; i < 3; i++) Y.svg = puff(960 + (i - 1) * 60 * s, y - 4, ((t * 3 + i * 0.33) % 1), 22 * s) + Y.svg;
  const sh = Math.sin(p) * 4 * k;
  return { svg: `<g transform="${cam(1.0, 960, 560, 0, sh, Math.abs(sh))}">${yard(0)}${Y.svg}</g>${rad}` }; } });
// c4 reverse: the bully sees you coming
SH.push({ d: 0.8, draw(t) { const B = bullyF(960, 900, t + 2, false, t > 0.25 ? 'shock' : 'smug', t > 0.4);
  return { svg: `<g transform="${cam(2.1 + 0.4 * eo(t / 0.8), 960, B.head[1] + 60)}">${yard(200)}${B.svg}${ball(B.ball[0], B.ball[1], 36, t * 200)}</g>` }; } });
// c5 the leap: you fly in from the left, arms up, and your hand meets the ball at the top (slow-mo)
SH.push({ d: 1.25, draw(t) { const u = t < 0.12 ? t / 0.12 * 0.08 : 0.08 + 0.72 * sm((t - 0.12) / 1.13), bx = 1340;
  const got = u > 0.5, B = bullyF(bx, 880, 0, got, got ? 'shock' : 'smug', got);
  const PA = { arms: [[2.7, 0.1], [2.7, 0.1]], lift: [0.9, 0.7], air: 1, ex: 'angry', tilt: 0 };
  const probe = front(0, 900, 0.95, PA, KID), dx = probe.hR[0], dy = probe.hR[1] - 900;
  const target = front(0, 0, 1, stand('smug'), KID) && bullyF(bx, 880, 0, false).ball;
  const midX = target[0] - dx - 20, apexY = target[1] - dy + 30, air = clamp((u - 0.08) / 0.84);
  const jx = midX + (u < 0.5 ? (u - 0.5) * 760 : -(u - 0.5) * 420), jy = 900 - Math.sin(Math.PI * air) / Math.sin(Math.PI * (0.42 / 0.84)) * (900 - apexY);
  const P = u < 0.08 ? { ...stand('angry', [[0.4, -0.6], [0.4, -0.6]]), crouch: u / 0.08 } : { ...PA, arms: got ? [[0.6, -2.0], [2.6, 0.2]] : PA.arms, ex: got ? 'grin' : 'angry', tilt: (u - 0.5) * 0.4 };
  const Y = front(jx, jy, 0.95, P, KID);
  const q = clamp((u - 0.47) / 0.06), bp = [lerp(target[0], Y.hR[0], q), lerp(target[1], Y.hR[1] - 10, q)];
  let v = yard(200) + B.svg + (air > 0 ? [2, 1].map((i) => `<g opacity="${f(0.16 / i)}">${front(jx - i * 44, jy + i * 30 * Math.cos(Math.PI * air), 0.95, P, KID).svg}</g>`).join('') : '') + Y.svg + ball(got ? Y.hR[0] : bp[0], got ? Y.hR[1] - 10 : bp[1], 36, t * 300);
  if (u > 0.5 && u < 0.6) v += `<path transform="translate(${f(Y.hR[0] + 70)} ${f(Y.hR[1] - 70)}) scale(.6) translate(${f(-Y.hR[0])} ${f(-Y.hR[1])})" d="M ${f(Y.hR[0])} ${f(Y.hR[1] - 110)} l 22 64 l 64 -12 l -42 50 l 32 60 l -64 -28 l -44 54 l 0 -70 l -64 -26 l 68 -20 Z" fill="#ffd23f" ${L}/>`;
  v += puff(midX - 380, 906, u / 0.3, 46);
  const z = 1.05 + 0.2 * Math.sin(Math.PI * air);
  return { svg: `<g transform="${cam(z, lerp(midX - 120, midX + 120, u), lerp(640, 500, Math.sin(Math.PI * air)), -3 * Math.sin(Math.PI * u))}">${v}</g>${u > 0.5 && u < 0.54 ? `<rect width="1920" height="1080" fill="#fff8e0" opacity=".55"/>` : ''}` }; } });
// c6 landing in the foreground, facing camera, ball under the arm; the bully frozen behind
SH.push({ d: 1.2, draw(t) { const B = bullyF(1080, 820, 3, true, 'shock', true);
  const P = t < 0.25 ? { ...stand('grin', [[0.6, -1.6], [0.5, -0.4]]), crouch: 0.8 * (1 - t / 0.25) } : stand('grin', [[0.7, -2.0], [0.2, -0.3]]);
  const Y = front(700, 1000, 1.15, P, KID), shake = t < 0.3 ? Math.sin(t * 80) * 14 * (1 - t / 0.3) : 0;
  const v = yard(300) + B.svg + Y.svg + ball(Y.hL[0] + 30, Y.hL[1] - 10, 40, 0) + puff(700, 1004, t / 0.5, 50);
  return { svg: `<g transform="${cam(1.15, 900, 620, 0, shake, shake * 0.5)}">${v}</g>` }; } });
// c7 close-up, frontal: MINE.
SH.push({ d: 1.5, draw(t) { const Y = front(1500, 1000, 1.15, stand('grin', [[0.7, -2.0], [0.2, -0.3]]), KID);
  const txt = t > 0.25 ? `<g transform="translate(520 380) rotate(-4) scale(${f(0.8 + 0.2 * eo((t - 0.25) / 0.2))})"><text x="0" y="0" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="140" fill="#fff" stroke="#000" stroke-width="10" paint-order="stroke">MINE.</text></g>` : '';
  return { svg: `<g transform="${cam(2.3 + 0.2 * t, Y.head[0] - 60, Y.head[1] + 70)}">${yard(300)}${Y.svg}${ball(Y.hL[0] + 30, Y.hL[1] - 10, 40, 0)}</g>${txt}` }; } });
// ---------- render ----------
let total = 0; const starts = SH.map((s) => { const a = total; total += s.d; return a; }); const N = Math.round(total * FPS);
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.setContent(`<html><body style="margin:0;background:#000"><svg id="A" width="1920" height="1080" viewBox="0 0 1920 1080"></svg></body></html>`);
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
for (let n = 0; n < N; n++) { const g = n / FPS; if (only && !only.includes(n)) continue;
  let i = SH.length - 1; while (i > 0 && g < starts[i]) i--; const t = g - starts[i]; const r = SH[i].draw(t);
  const s = defs + r.svg + fin() + chip('II · The Playground') + (r.title ? serif(80, 170, r.title, 64) : '');
  await page.evaluate((S) => { document.getElementById('A').innerHTML = S; }, s);
  await page.screenshot({ path: `${OUT}f/${String(n).padStart(4, '0')}.png` }); }
await browser.close(); console.log('done', N, 'frames,', total.toFixed(1), 's');
