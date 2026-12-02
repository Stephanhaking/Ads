// Reusable SVG components. Every colour comes from palette.M, every stroke from lines, every shade from light.KEY.
import { f, clamp, lerp, uid, def, px, CTX } from './util.mjs';
import { M } from '../style/palette.mjs';
import { SIL, PART, OUT, DETAIL, partLine, detailLine, NONSCALE } from '../style/lines.mjs';
import { AXIS, KEY, AWAY, GROUND } from '../style/light.mjs';

// ---------- static defs (built once): cel gradients for every material, shadows, textures ----------
export function staticDefs(tex) {
  const g = (id, stops) => `<linearGradient id="${id}" x1="${AXIS.x1}" y1="${AXIS.y1}" x2="${AXIS.x2}" y2="${AXIS.y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  let s = '';
  for (const [k, m] of Object.entries(M)) { if (!m || !m.base) continue;
    s += g(`cel_${k}`, [[0, m.base], [0.64, m.base], [0.64, m.shadow], [1, m.shadow]]); // cloth & objects: hard edge
    s += g(`soft_${k}`, [[0, m.highlight], [0.16, m.base], [0.6, m.base], [0.72, m.shadow], [1, m.shadow]]); // skin: 8–12 px soft edge
    s += g(`shine_${k}`, [[0, m.highlight], [0.2, m.highlight], [0.26, m.base], [0.64, m.base], [0.64, m.shadow], [1, m.shadow]]); // hair, ball
  }
  s += `<radialGradient id="contact"><stop offset="0" stop-color="#3a2418" stop-opacity=".45"/><stop offset=".6" stop-color="#3a2418" stop-opacity=".2"/><stop offset="1" stop-color="#3a2418" stop-opacity="0"/></radialGradient>`;
  s += `<radialGradient id="blush"><stop offset="0" stop-color="#ec7c6c" stop-opacity=".35"/><stop offset="1" stop-color="#ec7c6c" stop-opacity="0"/></radialGradient>`;
  s += `<filter id="softedge" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>`;
  s += `<filter id="castblur" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>`;
  s += `<filter id="farblur" x="-2%" y="-2%" width="104%" height="104%"><feGaussianBlur stdDeviation="0.7"/></filter>`;
  s += `<filter id="fgblur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.2"/></filter>`;
  s += `<pattern id="paint" width="512" height="512" patternUnits="userSpaceOnUse"><image href="${tex.paint}" width="512" height="512"/></pattern>`;
  s += `<pattern id="grain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${tex.grain}" width="256" height="256"/></pattern>`;
  return s;
}
// cel fill in USER space over a given box, so several shapes (a shirt and its stripes) share one terminator line
export const celBox = (m, x0, y0, x1, y1, stop = 0.64, softEdge = false) => { const id = uid('cb'), mm = M[m];
  const st = softEdge ? `<stop offset="0" stop-color="${mm.highlight}"/><stop offset=".16" stop-color="${mm.base}"/><stop offset="${stop - 0.05}" stop-color="${mm.base}"/><stop offset="${stop + 0.07}" stop-color="${mm.shadow}"/><stop offset="1" stop-color="${mm.shadow}"/>` : `<stop offset="0" stop-color="${mm.base}"/><stop offset="${stop}" stop-color="${mm.base}"/><stop offset="${stop}" stop-color="${mm.shadow}"/><stop offset="1" stop-color="${mm.shadow}"/>`;
  def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(lerp(x0, x1, AXIS.x1))}" y1="${f(lerp(y0, y1, AXIS.y1))}" x2="${f(lerp(x0, x1, AXIS.x2))}" y2="${f(lerp(y0, y1, AXIS.y2))}">${st}</linearGradient>`);
  return `url(#${id})`; };
export const cel = (m) => `url(#cel_${m})`, soft = (m) => `url(#soft_${m})`, shine = (m) => `url(#shine_${m})`;
const P = (pts) => pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ');

// ---------- shapes ----------
// tapered capsule A->B (widths wa, wb) with round ends, as a closed path
export function capsule(A, B, wa, wb) {
  const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, ra = wa / 2, rb = wb / 2;
  return `M ${f(A[0] + nx * ra)} ${f(A[1] + ny * ra)} L ${f(B[0] + nx * rb)} ${f(B[1] + ny * rb)} A ${f(rb)} ${f(rb)} 0 0 0 ${f(B[0] - nx * rb)} ${f(B[1] - ny * rb)} L ${f(A[0] - nx * ra)} ${f(A[1] - ny * ra)} A ${f(ra)} ${f(ra)} 0 0 0 ${f(A[0] + nx * ra)} ${f(A[1] + ny * ra)} Z`;
}
// a limb chain: pass 1 = outline strokes (+ heavier underlay on the shadow side), pass 2 = cel fills -> seamless joints
export function limb(segs) { // segs: [{A,B,wa,wb,mat,soft}]
  // pass 1: outline strokes (+ heavier underlay on the shadow side); pass 2: flat base fills; pass 3: per material,
  // a form shadow = the same capsules pushed away from the key light, clipped to that material -> a crescent on the
  // shadow side that follows the limb through every joint (no seams). Skin gets a softened edge.
  const ul = `translate(${f(px(AWAY.x * 1.1))} ${f(px(AWAY.y * 1.1))})`;
  let ink = '', fill = ''; const groups = {};
  for (const q of segs) { const d = capsule(q.A, q.B, q.wa, q.wb);
    ink += `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="7" ${NONSCALE}/><path transform="${ul}" d="${d}" fill="none" stroke="${OUT}" stroke-width="7" ${NONSCALE}/>`;
    fill += `<path d="${d}" fill="${M[q.mat].base}"/>`; (groups[q.mat] = groups[q.mat] || []).push({ d, q }); }
  for (const [m, list] of Object.entries(groups)) { const w = list.reduce((a, g) => a + (g.q.wa + g.q.wb) / 2, 0) / list.length, dd = w * 0.42, sf = list.some((g) => g.q.soft);
    const sh = list.map((g) => `<path transform="translate(${f(w * 0.56)} ${f(w * 0.1)})" d="${g.d}" fill="${M[m].shadow}"/>`).join('');
    const hl = list.map((g) => `<path transform="translate(${f(-AWAY.x * w * 0.62)} ${f(-AWAY.y * w * 0.2)})" d="${g.d}" fill="${M[m].highlight}"/>`).join('');
    fill += clipTo(list.map((g) => g.d).join(' '), `<g${sf ? ' filter="url(#softedge)"' : ''}>${sh}</g><g opacity=".5">${sh ? '' : ''}</g>`) + (sf ? '' : clipTo(list.map((g) => g.d).join(' '), `<g opacity=".0">${hl}</g>`)); }
  return { ink, fill, svg: ink + fill };
}
// closed character shape: silhouette line, heavier on the shadow side, cel fill
export function shape(d, mat, o = {}) {
  const fill = o.fill || (o.soft ? soft(mat) : o.shine ? shine(mat) : cel(mat)), line = o.line === 'part' ? PART : o.line === 'none' ? '' : SIL;
  const under = o.line === 'none' || o.noUnder ? '' : `<path transform="translate(${f(px(AWAY.x * 1.1))} ${f(px(AWAY.y * 1.1))})" d="${d}" fill="${OUT}"/>`;
  return `${under}<path d="${d}" fill="${fill}" ${line}/>`;
}
// tapered filled line along a quadratic curve p0-p1-p2: widths w0 (start), wm (middle), w2 (end)
export function tapered(p0, p1, p2, w0, wm, w2, col = OUT) {
  const N = 12, L = [], R = [];
  for (let i = 0; i <= N; i++) { const t = i / N, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
    const x = a * p0[0] + b * p1[0] + c * p2[0], y = a * p0[1] + b * p1[1] + c * p2[1];
    const tx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), ty = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]), tl = Math.hypot(tx, ty) || 1;
    const w = (t < 0.5 ? lerp(w0, wm, t * 2) : lerp(wm, w2, (t - 0.5) * 2)) / 2; L.push([x - ty / tl * w, y + tx / tl * w]); R.push([x + ty / tl * w, y - tx / tl * w]); }
  return `<path d="M ${P(L)} L ${P(R.reverse())} Z" fill="${col}"/>`;
}
// clip any content to a path
export function clipTo(d, content) { const id = uid('c'); def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); return `<g clip-path="url(#${id})">${content}</g>`; }
// soft cast shadow of part B onto part A: the caster shape shifted away from the light, clipped to the receiver
export function castOnto(receiverD, casterD, dist, col, op = 0.55) {
  return clipTo(receiverD, `<path transform="translate(${f(AWAY.x * dist)} ${f(AWAY.y * dist)})" d="${casterD}" fill="${col}" opacity="${op}"/>`);
}

// ---------- shadows ----------
// contact shadow under anything grounded; shrinks and fades with height above ground (air 0..1)
export const contactShadow = (x, y, w, air = 0) => { const k = 1 - clamp(air) * 0.55;
  return `<ellipse cx="${f(x + GROUND.x * w * 0.1)}" cy="${f(y)}" rx="${f(w * 0.5 * k)}" ry="${f(w * 0.09 * k)}" fill="url(#contact)" opacity="${f(1 - clamp(air) * 0.5)}"/>`; };
// ground cast shadow of an upright object of height h, base centre (x,y), base width w
export const groundShadow = (x, y, w, h, op = 0.3) => { const lx = GROUND.x * h * 0.55, ly = GROUND.y * h * 0.55 + h * 0.08;
  return `<path d="M ${f(x - w / 2)} ${f(y)} L ${f(x + w / 2)} ${f(y)} L ${f(x + w / 2 + lx)} ${f(y + ly)} L ${f(x - w / 2 + lx)} ${f(y + ly)} Z" fill="#4a3022" opacity="${op}" filter="url(#castblur)" style="mix-blend-mode:multiply"/>`; };

// ---------- face parts ----------
// Eye: sclera, iris + pupil clipped to the sclera, eyelid (blink) clipped too, lid line; the catch-light sits
// upper-left in screen space for every character (counter-rotated if the head tilts)
export function eye(cx, cy, w, h, o = {}) {
  const look = o.look || [0, 0], bl = clamp(o.blink || 0), sq = o.squint || 0, iris = o.iris || 'irisBrown', tilt = o.tilt || 0;
  const top = cy - h * (1 - sq * 0.55), bot = cy + h * 0.72, d = `M ${f(cx - w)} ${f(cy)} Q ${f(cx - w * 0.2)} ${f(top - h * 0.55)} ${f(cx + w)} ${f(cy - h * 0.12)} Q ${f(cx + w * 0.1)} ${f(bot)} ${f(cx - w)} ${f(cy)} Z`;
  const ir = Math.min(w * 0.55, h * 0.95) * (o.irisK || 1), ix = cx + look[0] * w * 0.35, iy = cy + look[1] * h * 0.25 - h * 0.05;
  const lidY = lerp(top - h * 0.6, bot + 2, bl);
  let inner = `<path d="${d}" fill="${M.sclera.base}"/><path d="M ${f(cx - w)} ${f(cy)} Q ${f(cx - w * 0.2)} ${f(top - h * 0.55)} ${f(cx + w)} ${f(cy - h * 0.12)} L ${f(cx + w)} ${f(cy + h * 0.1)} Q ${f(cx)} ${f(top + h * 0.2)} ${f(cx - w)} ${f(cy + h * 0.2)} Z" fill="${M.sclera.shadow}" opacity=".55"/>`;
  inner += `<circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="${cel(iris)}"/><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir * 0.5)}" fill="${OUT}"/>`;
  inner += `<g transform="rotate(${f(-tilt * 57.3)} ${f(cx)} ${f(cy)})"><circle cx="${f(ix - ir * 0.38)}" cy="${f(iy - ir * 0.4)}" r="${f(ir * 0.3)}" fill="#fff"/></g>`;
  inner += `<path d="M ${f(cx - w * 1.2)} ${f(top - h * 2)} L ${f(cx + w * 1.2)} ${f(top - h * 2)} L ${f(cx + w * 1.2)} ${f(lidY)} Q ${f(cx)} ${f(lidY + h * 0.35 * (1 - bl))} ${f(cx - w * 1.2)} ${f(lidY)} Z" fill="${soft(o.skin || 'skin')}"/>`;
  let v = clipTo(d, inner);
  // upper lid line (part weight) + lashes corner, faint lower lid (detail)
  v += `<path d="M ${f(cx - w * 1.05)} ${f(lerp(cy, bot, bl * 0.9))} Q ${f(cx - w * 0.2)} ${f(lerp(top - h * 0.6, bot, bl))} ${f(cx + w * 1.05)} ${f(lerp(cy - h * 0.12, bot, bl * 0.9))}" ${partLine()} stroke-width="3"/>`;
  if (bl < 0.5) v += `<path d="M ${f(cx - w * 0.6)} ${f(bot + h * 0.12)} Q ${f(cx)} ${f(bot + h * 0.3)} ${f(cx + w * 0.6)} ${f(bot + h * 0.05)}" ${detailLine(DETAIL)} opacity=".7"/>`;
  return v;
}
// brow: tapered filled path. mood: 0 neutral, + angry (inner end down), - worried/surprised (inner end up)
export const brow = (cx, cy, w, side, mood = 0, raise = 0, col = OUT, thick = 1) => { const inn = cx - side * w, out = cx + side * w;
  return tapered([inn, cy + mood * w * 0.35 - raise], [cx, cy - w * 0.25 - raise * 1.1 + mood * w * 0.05], [out, cy - w * 0.08 - raise * 0.6], w * 0.34 * thick, w * 0.3 * thick, w * 0.1 * thick, col); };
// MouthSet: discrete shapes, swapped (never tweened)
export function mouth(cx, cy, w, shp, skinMat = 'skin') {
  const L = `${partLine()} stroke-width="2.6"`, dark = '#5a2420', tongue = '#d4706a', teeth = '#fbf5ec';
  switch (shp) {
    case 'smile': return `<path d="M ${f(cx - w)} ${f(cy - w * 0.15)} Q ${f(cx)} ${f(cy + w * 0.55)} ${f(cx + w)} ${f(cy - w * 0.2)}" ${L}/>`;
    case 'smirk': return `<path d="M ${f(cx - w * 0.8)} ${f(cy + w * 0.08)} Q ${f(cx + w * 0.1)} ${f(cy + w * 0.25)} ${f(cx + w)} ${f(cy - w * 0.35)}" ${L}/>`;
    case 'grin': return `<path d="M ${f(cx - w)} ${f(cy - w * 0.2)} Q ${f(cx)} ${f(cy - w * 0.05)} ${f(cx + w)} ${f(cy - w * 0.25)} Q ${f(cx + w * 0.4)} ${f(cy + w * 0.85)} ${f(cx - w * 0.4)} ${f(cy + w * 0.7)} Q ${f(cx - w * 0.9)} ${f(cy + w * 0.3)} ${f(cx - w)} ${f(cy - w * 0.2)} Z" fill="${dark}" ${PART}/><path d="M ${f(cx - w * 0.88)} ${f(cy - w * 0.12)} Q ${f(cx)} ${f(cy + w * 0.05)} ${f(cx + w * 0.9)} ${f(cy - w * 0.16)} L ${f(cx + w * 0.75)} ${f(cy + w * 0.14)} Q ${f(cx)} ${f(cy + w * 0.3)} ${f(cx - w * 0.75)} ${f(cy + w * 0.12)} Z" fill="${teeth}"/>`;
    case 'open': return `<ellipse cx="${f(cx)}" cy="${f(cy + w * 0.15)}" rx="${f(w * 0.42)}" ry="${f(w * 0.55)}" fill="${dark}" ${PART}/><ellipse cx="${f(cx)}" cy="${f(cy + w * 0.45)}" rx="${f(w * 0.26)}" ry="${f(w * 0.16)}" fill="${tongue}"/>`;
    case 'o': return `<ellipse cx="${f(cx)}" cy="${f(cy + w * 0.1)}" rx="${f(w * 0.24)}" ry="${f(w * 0.28)}" fill="${dark}" ${PART}/>`;
    case 'frown': return `<path d="M ${f(cx - w * 0.85)} ${f(cy + w * 0.28)} Q ${f(cx)} ${f(cy - w * 0.25)} ${f(cx + w * 0.85)} ${f(cy + w * 0.28)}" ${L}/>`;
    case 'clench': return `<path d="M ${f(cx - w * 0.8)} ${f(cy)} L ${f(cx + w * 0.8)} ${f(cy - w * 0.04)} L ${f(cx + w * 0.7)} ${f(cy + w * 0.3)} L ${f(cx - w * 0.7)} ${f(cy + w * 0.32)} Z" fill="${teeth}" ${PART}/><path d="M ${f(cx - w * 0.75)} ${f(cy + w * 0.15)} L ${f(cx + w * 0.75)} ${f(cy + w * 0.12)}" ${detailLine()}/>`;
    case 'pout': return `<path d="M ${f(cx - w * 0.55)} ${f(cy + w * 0.12)} Q ${f(cx)} ${f(cy - w * 0.15)} ${f(cx + w * 0.55)} ${f(cy + w * 0.12)}" ${L}/><path d="M ${f(cx - w * 0.3)} ${f(cy + w * 0.3)} Q ${f(cx)} ${f(cy + w * 0.42)} ${f(cx + w * 0.3)} ${f(cy + w * 0.3)}" ${detailLine()}/>`;
    // visemes (Rhubarb A-H, X): mouth shapes driven by phonemes for lip-sync
    case 'vA': return `<path d="M ${f(cx - w * 0.62)} ${f(cy + w * 0.06)} Q ${f(cx)} ${f(cy + w * 0.1)} ${f(cx + w * 0.62)} ${f(cy + w * 0.06)}" ${L} stroke-width="3.2"/>`;
    case 'vB': return `<path d="M ${f(cx - w * 0.62)} ${f(cy)} Q ${f(cx)} ${f(cy - w * 0.06)} ${f(cx + w * 0.62)} ${f(cy)} Q ${f(cx)} ${f(cy + w * 0.28)} ${f(cx - w * 0.62)} ${f(cy)} Z" fill="${dark}" ${PART}/><path d="M ${f(cx - w * 0.5)} ${f(cy + w * 0.01)} Q ${f(cx)} ${f(cy - w * 0.03)} ${f(cx + w * 0.5)} ${f(cy + w * 0.01)} L ${f(cx + w * 0.44)} ${f(cy + w * 0.09)} Q ${f(cx)} ${f(cy + w * 0.06)} ${f(cx - w * 0.44)} ${f(cy + w * 0.09)} Z" fill="${teeth}"/>`;
    case 'vC': return `<path d="M ${f(cx - w * 0.62)} ${f(cy)} Q ${f(cx)} ${f(cy - w * 0.12)} ${f(cx + w * 0.62)} ${f(cy)} Q ${f(cx)} ${f(cy + w * 0.5)} ${f(cx - w * 0.62)} ${f(cy)} Z" fill="${dark}" ${PART}/><path d="M ${f(cx - w * 0.48)} ${f(cy - w * 0.02)} Q ${f(cx)} ${f(cy - w * 0.09)} ${f(cx + w * 0.48)} ${f(cy - w * 0.02)} L ${f(cx + w * 0.42)} ${f(cy + w * 0.07)} Q ${f(cx)} ${f(cy + w * 0.03)} ${f(cx - w * 0.42)} ${f(cy + w * 0.07)} Z" fill="${teeth}"/><ellipse cx="${f(cx)}" cy="${f(cy + w * 0.26)}" rx="${f(w * 0.22)}" ry="${f(w * 0.08)}" fill="${tongue}"/>`;
    case 'vD': return `<path d="M ${f(cx - w * 0.6)} ${f(cy - w * 0.02)} Q ${f(cx)} ${f(cy - w * 0.16)} ${f(cx + w * 0.6)} ${f(cy - w * 0.02)} Q ${f(cx + w * 0.4)} ${f(cy + w * 0.72)} ${f(cx)} ${f(cy + w * 0.74)} Q ${f(cx - w * 0.4)} ${f(cy + w * 0.72)} ${f(cx - w * 0.6)} ${f(cy - w * 0.02)} Z" fill="${dark}" ${PART}/><path d="M ${f(cx - w * 0.46)} ${f(cy - w * 0.04)} Q ${f(cx)} ${f(cy - w * 0.13)} ${f(cx + w * 0.46)} ${f(cy - w * 0.04)} L ${f(cx + w * 0.4)} ${f(cy + w * 0.06)} Q ${f(cx)} ${f(cy)} ${f(cx - w * 0.4)} ${f(cy + w * 0.06)} Z" fill="${teeth}"/><ellipse cx="${f(cx)}" cy="${f(cy + w * 0.52)}" rx="${f(w * 0.28)}" ry="${f(w * 0.14)}" fill="${tongue}"/>`;
    case 'vE': return `<ellipse cx="${f(cx)}" cy="${f(cy + w * 0.14)}" rx="${f(w * 0.34)}" ry="${f(w * 0.36)}" fill="${dark}" ${PART}/><ellipse cx="${f(cx)}" cy="${f(cy + w * 0.36)}" rx="${f(w * 0.18)}" ry="${f(w * 0.08)}" fill="${tongue}"/>`;
    case 'vF': return `<ellipse cx="${f(cx)}" cy="${f(cy + w * 0.1)}" rx="${f(w * 0.17)}" ry="${f(w * 0.2)}" fill="${dark}" ${PART}/><path d="M ${f(cx - w * 0.28)} ${f(cy + w * 0.1)} Q ${f(cx)} ${f(cy - w * 0.18)} ${f(cx + w * 0.28)} ${f(cy + w * 0.1)}" ${detailLine()}/>`;
    case 'vG': return `<path d="M ${f(cx - w * 0.6)} ${f(cy + w * 0.02)} Q ${f(cx)} ${f(cy - w * 0.08)} ${f(cx + w * 0.6)} ${f(cy + w * 0.02)} Q ${f(cx)} ${f(cy + w * 0.24)} ${f(cx - w * 0.6)} ${f(cy + w * 0.02)} Z" fill="${dark}" ${PART}/><path d="M ${f(cx - w * 0.46)} ${f(cy)} Q ${f(cx)} ${f(cy - w * 0.06)} ${f(cx + w * 0.46)} ${f(cy)} L ${f(cx + w * 0.42)} ${f(cy + w * 0.12)} Q ${f(cx)} ${f(cy + w * 0.1)} ${f(cx - w * 0.42)} ${f(cy + w * 0.12)} Z" fill="${teeth}"/><path d="M ${f(cx - w * 0.5)} ${f(cy + w * 0.16)} Q ${f(cx)} ${f(cy + w * 0.06)} ${f(cx + w * 0.5)} ${f(cy + w * 0.16)}" ${L}/>`;
    case 'vH': return `<path d="M ${f(cx - w * 0.58)} ${f(cy)} Q ${f(cx)} ${f(cy - w * 0.12)} ${f(cx + w * 0.58)} ${f(cy)} Q ${f(cx)} ${f(cy + w * 0.58)} ${f(cx - w * 0.58)} ${f(cy)} Z" fill="${dark}" ${PART}/><path d="M ${f(cx - w * 0.2)} ${f(cy + w * 0.28)} Q ${f(cx)} ${f(cy - w * 0.02)} ${f(cx + w * 0.2)} ${f(cy + w * 0.28)} Z" fill="${tongue}"/>`;
    case 'vX': return `<path d="M ${f(cx - w * 0.6)} ${f(cy + w * 0.06)} Q ${f(cx)} ${f(cy + w * 0.02)} ${f(cx + w * 0.6)} ${f(cy + w * 0.06)}" ${L}/>`;
    default: return `<path d="M ${f(cx - w * 0.7)} ${f(cy + w * 0.05)} Q ${f(cx)} ${f(cy - w * 0.05)} ${f(cx + w * 0.7)} ${f(cy + w * 0.05)}" ${L}/>`;
  }
}

// ---------- camera, layers, atmosphere, finish ----------
// camera {z, cx, cy, ax, ay, rot, sx, sy}; a layer of depth d moves/zooms by d relative to the anchor (parallax)
export function layer(depth, content, cam, o = {}) {
  const zd = 1 + (cam.z - 1) * depth, cx = cam.ax + (cam.cx - cam.ax) * depth, cy = cam.ay + (cam.cy - cam.ay) * depth;
  const tr = `translate(${f(960 + (cam.sx || 0) * depth)} ${f(540 + (cam.sy || 0) * depth)}) rotate(${f((cam.rot || 0) * depth)}) scale(${zd.toFixed(5)}) translate(${f(-cx)} ${f(-cy)})`;
  return `<g transform="${tr}"${o.filter ? ` filter="url(#${o.filter})"` : ''}>${content}</g>`;
}
// set the world->screen zoom used by px() before drawing the character plane
export const useCam = (cam) => { CTX.z = cam.z; return cam; };
// haze: vertical gradient, strongest at the horizon, ~0 at ground level
export function haze(x, y0, w, h, col, op) { const id = uid('hz');
  def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="${op * 0.6}"/><stop offset=".55" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`);
  return `<rect x="${f(x)}" y="${f(y0)}" width="${f(w)}" height="${f(h)}" fill="url(#${id})"/>`; }
// painterly texture + grain on large background surfaces only
export const texture = (x, y, w, h, op = 0.08) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="url(#paint)" opacity="${op}" style="mix-blend-mode:soft-light"/><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="url(#grain)" opacity="${op * 0.6}" style="mix-blend-mode:soft-light"/>`;
// final grade: warm mid-tones, slightly cooler shadows (soft-light, low strength) + a very light warm vignette
export const grade = () => { def(`<linearGradient id="gradeW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd9a6" stop-opacity=".22"/><stop offset=".6" stop-color="#ffd9a6" stop-opacity=".06"/><stop offset="1" stop-color="#5a6a9a" stop-opacity=".16"/></linearGradient><radialGradient id="vign" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#2a1a12" stop-opacity="0"/><stop offset="1" stop-color="#2a1a12" stop-opacity=".18"/></radialGradient>`);
  return `<rect width="1920" height="1080" fill="url(#gradeW)" style="mix-blend-mode:soft-light"/><rect width="1920" height="1080" fill="url(#vign)"/>`; };

// ---------- props / UI (kept: "II · Scene Name" chip, hand-written labels, serif titles) ----------
export const chip = (t) => `<rect x="70" y="960" width="${t.length * 22 + 60}" height="62" rx="31" fill="${M.chip}"/><text x="100" y="1002" font-family="Liberation Sans" font-weight="bold" font-size="33" fill="${M.label}">${t}</text>`;
export const serif = (x, y, t, s = 92, a = 'start', op = 1, ls = 6) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="DejaVu Serif, Liberation Serif" font-weight="bold" font-size="${s}" letter-spacing="${ls}" fill="#f6eedc" stroke="${OUT}" stroke-width="9" paint-order="stroke" opacity="${f(op)}">${t}</text>`;
export const label = (x, y, t, ax, ay, bx, by, op = 1) => `<g opacity="${f(op)}"><text x="${x}" y="${y}" font-family="Liberation Sans" font-weight="bold" font-size="54" fill="#fff" stroke="${OUT}" stroke-width="7" paint-order="stroke" transform="rotate(-2 ${x} ${y})">${t}</text><path d="M ${ax} ${ay} Q ${(ax + bx) / 2 - 50} ${(ay + by) / 2 + 36} ${bx} ${by}" stroke="${OUT}" stroke-width="13" fill="none" stroke-linecap="round" opacity=".6"/><path d="M ${ax} ${ay} Q ${(ax + bx) / 2 - 50} ${(ay + by) / 2 + 36} ${bx} ${by}" stroke="#fff" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M ${bx - 36} ${by - 22} L ${bx} ${by} L ${bx - 40} ${by + 14}" stroke="#fff" stroke-width="6.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
// basketball (the accent): shine gradient, seams, contact handled by caller
export const ball = (x, y, r = 36, rot = 0) => `<g transform="rotate(${f(rot)} ${f(x)} ${f(y)})"><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${shine('ball')}" ${SIL}/><path d="M ${f(x - r)} ${f(y)} L ${f(x + r)} ${f(y)} M ${f(x)} ${f(y - r)} L ${f(x)} ${f(y + r)} M ${f(x - r * 0.7)} ${f(y - r * 0.7)} Q ${f(x - r * 0.1)} ${f(y)} ${f(x - r * 0.7)} ${f(y + r * 0.7)} M ${f(x + r * 0.7)} ${f(y - r * 0.7)} Q ${f(x + r * 0.1)} ${f(y)} ${f(x + r * 0.7)} ${f(y + r * 0.7)}" ${partLine(M.ball.line)}/></g>`;
// dust: soft warm puffs, part-weight line in the material line colour (not black)
export const puff = (x, y, k, r = 50, dir = 0) => k <= 0 || k >= 1 ? '' : `<g opacity="${f(0.85 * (1 - k * k))}">${[-1.1, -0.4, 0.3, 1.0].map((a, i) => `<circle cx="${f(x + a * r * (0.6 + k * 1.6) - dir * k * r)}" cy="${f(y - Math.abs(Math.cos(i * 1.7)) * r * 0.7 * k - r * 0.3)}" r="${f(r * (0.5 + k * 0.9) * (1 - Math.abs(a) * 0.12))}" fill="${M.sole.highlight}" stroke="${M.sole.base}" stroke-width="1.2" ${NONSCALE}/>`).join('')}</g>`;
export { KEY, AWAY, GROUND };
