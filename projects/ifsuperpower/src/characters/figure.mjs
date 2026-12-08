// Front-view characters built ONLY from the style system (palette, lines, light, components).
// Identities kept: the kid (messy brown fringe, red tee, jeans), the bully (buzz cut, green striped tee, dark
// trousers), Dr. R. Hale (side-parted brown hair, green eyes, white coat, blue shirt, red tie), the baby.
import { f, clamp, lerp, px } from '../lib/util.mjs';
import { M } from '../style/palette.mjs';
import { SIL, PART, OUT, DETAIL, partLine, detailLine } from '../style/lines.mjs';
import { capsule, limb, shape, tapered, clipTo, castOnto, eye, brow, mouth, contactShadow, cel, celBox, soft, shine, AWAY } from '../lib/components.mjs';

export const BODY = {
  kid: { legs: 200, torso: 140, headR: 70, shW: 70, hipW: 52, ua: 66, fa: 58, legW: 50, armW: 38 },
  adult: { legs: 280, torso: 185, headR: 68, shW: 88, hipW: 60, ua: 92, fa: 84, legW: 56, armW: 42 },
  adultF: { legs: 268, torso: 172, headR: 66, shW: 76, hipW: 62, ua: 86, fa: 78, legW: 52, armW: 36 },
  child: { legs: 168, torso: 122, headR: 68, shW: 60, hipW: 46, ua: 56, fa: 50, legW: 44, armW: 34 },
  toddler: { legs: 104, torso: 92, headR: 70, shW: 50, hipW: 42, ua: 44, fa: 38, legW: 40, armW: 30 },
};
const EXPR = {
  neutral: { mood: 0, sq: 0, m: 'neutral' }, angry: { mood: 1, sq: 0.35, m: 'frown' }, focus: { mood: 0.75, sq: 0.45, m: 'neutral' },
  smug: { mood: -0.15, sq: 0.12, m: 'smirk', asym: 0.4 }, shock: { mood: -0.9, raise: 0.13, sq: -0.15, m: 'open', irisK: 0.8 },
  grin: { mood: -0.25, sq: 0.25, m: 'grin' }, smile: { mood: -0.1, sq: 0.1, m: 'smile' }, clench: { mood: 1, sq: 0.4, m: 'clench' },
  worried: { mood: -0.6, raise: 0.05, m: 'frown' }, pout: { mood: 0.9, sq: 0.3, m: 'pout' },
};
// ---------- head ----------
export function head(x, y, r, o) {
  if (o.backView) return headBack(x, y, r, o);
  const v0 = o.variant || 'kid', ex = EXPR[o.ex || 'neutral'] || EXPR.neutral, skin = o.skin || 'skin', hair = o.hair || 'hairKid', hl = o.hairLag || [0, 0], tilt = o.tilt || 0;
  const chin = v0 === 'adult' ? 1.12 : v0 === 'adultF' ? 1.06 : v0 === 'baby' ? 0.92 : 1.02, jaw = v0 === 'adult' ? 0.8 : v0 === 'adultF' ? 0.84 : v0 === 'baby' ? 0.98 : 0.9;
  const faceD = `M ${f(x - r * 0.95)} ${f(y - r * 0.12)} C ${f(x - r * 0.98)} ${f(y - r * 1.12)} ${f(x + r * 0.98)} ${f(y - r * 1.12)} ${f(x + r * 0.95)} ${f(y - r * 0.12)} C ${f(x + r * 0.96)} ${f(y + r * 0.55)} ${f(x + r * jaw * 0.6)} ${f(y + r * chin)} ${f(x)} ${f(y + r * chin)} C ${f(x - r * jaw * 0.6)} ${f(y + r * chin)} ${f(x - r * 0.96)} ${f(y + r * 0.55)} ${f(x - r * 0.95)} ${f(y - r * 0.12)} Z`;
  let v = '';
  // hair stays attached to the skull: hairLag no longer translates it; it bends it. The front hair turns a little
  // about the head centre, long back hair (ponytail, bun, long) swings about the crown, both clamped.
  const aF = clamp(hl[0] * 0.25, -2.5, 2.5), aB = clamp(hl[0] * 0.8 + hl[1] * 0.2, -8, 8);
  const back = hairBack(x, y, r, o.hairStyle), backSvg = back ? `<g transform="rotate(${f(aB)} ${f(x)} ${f(y - r * 0.8)})">${shape(back, hair, { shine: true })}</g>` : '';
  for (const sd of [-1, 1]) { const ex0 = x + sd * r * 0.97, ey0 = y + r * 0.12, d = `M ${f(ex0)} ${f(ey0 - r * 0.26)} C ${f(ex0 + sd * r * 0.26)} ${f(ey0 - r * 0.3)} ${f(ex0 + sd * r * 0.26)} ${f(ey0 + r * 0.3)} ${f(ex0)} ${f(ey0 + r * 0.26)} Z`;
    v += shape(d, skin, { soft: true }) + `<path d="M ${f(ex0 + sd * r * 0.04)} ${f(ey0 - r * 0.12)} Q ${f(ex0 + sd * r * 0.14)} ${f(ey0)} ${f(ex0 + sd * r * 0.03)} ${f(ey0 + r * 0.1)}" ${detailLine()}/>`; }
  v += shape(faceD, skin, { soft: true });
  // hair -> forehead cast shadow (clipped to the face), blush, rim light on the lit side
  const hairD = hairPath(x, y, r, o.hairStyle || 'messy');
  v += castOnto(faceD, hairD.front, r * 0.1, M[skin].shadow, 0.6);
  for (const sd of [-1, 1]) v += `<ellipse cx="${f(x + sd * r * 0.56)}" cy="${f(y + r * 0.36)}" rx="${f(r * 0.2)}" ry="${f(r * 0.13)}" fill="url(#blush)"/>`;
  v += clipTo(faceD, `<path d="M ${f(x - r * 0.95)} ${f(y - r * 0.05)} C ${f(x - r * 0.97)} ${f(y + r * 0.45)} ${f(x - r * 0.55)} ${f(y + r * 0.95)} ${f(x - r * 0.05)} ${f(y + r * chin)}" stroke="${M[skin].highlight}" stroke-width="${f(r * 0.09)}" fill="none" opacity=".8"/>`);
  if (v0 === 'adult') v += clipTo(faceD, `<path d="M ${f(x - r * 0.7)} ${f(y + r * 0.45)} C ${f(x - r * 0.6)} ${f(y + r * 1.0)} ${f(x + r * 0.6)} ${f(y + r * 1.0)} ${f(x + r * 0.7)} ${f(y + r * 0.45)} L ${f(x + r * 0.5)} ${f(y + r * 0.95)} L ${f(x - r * 0.5)} ${f(y + r * 0.95)} Z" fill="#8a6a5a" opacity=".14"/>`);
  // eyes + brows (brows do most of the acting)
  const ew = r * (v0 === 'adult' ? 0.19 : 0.21), eh = r * (v0 === 'adult' ? 0.12 : v0 === 'adultF' ? 0.15 : 0.14), ey = y + r * (v0 === 'baby' ? 0.1 : 0.0), blinkK = o.blink || 0;
  for (const sd of [-1, 1]) { const cx = x + sd * r * 0.38, sq = clamp((ex.sq || 0) + (ex.asym && sd > 0 ? ex.asym * 0.3 : 0), -0.3, 0.8);
    v += eye(cx, ey, ew, eh * (1 + Math.max(0, -sq)), { look: o.look, blink: Math.max(blinkK, Math.max(0, sq) * 0.22), squint: Math.max(0, sq), iris: o.iris, irisK: ex.irisK, skin, tilt });
    const mood = ex.mood + (ex.asym && sd < 0 ? -ex.asym : 0), raise = (ex.raise || 0) * r;
    v += brow(cx, ey - eh * 1.9 - (v0 === 'adult' ? r * 0.04 : 0), ew * 1.15, sd, mood, raise, M[o.browMat || hair].shadow, v0 === 'baby' || o.thickBrows ? 1.35 : v0 === 'adultF' ? 0.8 : 1);
    if (o.lashes) v += tapered([cx + sd * ew * 0.7, ey - eh * 0.6], [cx + sd * ew * 1.05, ey - eh * 0.9], [cx + sd * ew * 1.3, ey - eh * 1.2], r * 0.035, r * 0.02, r * 0.005, OUT);
    if (o.glasses) v += `<rect x="${f(cx - ew * 1.45)}" y="${f(ey - eh * 1.5)}" width="${f(ew * 2.9)}" height="${f(eh * 2.9)}" rx="${f(eh * 0.9)}" fill="#dfeef6" fill-opacity=".18" ${partLine()}/>`; }
  if (o.glasses) v += `<path d="M ${f(x - r * 0.1)} ${f(ey - eh * 0.4)} Q ${f(x)} ${f(ey - eh * 0.9)} ${f(x + r * 0.1)} ${f(ey - eh * 0.4)}" ${partLine()}/><path d="M ${f(x - r * 0.66)} ${f(ey - eh * 0.6)} L ${f(x - r * 0.93)} ${f(ey - eh * 0.9)} M ${f(x + r * 0.66)} ${f(ey - eh * 0.6)} L ${f(x + r * 0.93)} ${f(ey - eh * 0.9)}" ${partLine()}/>`;
  {
  if (v0 === 'adult') for (const sd of [-1, 1]) v += `<path d="M ${f(x + sd * r * 0.5)} ${f(ey + eh * 1.6)} q ${f(sd * r * 0.08)} ${f(r * 0.03)} ${f(sd * r * 0.16)} ${f(-r * 0.02)}" ${detailLine()} opacity=".6"/>`;
  }
  // nose: a bridge shadow + one tapered side line (light from the left -> shadow on the right)
  const ny = y + r * (v0 === 'baby' ? 0.32 : 0.3), nl = r * (v0 === 'adult' ? 0.34 : v0 === 'baby' ? 0.14 : 0.24);
  v += `<path d="M ${f(x + r * 0.03)} ${f(ny - nl)} Q ${f(x + r * 0.14)} ${f(ny - nl * 0.2)} ${f(x + r * 0.12)} ${f(ny)} L ${f(x + r * 0.02)} ${f(ny + r * 0.02)} Z" fill="${M[skin].shadow}" opacity=".8"/>`;
  v += tapered([x + r * 0.04, ny - nl * 0.5], [x + r * 0.14, ny - nl * 0.05], [x - r * 0.05, ny + r * 0.04], r * 0.012, r * 0.04, r * 0.02, DETAIL);
  if (o.beard) { const bd = `M ${f(x - r * 0.93)} ${f(y + r * 0.05)} C ${f(x - r * 0.9)} ${f(y + r * 0.7)} ${f(x - r * 0.5)} ${f(y + r * 1.28)} ${f(x)} ${f(y + r * 1.3)} C ${f(x + r * 0.5)} ${f(y + r * 1.28)} ${f(x + r * 0.9)} ${f(y + r * 0.7)} ${f(x + r * 0.93)} ${f(y + r * 0.05)} C ${f(x + r * 0.78)} ${f(y + r * 0.5)} ${f(x + r * 0.45)} ${f(y + r * 0.42)} ${f(x)} ${f(y + r * 0.44)} C ${f(x - r * 0.45)} ${f(y + r * 0.42)} ${f(x - r * 0.78)} ${f(y + r * 0.5)} ${f(x - r * 0.93)} ${f(y + r * 0.05)} Z`;
    v += shape(bd, hair, { shine: true, line: 'part' }) + `<ellipse cx="${f(x + r * 0.02)}" cy="${f(y + r * 0.68)}" rx="${f(r * 0.3)}" ry="${f(r * 0.12)}" fill="${M[skin].shadow}"/>`; }
  v += mouth(x + r * 0.02, y + r * (v0 === 'adult' ? 0.66 : v0 === 'baby' ? 0.58 : 0.6), r * (v0 === 'baby' ? 0.16 : 0.24), o.mouth || ex.m, skin);
  // hair on top (shine material: highlight band on the lit side)
  v += `<g transform="rotate(${f(aF)} ${f(x)} ${f(y)})">${hairD.svg(hair)}</g>`;
  if (o.headband) v += shape(`M ${f(x - r * 1.0)} ${f(y - r * 0.42)} Q ${f(x)} ${f(y - r * 0.72)} ${f(x + r * 1.0)} ${f(y - r * 0.42)} L ${f(x + r * 0.98)} ${f(y - r * 0.22)} Q ${f(x)} ${f(y - r * 0.52)} ${f(x - r * 0.98)} ${f(y - r * 0.22)} Z`, o.headband, { line: 'part' });
  return { svg: v, faceD, back: backSvg };
}
// hair that sits BEHIND the head (long hair, ponytail, bun)
function hairBack(x, y, r, style) {
  if (style === 'long') return `M ${f(x - r * 1.05)} ${f(y - r * 0.2)} C ${f(x - r * 1.3)} ${f(y - r * 1.4)} ${f(x + r * 1.3)} ${f(y - r * 1.4)} ${f(x + r * 1.05)} ${f(y - r * 0.2)} C ${f(x + r * 1.22)} ${f(y + r * 0.6)} ${f(x + r * 1.3)} ${f(y + r * 1.4)} ${f(x + r * 1.0)} ${f(y + r * 1.75)} L ${f(x - r * 1.0)} ${f(y + r * 1.75)} C ${f(x - r * 1.3)} ${f(y + r * 1.4)} ${f(x - r * 1.22)} ${f(y + r * 0.6)} ${f(x - r * 1.05)} ${f(y - r * 0.2)} Z`;
  if (style === 'ponytail') return `M ${f(x + r * 0.7)} ${f(y - r * 0.8)} C ${f(x + r * 1.5)} ${f(y - r * 0.9)} ${f(x + r * 1.55)} ${f(y + r * 0.4)} ${f(x + r * 1.25)} ${f(y + r * 1.1)} C ${f(x + r * 1.1)} ${f(y + r * 0.5)} ${f(x + r * 1.0)} ${f(y - r * 0.2)} ${f(x + r * 0.7)} ${f(y - r * 0.8)} Z`;
  if (style === 'bun') return `M ${f(x - r * 0.38)} ${f(y - r * 1.08)} a ${f(r * 0.4)} ${f(r * 0.36)} 0 1 0 ${f(r * 0.8)} 0 a ${f(r * 0.4)} ${f(r * 0.36)} 0 1 0 ${f(-r * 0.8)} 0 Z`;
  return '';
}
function headBack(x, y, r, o) { const hair = o.hair || 'hairKid', skin = o.skin || 'skin';
  const faceD = `M ${f(x - r * 0.95)} ${f(y - r * 0.12)} C ${f(x - r * 0.98)} ${f(y - r * 1.12)} ${f(x + r * 0.98)} ${f(y - r * 1.12)} ${f(x + r * 0.95)} ${f(y - r * 0.12)} C ${f(x + r * 0.96)} ${f(y + r * 0.55)} ${f(x + r * 0.5)} ${f(y + r * 1.02)} ${f(x)} ${f(y + r * 1.02)} C ${f(x - r * 0.5)} ${f(y + r * 1.02)} ${f(x - r * 0.96)} ${f(y + r * 0.55)} ${f(x - r * 0.95)} ${f(y - r * 0.12)} Z`;
  let v = ''; for (const sd of [-1, 1]) v += shape(`M ${f(x + sd * r * 0.94)} ${f(y - r * 0.1)} C ${f(x + sd * r * 1.2)} ${f(y - r * 0.12)} ${f(x + sd * r * 1.2)} ${f(y + r * 0.42)} ${f(x + sd * r * 0.94)} ${f(y + r * 0.38)} Z`, skin, { soft: true });
  v += shape(faceD, skin, { soft: true }) + shape(`M ${f(x - r * 1.02)} ${f(y + r * 0.55)} C ${f(x - r * 1.14)} ${f(y - r * 1.35)} ${f(x + r * 1.14)} ${f(y - r * 1.35)} ${f(x + r * 1.02)} ${f(y + r * 0.55)} Q ${f(x)} ${f(y + r * 0.8)} ${f(x - r * 1.02)} ${f(y + r * 0.55)} Z`, hair, { shine: true });
  v += tapered([x - r * 0.1, y - r * 1.0], [x - r * 0.05, y - r * 0.3], [x - r * 0.15, y + r * 0.5], r * 0.01, r * 0.03, r * 0.01, M[hair].line);
  return { svg: v, faceD, back: '' }; }
function hairPath(x, y, r, style) {
  const capD = (top = 1.3, edge = 0.08, fr = 0.55) => `M ${f(x - r * 1.02)} ${f(y + r * edge)} C ${f(x - r * 1.12)} ${f(y - r * top)} ${f(x + r * 1.12)} ${f(y - r * top)} ${f(x + r * 1.02)} ${f(y + r * edge)} C ${f(x + r * 0.9)} ${f(y - r * fr * 0.85)} ${f(x + r * 0.45)} ${f(y - r * fr)} ${f(x)} ${f(y - r * fr * 0.95)} C ${f(x - r * 0.45)} ${f(y - r * fr)} ${f(x - r * 0.9)} ${f(y - r * fr * 0.85)} ${f(x - r * 1.02)} ${f(y + r * edge)} Z`;
  const streak = (m) => tapered([x - r * 0.5, y - r * 0.85], [x, y - r * 1.08], [x + r * 0.55, y - r * 0.85], r * 0.015, r * 0.045, r * 0.01, M[m].line);
  if (style === 'long' || style === 'ponytail' || style === 'bun') { const d = `M ${f(x - r * 1.04)} ${f(y + r * 0.2)} C ${f(x - r * 1.14)} ${f(y - r * 1.36)} ${f(x + r * 1.14)} ${f(y - r * 1.36)} ${f(x + r * 1.04)} ${f(y + r * 0.2)} C ${f(x + r * 0.95)} ${f(y - r * 0.3)} ${f(x + r * 0.55)} ${f(y - r * 0.72)} ${f(x + r * 0.05)} ${f(y - r * 0.78)} C ${f(x - r * 0.4)} ${f(y - r * 0.62)} ${f(x - r * 0.92)} ${f(y - r * 0.3)} ${f(x - r * 1.04)} ${f(y + r * 0.2)} Z`;
    return { front: d, svg: (m) => shape(d, m, { shine: true }) + tapered([x + r * 0.05, y - r * 0.8], [x - r * 0.35, y - r * 1.0], [x - r * 0.75, y - r * 0.7], r * 0.01, r * 0.04, r * 0.01, M[m].line) + tapered([x + r * 0.08, y - r * 0.8], [x + r * 0.45, y - r * 0.98], [x + r * 0.8, y - r * 0.65], r * 0.01, r * 0.035, r * 0.01, M[m].line) }; }
  if (style === 'short') { const d = capD(1.32, 0.0, 0.6) ; return { front: d, svg: (m) => shape(d, m, { shine: true }) + streak(m) + tapered([x - r * 0.75, y - r * 0.5], [x - r * 0.4, y - r * 0.72], [x + r * 0.1, y - r * 0.62], r * 0.01, r * 0.035, r * 0.01, M[m].line) }; }
  if (style === 'bald') { const d = `M ${f(x - r * 1.0)} ${f(y + r * 0.05)} C ${f(x - r * 1.03)} ${f(y - r * 0.5)} ${f(x - r * 0.85)} ${f(y - r * 0.75)} ${f(x - r * 0.7)} ${f(y - r * 0.82)} L ${f(x - r * 0.75)} ${f(y - r * 0.4)} L ${f(x - r * 0.92)} ${f(y + r * 0.05)} Z`;
    const mir = d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (q, a, b) => `${f(2 * x - +a)} ${b}`);
    return { front: `M ${f(x)} ${f(y - r * 2)} L ${f(x + 1)} ${f(y - r * 2)} Z`, svg: (m) => shape(d, m, { line: 'part' }) + shape(mir, m, { line: 'part' }) }; }
  if (style === 'babyHair') { const d = capD(1.28, -0.2, 0.7); const c = `M ${f(x + r * 0.05)} ${f(y - r * 0.92)} C ${f(x + r * 0.1)} ${f(y - r * 1.3)} ${f(x + r * 0.5)} ${f(y - r * 1.28)} ${f(x + r * 0.4)} ${f(y - r * 1.05)} C ${f(x + r * 0.3)} ${f(y - r * 1.15)} ${f(x + r * 0.18)} ${f(y - r * 1.05)} ${f(x + r * 0.2)} ${f(y - r * 0.95)} Z`;
    return { front: d, svg: (m) => shape(d, m, { shine: true }) + shape(c, m, { shine: true, line: 'part' }) + streak(m) }; }
  if (style === 'buzz') { const d = `M ${f(x - r * 0.98)} ${f(y - r * 0.08)} C ${f(x - r * 1.06)} ${f(y - r * 1.26)} ${f(x + r * 1.06)} ${f(y - r * 1.26)} ${f(x + r * 0.98)} ${f(y - r * 0.08)} C ${f(x + r * 0.9)} ${f(y - r * 0.5)} ${f(x + r * 0.5)} ${f(y - r * 0.64)} ${f(x)} ${f(y - r * 0.62)} C ${f(x - r * 0.5)} ${f(y - r * 0.64)} ${f(x - r * 0.9)} ${f(y - r * 0.5)} ${f(x - r * 0.98)} ${f(y - r * 0.08)} Z`;
    return { front: d, svg: (m) => shape(d, m, { shine: true }) + `<path d="M ${f(x - r * 0.4)} ${f(y - r * 0.78)} Q ${f(x)} ${f(y - r * 0.9)} ${f(x + r * 0.45)} ${f(y - r * 0.76)}" ${detailLine(M[m].line)}/>` }; }
  if (style === 'sidePart') { const d = `M ${f(x - r * 1.0)} ${f(y + r * 0.1)} C ${f(x - r * 1.12)} ${f(y - r * 1.35)} ${f(x + r * 1.12)} ${f(y - r * 1.42)} ${f(x + r * 1.0)} ${f(y + r * 0.05)} C ${f(x + r * 0.95)} ${f(y - r * 0.42)} ${f(x + r * 0.7)} ${f(y - r * 0.5)} ${f(x + r * 0.45)} ${f(y - r * 0.52)} C ${f(x + r * 0.05)} ${f(y - r * 0.58)} ${f(x - r * 0.35)} ${f(y - r * 0.7)} ${f(x - r * 0.52)} ${f(y - r * 0.92)} C ${f(x - r * 0.74)} ${f(y - r * 0.86)} ${f(x - r * 0.97)} ${f(y - r * 0.58)} ${f(x - r * 1.0)} ${f(y + r * 0.1)} Z`;
    return { front: d, svg: (m) => shape(d, m, { shine: true }) + tapered([x - r * 0.5, y - r * 0.9], [x + r * 0.1, y - r * 1.12], [x + r * 0.8, y - r * 0.75], r * 0.02, r * 0.05, r * 0.01, M[m].line) + tapered([x - r * 0.2, y - r * 0.75], [x + r * 0.3, y - r * 0.85], [x + r * 0.75, y - r * 0.55], r * 0.01, r * 0.035, r * 0.01, M[m].line) }; }
  if (style === 'tuft') { const d = `M ${f(x - r * 0.12)} ${f(y - r * 0.96)} C ${f(x - r * 0.1)} ${f(y - r * 1.35)} ${f(x + r * 0.35)} ${f(y - r * 1.4)} ${f(x + r * 0.32)} ${f(y - r * 1.12)} C ${f(x + r * 0.2)} ${f(y - r * 1.25)} ${f(x + r * 0.05)} ${f(y - r * 1.12)} ${f(x + r * 0.12)} ${f(y - r * 0.97)} Z`;
    return { front: `M ${f(x)} ${f(y - r * 2)} L ${f(x + 1)} ${f(y - r * 2)} Z`, svg: (m) => shape(d, m, { shine: true, line: 'part' }) }; }
  // messy kid fringe
  const d = `M ${f(x - r * 1.03)} ${f(y + r * 0.06)} C ${f(x - r * 1.16)} ${f(y - r * 1.42)} ${f(x + r * 1.16)} ${f(y - r * 1.42)} ${f(x + r * 1.03)} ${f(y + r * 0.06)} L ${f(x + r * 0.9)} ${f(y - r * 0.33)} L ${f(x + r * 0.64)} ${f(y - r * 0.38)} Q ${f(x + r * 0.58)} ${f(y - r * 0.28)} ${f(x + r * 0.5)} ${f(y - r * 0.24)} L ${f(x + r * 0.3)} ${f(y - r * 0.48)} Q ${f(x + r * 0.15)} ${f(y - r * 0.36)} ${f(x + r * 0.02)} ${f(y - r * 0.33)} L ${f(x - r * 0.22)} ${f(y - r * 0.54)} Q ${f(x - r * 0.3)} ${f(y - r * 0.38)} ${f(x - r * 0.42)} ${f(y - r * 0.3)} L ${f(x - r * 0.66)} ${f(y - r * 0.46)} L ${f(x - r * 0.88)} ${f(y - r * 0.28)} Z`;
  return { front: d, svg: (m) => shape(d, m, { shine: true }) + tapered([x - r * 0.55, y - r * 0.8], [x - r * 0.1, y - r * 1.12], [x + r * 0.45, y - r * 0.95], r * 0.015, r * 0.045, r * 0.01, M[m].line) + tapered([x + r * 0.15, y - r * 0.6], [x + r * 0.45, y - r * 0.75], [x + r * 0.72, y - r * 0.5], r * 0.01, r * 0.035, r * 0.01, M[m].line) };
}

// HAND: a group whose origin is the wrist and whose +x axis runs along the forearm. side mirrors the thumb to the inner
// edge. pose: relaxed | fist | hold | point. held(s) returns SVG drawn in the hand's local frame (so it moves with it).
export function handSVG(W, ang, side, hr, skin, pose = 'relaxed', held = null) {
  const L = `stroke="${OUT}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"`, m = M[skin];
  const seg = (x0, y0, x1, y1, w) => `<path d="M ${f(x0)} ${f(y0)} L ${f(x1)} ${f(y1)}" stroke="${OUT}" stroke-width="${f(w + 5)}" stroke-linecap="round"/><path d="M ${f(x0)} ${f(y0)} L ${f(x1)} ${f(y1)}" stroke="${m.base}" stroke-width="${f(w)}" stroke-linecap="round"/>`;
  const r = hr, fw = r * 0.34, ys = [-0.48, -0.16, 0.16, 0.46].map((k) => k * r); // finger rows (index ... little), thumb on -y
  let back = '', palm = '', front = '';
  palm = `<path d="M ${f(-0.3 * r)} ${f(-0.55 * r)} L ${f(0.95 * r)} ${f(-0.62 * r)} Q ${f(1.15 * r)} 0 ${f(0.95 * r)} ${f(0.62 * r)} L ${f(-0.3 * r)} ${f(0.5 * r)} Q ${f(-0.45 * r)} 0 ${f(-0.3 * r)} ${f(-0.55 * r)} Z" fill="${m.base}" ${L}/><path d="M ${f(0.2 * r)} ${f(0.1 * r)} L ${f(0.95 * r)} ${f(0.18 * r)} Q ${f(1.1 * r)} ${f(0.4 * r)} ${f(0.95 * r)} ${f(0.62 * r)} L ${f(0.1 * r)} ${f(0.5 * r)} Z" fill="${m.shadow}" opacity=".7"/>`;
  if (pose === 'pointCam') { // the usual hand, knuckles to camera: three fingers curled (same finger strokes as every
    // other pose), thumb across, and the index finger coming straight at you: a short foreshortened finger + its tip
    const segP = (x0, y0, x1, y1, w) => `<path d="M ${f(x0)} ${f(y0)} L ${f(x1)} ${f(y1)}" stroke="${OUT}" stroke-width="${f(w + 5)}" stroke-linecap="round"/><path d="M ${f(x0)} ${f(y0)} L ${f(x1)} ${f(y1)}" stroke="${m.base}" stroke-width="${f(w)}" stroke-linecap="round"/>`;
    const fw = r * 0.34; let g = `<path d="M ${f(-0.62 * r)} ${f(-0.35 * r)} Q ${f(0)} ${f(-0.6 * r)} ${f(0.62 * r)} ${f(-0.35 * r)} L ${f(0.6 * r)} ${f(0.45 * r)} Q ${f(0)} ${f(0.7 * r)} ${f(-0.6 * r)} ${f(0.45 * r)} Z" fill="${m.base}" ${L}/>`;
    g += `<path d="M ${f(0.15 * r)} ${f(-0.45 * r)} Q ${f(0.62 * r)} ${f(-0.35 * r)} ${f(0.6 * r)} ${f(0.45 * r)} Q ${f(0.35 * r)} ${f(0.6 * r)} ${f(0.1 * r)} ${f(0.62 * r)} Z" fill="${m.shadow}" opacity=".6"/>`;
    for (const x of [-0.05, 0.25, 0.52]) g += segP(x * r, 0.2 * r, x * r, 0.48 * r, fw);           // curled middle/ring/little
    g += segP(-0.55 * r, 0.25 * r, -0.12 * r, 0.32 * r, fw * 1.1);                                     // thumb across
    g += segP(-0.32 * r, -0.05 * r, -0.36 * r, -0.28 * r, fw);                                         // index, foreshortened
    g += `<ellipse cx="${f(-0.36 * r)}" cy="${f(-0.36 * r)}" rx="${f(fw * 0.28)}" ry="${f(fw * 0.2)}" fill="#f6dcc8" stroke="${m.line}" stroke-width="1.4"/>`;
    return `<g transform="translate(${f(W[0])} ${f(W[1])}) scale(${side} 1)">${g}</g>`; }
  if (pose === 'back') { const k = `<path d="M ${f(-0.3 * r)} ${f(-0.5 * r)} L ${f(0.9 * r)} ${f(-0.58 * r)} Q ${f(1.75 * r)} ${f(-0.45 * r)} ${f(1.85 * r)} 0 Q ${f(1.75 * r)} ${f(0.5 * r)} ${f(0.9 * r)} ${f(0.58 * r)} L ${f(-0.3 * r)} ${f(0.5 * r)} Q ${f(-0.45 * r)} 0 ${f(-0.3 * r)} ${f(-0.5 * r)} Z" fill="${m.base}" ${L}/>` + `<path d="M ${f(0.05 * r)} ${f(0.05 * r)} L ${f(0.9 * r)} ${f(0.15 * r)} Q ${f(1.7 * r)} ${f(0.25 * r)} ${f(1.8 * r)} ${f(0.1 * r)} Q ${f(1.7 * r)} ${f(0.5 * r)} ${f(0.9 * r)} ${f(0.58 * r)} L ${f(-0.2 * r)} ${f(0.48 * r)} Z" fill="${m.shadow}" opacity=".6"/>` + [-0.3, 0, 0.3].map((y) => `<path d="M ${f(1.05 * r)} ${f(y * r)} L ${f(1.6 * r)} ${f(y * r * 0.9)}" stroke="${m.line}" stroke-width="2" opacity=".6"/>`).join('') + `<path d="M ${f(0.85 * r)} ${f(-0.45 * r)} Q ${f(0.95 * r)} 0 ${f(0.85 * r)} ${f(0.45 * r)}" stroke="${m.line}" stroke-width="2" fill="none" opacity=".5"/>`;
    return `<g transform="translate(${f(W[0])} ${f(W[1])}) rotate(${f(ang * 57.2958)}) scale(1 ${side})">${k}</g>`; }
  const lens = { relaxed: [0.85, 0.95, 0.9, 0.7], fist: [0, 0, 0, 0], hold: [0.25, 0.25, 0.25, 0.2], point: [1.15, 0, 0, 0] }[pose] || [0.85, 0.95, 0.9, 0.7];
  const curl = { relaxed: 0.25, fist: 0, hold: 1.2, point: 0 }[pose] ?? 0.25;
  ys.forEach((y0, i) => { const l = lens[i] * r; if (l > 0.05) { const x1 = 0.95 * r + l * Math.cos(curl * 0.6), y1 = y0 + l * Math.sin(curl * 0.6) * 0.25;
      if (curl > 0.8) front += seg(0.95 * r, y0, x1, y1, fw) + `<circle cx="${f(x1)}" cy="${f(y1)}" r="${f(fw * 0.5)}" fill="${m.shadow}"/>`; else back += seg(0.95 * r, y0, x1, y1, fw); }
    else front += `<path d="M ${f(0.78 * r)} ${f(y0 - fw * 0.55)} Q ${f(1.18 * r)} ${f(y0)} ${f(0.78 * r)} ${f(y0 + fw * 0.55)}" fill="${m.base}" ${L}/>`; });
  // thumb: from the base of the palm, along the inner edge
  const tb = pose === 'fist' ? [0.5 * r, -0.62 * r, 0.95 * r, -0.2 * r] : pose === 'hold' ? [0.3 * r, -0.62 * r, 1.05 * r, -0.55 * r] : pose === 'point' ? [0.3 * r, -0.62 * r, 0.85 * r, -0.95 * r] : [0.2 * r, -0.55 * r, 0.85 * r, -0.78 * r];
  const thumb = seg(tb[0], tb[1], tb[2], tb[3], fw * 1.15);
  const obj = held ? `<g transform="scale(1 ${side})">${held(r)}</g>` : '';
  return `<g transform="translate(${f(W[0])} ${f(W[1])}) rotate(${f(ang * 57.2958)}) scale(1 ${side})">${back}${palm}${obj}${front}${thumb}</g>`;
}
// ---------- body ----------
// P: { arms:[[a1,a2] left, right] (rad from down, + outward), lift:[l,r], crouch, bob, tilt, air, ex, mouth, look, blink,
//      breath (scaleY), squash, headLag:[dx,dy], hairLag:[dx,dy] }
// o: { body:'kid'|'adult', top, bottom, shoe, skin, hair, hairStyle, iris, stripes, coat, variant }
export function figure(x, y, s, P, o) {
  if (!P.arm3 && !P.arms) P = { ...P, arm3: null, arms: [[0.16, -0.3], [0.16, -0.3]] };   // default: arms at rest
  const B = BODY[o.body || 'kid'], top = o.top, bottom = o.bottom, skin = o.skin || 'skin', shoe = o.shoe || 'shoe';
  const cr = P.crouch || 0, bob = P.bob || 0, lift = P.lift || [0, 0], tilt = P.tilt || 0, hl = P.headLag || [0, 0];
  // stance: 'kneel' (both knees on the floor, thighs upright, shins hidden behind) or 'sitFloor' (hips on the floor,
  // knees raised toward the camera, feet planted wide); the floor line stays at y
  const st = P.stance || '', hipY = st === 'kneel' ? y - B.legs * 0.44 * s - bob : st === 'sitFloor' ? y - 34 * s - bob : st === 'sitChair' ? y - B.legs * 0.6 * s - bob : y - B.legs * s + cr * 60 * s - bob, shY = hipY - B.torso * s, hx = x, HR = B.headR * s;
  const sx = (k) => f(hx + k * s), yh = (k) => f(hipY + k * s), ys = (k) => f(shY + k * s);
  let v = '';
  // legs
  const legSegs = (sd, l) => { if (st === 'kneel') { const H = [hx + sd * B.hipW * 0.58 * s, hipY + 8 * s], K = [hx + sd * B.hipW * 0.66 * s, y - 14 * s]; return { H, K, F: [K[0] + sd * 4 * s, y - 4 * s], w: 1, hideFoot: true }; }
    if (st === 'sitChair') { const H = [hx + sd * B.hipW * 0.62 * s, hipY + 6 * s], K = [hx + sd * B.hipW * 0.78 * s, hipY + B.legs * 0.16 * s], F = [hx + sd * B.hipW * 0.82 * s, y - 2 * s]; return { H, K, F, w: 1.1 }; }
    if (st === 'sitFloor') { const H = [hx + sd * B.hipW * 0.7 * s, hipY + 2 * s], K = [hx + sd * B.hipW * 0.95 * s, hipY - B.legs * 0.24 * s], F = [hx + sd * B.hipW * 1.5 * s, y + 4 * s]; return { H, K, F, w: 1.12 }; }
    const H = [hx + sd * B.hipW * 0.58 * s, hipY + 8 * s], K = [hx + sd * (B.hipW * 0.65 + cr * 30) * s, hipY + (B.legs * 0.49 - l * B.legs * 0.46 - cr * 20) * s], F = [hx + sd * (B.hipW * 0.58 + cr * 26) * s, y - l * B.legs * 0.4 * s - (P.air ? 30 * s : 0) + ((P.feet || [])[sd < 0 ? 0 : 1] || 0)], w = (1 + l * 0.18); K[1] += ((P.feet || [])[sd < 0 ? 0 : 1] || 0) * 0.5;
    return { H, K, F, w }; };
  const drawLeg = (sd, l) => { const { H, K, F, w, hideFoot } = legSegs(sd, l), lw = B.legW * s * w;
    // thigh and shin bulge slightly at the knee; a raised knee (toward camera) is drawn on top of the shin
    const thigh = { A: H, B: K, wa: lw, wb: lw * 0.9, mat: bottom }, shin = { A: K, B: F, wa: lw * 0.9, wb: lw * 0.72, mat: bottom };
    const Lb = limb(l > 0.3 ? [shin, thigh] : [thigh, shin]);
    const sw = 32 * s * w, upper = `M ${f(F[0] - sw)} ${f(F[1] - 6 * s)} Q ${f(F[0] - sw * 1.05)} ${f(F[1] + sw * 0.5)} ${f(F[0])} ${f(F[1] + sw * 0.55)} Q ${f(F[0] + sw * 1.05)} ${f(F[1] + sw * 0.5)} ${f(F[0] + sw)} ${f(F[1] - 6 * s)} Q ${f(F[0])} ${f(F[1] - 18 * s)} ${f(F[0] - sw)} ${f(F[1] - 6 * s)} Z`;
    const sole = `M ${f(F[0] - sw * 1.02)} ${f(F[1] + sw * 0.28)} Q ${f(F[0])} ${f(F[1] + sw * 0.38)} ${f(F[0] + sw * 1.02)} ${f(F[1] + sw * 0.28)} Q ${f(F[0] + sw * 0.9)} ${f(F[1] + sw * 0.62)} ${f(F[0])} ${f(F[1] + sw * 0.66)} Q ${f(F[0] - sw * 0.9)} ${f(F[1] + sw * 0.62)} ${f(F[0] - sw * 1.02)} ${f(F[1] + sw * 0.28)} Z`;
    // knee: a lit cap on the light side, a soft fold under it (stronger when the knee comes up)
    const kk = 0.6 + l * 0.8, knee = `<ellipse cx="${f(K[0] - lw * 0.08)}" cy="${f(K[1] - lw * 0.06)}" rx="${f(lw * 0.3 * kk)}" ry="${f(lw * 0.22 * kk)}" fill="${M[bottom].highlight}" opacity="${f(0.12 + l * 0.18)}"/>` +
      `<g opacity="${f(0.5 + l * 0.3)}">${tapered([K[0] - lw * 0.34, K[1] + lw * 0.16], [K[0], K[1] + lw * 0.34], [K[0] + lw * 0.36, K[1] + lw * 0.12], 0.3, 2.4 * s, 0.3, M[bottom].line)}</g>` +
      `<g opacity=".45">${tapered([K[0] - lw * 0.2, K[1] - lw * 0.32], [K[0] + lw * 0.02, K[1] - lw * 0.24], [K[0] + lw * 0.22, K[1] - lw * 0.34], 0.3, 1.6 * s, 0.3, M[bottom].line)}</g>`;
    const ss = o.sideStripe ? `<path d="M ${f(H[0] + sd * lw * 0.38)} ${f(H[1])} L ${f(K[0] + sd * lw * 0.36)} ${f(K[1])} L ${f(F[0] + sd * lw * 0.3)} ${f(F[1] - 8 * s)}" stroke="${M[o.sideStripe].base}" stroke-width="${f(lw * 0.12)}" fill="none"/>` : '';
    if (hideFoot) return Lb.svg + ss + knee;
    return Lb.svg + ss + knee + shape(upper, shoe) + shape(sole, 'sole', { line: 'part', noUnder: true }) + `<path d="M ${f(F[0] - sw * 0.5)} ${f(F[1] - 4 * s)} Q ${f(F[0])} ${f(F[1] - 10 * s)} ${f(F[0] + sw * 0.5)} ${f(F[1] - 4 * s)}" ${detailLine(M[shoe].line)}/>`; };
  const legsSvg = lift[0] > lift[1] ? drawLeg(1, lift[1]) + drawLeg(-1, lift[0]) : drawLeg(-1, lift[0]) + drawLeg(1, lift[1]);
  // kneeling: the shoe soles show behind the knees; sitting on the floor: the raised knees are drawn over the torso
  if (st === 'sitChair' && !P.noChair) v = `<rect x="${f(hx - 95 * s)}" y="${f(shY + 10 * s)}" width="${f(190 * s)}" height="${f(hipY - shY + 10 * s)}" rx="${f(14 * s)}" fill="#8a6444" stroke="${OUT}" stroke-width="4"/><rect x="${f(hx - 110 * s)}" y="${f(hipY + 4 * s)}" width="${f(220 * s)}" height="${f(26 * s)}" rx="${f(8 * s)}" fill="#9a7454" stroke="${OUT}" stroke-width="4"/><rect x="${f(hx - 100 * s)}" y="${f(hipY + 30 * s)}" width="${f(16 * s)}" height="${f(y - hipY - 30 * s)}" fill="#7a5434" stroke="${OUT}" stroke-width="3"/><rect x="${f(hx + 84 * s)}" y="${f(hipY + 30 * s)}" width="${f(16 * s)}" height="${f(y - hipY - 30 * s)}" fill="#7a5434" stroke="${OUT}" stroke-width="3"/>` + v;
  if (st === 'kneel') for (const sd of [-1, 1]) { const kx = hx + sd * B.hipW * 1.05 * s, sw2 = 38 * s; v += `<path d="M ${f(kx - sw2)} ${f(y - 30 * s)} Q ${f(kx)} ${f(y - 44 * s)} ${f(kx + sw2)} ${f(y - 30 * s)} Q ${f(kx + sw2 * 0.8)} ${f(y - 8 * s)} ${f(kx)} ${f(y - 6 * s)} Q ${f(kx - sw2 * 0.8)} ${f(y - 8 * s)} ${f(kx - sw2)} ${f(y - 30 * s)} Z" fill="${M.sole.base}" stroke="${OUT}" stroke-width="3"/>`; }
  if (st !== 'sitFloor') v += legsSvg;
  // torso
  const CC = o.coatCol || 'coat';
  const sw = B.shW, hw = B.hipW, hem = o.coat ? B.legs * 0.42 : 16;
  const torsoD = `M ${sx(-hw - (o.coat ? 10 : 0))} ${yh(hem)} Q ${sx(0)} ${yh(hem + 8)} ${sx(hw + (o.coat ? 10 : 0))} ${yh(hem)} C ${sx(hw + 6)} ${yh(-40)} ${sx(sw + 4)} ${ys(B.torso * 0.5)} ${sx(sw + 2)} ${ys(26)} Q ${sx(sw - 2)} ${ys(0)} ${sx(sw - 30)} ${ys(-2)} L ${sx(-sw + 30)} ${ys(-2)} Q ${sx(-sw + 2)} ${ys(0)} ${sx(-sw - 2)} ${ys(26)} C ${sx(-sw - 4)} ${ys(B.torso * 0.5)} ${sx(-hw - 6)} ${yh(-40)} ${sx(-hw - (o.coat ? 10 : 0))} ${yh(hem)} Z`;
  const neckD = `M ${sx(-15)} ${ys(-30)} L ${sx(15)} ${ys(-30)} L ${sx(17)} ${ys(10)} L ${sx(-17)} ${ys(10)} Z`;
  v += shape(neckD, skin, { soft: true, line: 'part' }) + castOnto(neckD, `M ${sx(-60)} ${ys(-120)} L ${sx(60)} ${ys(-120)} L ${sx(60)} ${ys(-24)} Q ${sx(0)} ${ys(-6)} ${sx(-60)} ${ys(-24)} Z`, 0, M[skin].shadow, 0.9);
  if (o.hood) v += shape(`M ${sx(-sw + 8)} ${ys(20)} C ${sx(-sw + 4)} ${ys(-40)} ${sx(sw - 4)} ${ys(-40)} ${sx(sw - 8)} ${ys(20)} Z`, top, { line: 'part' });
  if (!o.coat) {
    const bx = [hx - (sw + 6) * s, shY, hx + (sw + 6) * s, hipY + hem * s];
    v += shape(torsoD, top, { fill: celBox(top, ...bx) });
    let inner = '';
    if (o.stripes) { const sf = celBox(o.stripes, ...bx); for (const k of [0.3, 0.55, 0.8]) { const yy = lerp(hipY, shY, k), wk = lerp(hw, sw, k) + 8; inner += `<path d="M ${f(hx - wk * s)} ${f(yy - 7 * s)} Q ${f(hx)} ${f(yy + 1 * s)} ${f(hx + wk * s)} ${f(yy - 7 * s)} L ${f(hx + wk * s)} ${f(yy + 7 * s)} Q ${f(hx)} ${f(yy + 15 * s)} ${f(hx - wk * s)} ${f(yy + 7 * s)} Z" fill="${sf}"/>`; } }
    // waist folds + hem line + crew collar
    inner += tapered([hx - hw * 0.7 * s, hipY - 8 * s], [hx - hw * 0.45 * s, hipY - 2 * s], [hx - hw * 0.15 * s, hipY - 9 * s], 0.3, 2 * s, 0.3, M[top].line);
    inner += tapered([hx + hw * 0.2 * s, hipY - 6 * s], [hx + hw * 0.45 * s, hipY + 1 * s], [hx + hw * 0.75 * s, hipY - 10 * s], 0.3, 2 * s, 0.3, M[top].line);
    v += clipTo(torsoD, inner) + `<path d="M ${sx(-hw)} ${yh(hem - 10)} Q ${sx(0)} ${yh(hem - 2)} ${sx(hw)} ${yh(hem - 10)}" ${detailLine(M[top].line)}/>`;
    if (o.vneck) v += `<path d="M ${sx(-26)} ${ys(-1)} L ${sx(0)} ${ys(40)} L ${sx(26)} ${ys(-1)}" fill="${M[skin].shadow}" ${partLine()}/>`;
    else v += `<path d="M ${sx(-24)} ${ys(-1)} Q ${sx(0)} ${ys(26)} ${sx(24)} ${ys(-1)}" fill="none" ${partLine()}/><path d="M ${sx(-28)} ${ys(2)} Q ${sx(0)} ${ys(34)} ${sx(28)} ${ys(2)}" ${detailLine(M[top].line)}/>`;
    if (o.tie) v += shape(`M ${sx(-9)} ${ys(16)} L ${sx(9)} ${ys(16)} L ${sx(12)} ${ys(B.torso * 0.72)} L ${sx(0)} ${ys(B.torso * 0.82)} L ${sx(-12)} ${ys(B.torso * 0.72)} Z`, o.tie, { line: 'part', noUnder: true });
    if (o.zip) v += `<path d="M ${sx(0)} ${ys(20)} L ${sx(0)} ${yh(hem - 6)}" ${partLine(M[top].line)}/><rect x="${sx(-3)}" y="${ys(30)}" width="${f(6 * s)}" height="${f(12 * s)}" fill="${M.trim.base}"/>`;
    if (o.hood) v += `<path d="M ${sx(-12)} ${ys(14)} L ${sx(-14)} ${ys(64)} M ${sx(12)} ${ys(14)} L ${sx(14)} ${ys(64)}" ${partLine(M[top].line)}/><circle cx="${sx(-14)}" cy="${ys(66)}" r="${f(4 * s)}" fill="${M.trim.base}"/><circle cx="${sx(14)}" cy="${ys(66)}" r="${f(4 * s)}" fill="${M.trim.base}"/><path d="M ${sx(-hw * 0.7)} ${yh(-6)} L ${sx(-hw * 0.5)} ${yh(-48)} L ${sx(hw * 0.5)} ${yh(-48)} L ${sx(hw * 0.7)} ${yh(-6)}" fill="none" ${detailLine(M[top].line)} stroke-width="1.8"/>`;
    // waistband
    v += shape(`M ${sx(-hw)} ${yh(26)} Q ${sx(0)} ${yh(34)} ${sx(hw)} ${yh(26)} L ${sx(hw)} ${yh(12)} Q ${sx(0)} ${yh(20)} ${sx(-hw)} ${yh(12)} Z`, bottom, { line: 'part', noUnder: true });
  } else if (o.backView) { v += shape(torsoD, CC) + `<path d="M ${sx(0)} ${ys(10)} L ${sx(0)} ${yh(hem)}" ${partLine(M.coat.line)}/><path d="M ${sx(-hw)} ${yh(-30)} L ${sx(hw)} ${yh(-30)}" ${detailLine(M.coat.line)}/>`;
  } else { // the doctor: blue shirt + tie inside an open white coat
    v += shape(torsoD, o.coatInner || 'shirtBlue');
    if (!o.robe) v += shape(`M ${sx(-10)} ${ys(14)} L ${sx(10)} ${ys(14)} L ${sx(14)} ${ys(B.torso * 0.75)} L ${sx(0)} ${ys(B.torso * 0.85)} L ${sx(-14)} ${ys(B.torso * 0.75)} Z`, 'tie', { line: 'part', noUnder: true });
    const coatL = `M ${sx(-hw - 10)} ${yh(hem)} Q ${sx(-hw * 0.5)} ${yh(hem + 6)} ${sx(-6)} ${yh(hem + 2)} L ${sx(-14)} ${ys(B.torso * 0.62)} L ${sx(-34)} ${ys(4)} L ${sx(-sw + 30)} ${ys(-2)} Q ${sx(-sw + 2)} ${ys(0)} ${sx(-sw - 2)} ${ys(26)} C ${sx(-sw - 4)} ${ys(B.torso * 0.5)} ${sx(-hw - 6)} ${yh(-40)} ${sx(-hw - 10)} ${yh(hem)} Z`;
    const coatR = coatL.replace(/M ([\d.-]+)/, (m) => m).split(' ').map((t) => t); // mirrored below
    const mir = (d) => d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m, a, b) => `${f(2 * hx - +a)} ${b}`);
    v += shape(coatL, CC) + shape(mir(coatL), CC);
    v += `<path d="M ${sx(-34)} ${ys(4)} L ${sx(-50)} ${ys(40)} L ${sx(-22)} ${ys(B.torso * 0.5)}" fill="none" ${partLine()}/><path d="M ${sx(34)} ${ys(4)} L ${sx(50)} ${ys(40)} L ${sx(22)} ${ys(B.torso * 0.5)}" fill="none" ${partLine()}/>`;
    if (o.robe) v += `<path d="M ${sx(-hw - 8)} ${yh(-10)} Q ${sx(0)} ${yh(4)} ${sx(hw + 8)} ${yh(-10)}" stroke="#d8a838" stroke-width="${f(9 * s)}" fill="none"/>`;
    if (!o.robe) v += `<rect x="${sx(26)}" y="${ys(B.torso * 0.4)}" width="${f(34 * s)}" height="${f(30 * s)}" rx="${f(3 * s)}" fill="none" ${partLine(M.coat.line)}/><path d="M ${sx(34)} ${ys(B.torso * 0.38)} L ${sx(34)} ${ys(B.torso * 0.48)}" stroke="#3a6aa0" stroke-width="${f(5 * s)}" stroke-linecap="round"/>`;
    if (!o.robe) v += `<rect x="${sx(-30)}" y="${ys(B.torso * 0.32)}" width="${f(26 * s)}" height="${f(16 * s)}" rx="${f(2 * s)}" fill="${M.trim.base}" ${PART}/>`;
  }
  // arms: sleeve (top or coat) + forearm (skin, or coat sleeve for the doctor) + mitten hand; arm shadow onto torso
  // arms with real joints: the tee sleeve ends mid upper-arm and the skin chain (upper arm -> elbow -> forearm)
  // comes out of it in one seamless piece; the coat sleeve runs to a cuff at the wrist. A tapered wrist, then a
  // mitten hand oriented along the forearm with the thumb on the inner side.
  // 2.5D arm: P.arm3 = [{fwd, out, elbow, inward}] (radians). fwd swings the upper arm forward (toward the camera in a
  // front view, away from it in a back view), out abducts it sideways, elbow flexes 0..145 deg bringing the hand forward/up,
  // inward rotates the forearm toward the midline. Joints are 3D; we project orthographically (foreshortening for free)
  // and keep z for the layer order. Without arm3 the old planar angles (P.arms) are used.
  const arm3 = (sd, q) => { const zs = o.backView ? -1 : 1, fwd = q.fwd || 0, out = q.out || 0, el = clamp(q.elbow || 0, 0, 2.53), inw = q.inward || 0;
    const u = [Math.sin(out), Math.cos(out) * Math.cos(fwd), Math.cos(out) * Math.sin(fwd)];
    let fv = [-inw, -0.35, 1]; const dp = fv[0] * u[0] + fv[1] * u[1] + fv[2] * u[2]; fv = fv.map((c, i) => c - dp * u[i]); const fl = Math.hypot(...fv) || 1; fv = fv.map((c) => c / fl);
    const d = u.map((c, i) => c * Math.cos(el) + fv[i] * Math.sin(el));
    const S = [hx + sd * (sw - 10) * s, shY + 24 * s], E = [S[0] + sd * u[0] * B.ua * s, S[1] + u[1] * B.ua * s], W = [E[0] + sd * d[0] * B.fa * s, E[1] + d[1] * B.fa * s];
    return { S, E, W, z: (u[2] + d[2] * 0.8) * zs, up: W[1] < S[1] - 10 * s, hz: (u[2] * B.ua + d[2] * B.fa) / (B.ua + B.fa) * zs, fore: Math.hypot(d[0], d[1]) }; };
  const arm = (sd, a0) => { let S, E, W, a, z3 = 0, up3 = false, hz3 = 0, fore3 = 1;
    const q = (P.arm3 || [])[sd < 0 ? 0 : 1];
    if (q) { const r3 = arm3(sd, q); S = r3.S; E = r3.E; W = r3.W; z3 = r3.z; up3 = r3.up; hz3 = r3.hz; fore3 = r3.fore; const ua = Math.atan2(sd * (E[0] - S[0]), E[1] - S[1]), fa = Math.atan2(sd * (W[0] - E[0]), W[1] - E[1]); a = [ua, fa - ua]; }
    else { a = [a0[0], clamp(a0[1], -2.53, 0)]; S = [hx + sd * (sw - 10) * s, shY + 24 * s]; E = [S[0] + sd * Math.sin(a[0]) * B.ua * s, S[1] + Math.cos(a[0]) * B.ua * s]; W = [E[0] + sd * Math.sin(a[0] + a[1]) * B.fa * s, E[1] + Math.cos(a[0] + a[1]) * B.fa * s]; }
    const _z = z3, _up = up3;
    const sl = o.coat ? CC : top, aw = B.armW * s * (o.sleeveless ? 0.9 : 1), hr = 19 * s * (o.body === 'adult' ? 1.15 : 1) * 1.3;
    const ux = (E[0] - S[0]) / (B.ua * s), uy = (E[1] - S[1]) / (B.ua * s), dl = Math.hypot(W[0] - E[0], W[1] - E[1]) || 1, dx = (W[0] - E[0]) / dl, dy = (W[1] - E[1]) / dl;
    let w = '';
    if (o.coat || o.longSleeve) { const C = [W[0] - dx * 10 * s, W[1] - dy * 10 * s];
      w += limb([{ A: [C[0] - dx * 6 * s, C[1] - dy * 6 * s], B: [W[0] + dx * 4 * s, W[1] + dy * 4 * s], wa: aw * 0.42, wb: aw * 0.38, mat: skin, soft: true }]).svg;
      w += limb([{ A: S, B: E, wa: aw, wb: aw * 0.88, mat: sl }, { A: E, B: C, wa: aw * 0.86, wb: aw * 0.74, mat: sl }]).svg;
      w += `<path d="M ${f(C[0] - dy * aw * 0.37)} ${f(C[1] + dx * aw * 0.37)} L ${f(C[0] + dy * aw * 0.37)} ${f(C[1] - dx * aw * 0.37)}" ${partLine()}/>`;
      if (o.sideStripe) w += `<path d="M ${f(S[0] + sd * aw * 0.42)} ${f(S[1])} L ${f(E[0] + sd * aw * 0.36)} ${f(E[1])} L ${f(C[0] + sd * aw * 0.3)} ${f(C[1])}" stroke="${M[o.sideStripe].base}" stroke-width="${f(aw * 0.14)}" fill="none" stroke-linejoin="round"/>`;
      w += `<g opacity=".55">${tapered([E[0] - dy * aw * 0.32 - dx * 8 * s, E[1] + dx * aw * 0.32 - dy * 8 * s], [E[0] - dx * 2 * s, E[1] - dy * 2 * s], [E[0] + dy * aw * 0.3 - dx * 6 * s, E[1] - dx * aw * 0.3 - dy * 6 * s], 0.3, 2.2 * s, 0.3, M.coat.line)}</g>`;
    } else { const Ms = o.sleeveless ? S : [S[0] + ux * B.ua * s * 0.4, S[1] + uy * B.ua * s * 0.4], Me = [S[0] + ux * B.ua * s * 0.62, S[1] + uy * B.ua * s * 0.62];
      w += limb([{ A: Ms, B: E, wa: aw * 0.66, wb: aw * 0.6, mat: skin, soft: true }, { A: E, B: [W[0] - dx * 2 * s, W[1] - dy * 2 * s], wa: aw * 0.6, wb: aw * 0.44, mat: skin, soft: true }]).svg;
      // elbow: a small crease on the inner side when bent
      if (Math.abs(a[1]) > 0.35) w += `<g opacity=".6">${tapered([E[0] - uy * aw * 0.18 - ux * 4 * s, E[1] + ux * aw * 0.18 - uy * 4 * s], [E[0] + ux * 2 * s, E[1] + uy * 2 * s], [E[0] + uy * aw * 0.12 - ux * 2 * s, E[1] - ux * aw * 0.12 - uy * 2 * s], 0.3, 1.6 * s, 0.3, M[skin].shadow)}</g>`;
      // short sleeve: round shoulder cap, flared flat opening
      const nx = -uy, ny = ux, r0 = aw * 0.5, r1 = aw * 0.56, sd0 = `M ${f(S[0] + nx * r0)} ${f(S[1] + ny * r0)} L ${f(Me[0] + nx * r1)} ${f(Me[1] + ny * r1)} Q ${f(Me[0] + ux * 5 * s)} ${f(Me[1] + uy * 5 * s)} ${f(Me[0] - nx * r1)} ${f(Me[1] - ny * r1)} L ${f(S[0] - nx * r0)} ${f(S[1] - ny * r0)} A ${f(r0)} ${f(r0)} 0 0 0 ${f(S[0] + nx * r0)} ${f(S[1] + ny * r0)} Z`;
      if (!o.sleeveless) w += shape(sd0, sl) + `<path d="M ${f(Me[0] + nx * r1 * 0.9 - ux * 3 * s)} ${f(Me[1] + ny * r1 * 0.9 - uy * 3 * s)} Q ${f(Me[0] + ux * 2 * s)} ${f(Me[1] + uy * 2 * s)} ${f(Me[0] - nx * r1 * 0.9 - ux * 3 * s)} ${f(Me[1] - ny * r1 * 0.9 - uy * 3 * s)}" ${detailLine(M[sl].line)}/>`; }
    // the hand: pivot at the wrist, along the forearm (+ wrist bend), thumb on the inner side; held objects ride in it
    const i = sd < 0 ? 0 : 1, pose = (P.hands || [])[i] || 'relaxed', held = (P.hold || [])[i] || null, wr = ((P.wrist || [])[i] || 0) * sd;
    const ang = Math.atan2(dy, dx) + wr, side = sd > 0 ? 1 : -1, Hc = [W[0] + Math.cos(ang) * hr * 1.0, W[1] + Math.sin(ang) * hr * 1.0];
    // perspective: a hand closer to the camera is bigger; pointing almost straight at the camera -> foreshortened finger
    const hrP = hr * (1 + 0.15 * Math.max(0, hz3)), poseP = pose === 'point' && fore3 < 0.55 ? 'pointCam' : pose;
    w += handSVG([W[0] - dx * 3 * s, W[1] - dy * 3 * s], poseP === 'pointCam' ? 0 : ang, Math.cos(Math.atan2(dy, dx)) * side >= 0 ? side : -side, hrP, skin, poseP, held);
    return { svg: w, upper: capsule(S, E, aw, aw * 0.86), H: Hc, z: _z, up: _up }; };
  if (st === 'sitFloor') v += legsSvg;
  const AL = arm(-1, (P.arms || [[0.16, -0.3], [0.16, -0.3]])[0]), AR = arm(1, (P.arms || [[0.16, -0.3], [0.16, -0.3]])[1]);
  // cast shadows of the arms onto the torso where they overlap (offset away from the key light)
  const armsDown = P.arm3 ? true : (P.arms[0][0] < 1.2) || (P.arms[1][0] < 1.2);
  if (armsDown) v += castOnto(torsoD, AL.upper + ' ' + AR.upper, 9 * s, M[o.coat ? CC : top].shadow, 0.45);
  const hy = shY - HR * 0.92 + hl[1], H = head(hx + hl[0], hy, HR, { ...o, variant: o.variant || (o.body === 'adult' ? 'adult' : o.body === 'adultF' ? 'adultF' : 'kid'), ex: P.ex, mouth: P.mouth, look: P.look, blink: P.blink, skin, hair: o.hair, hairStyle: o.hairStyle, iris: o.iris, hairLag: P.hairLag, tilt });
  let armsUp, behind = '', front = '', over = '';
  // a hand in front of the body and close to the face is always drawn over the face (no popping through it while it travels)
  const nearFace = (A) => A.H && A.z > -0.05 && Math.hypot(A.H[0] - (hx + hl[0]), A.H[1] - hy) < HR * 1.35;
  if (P.arm3) { for (const A of [AL, AR]) { if (A.z < -0.12) behind += A.svg; else if (A.up || nearFace(A)) over += A.svg; else front += A.svg; } v = H.back + behind + v + front + H.svg + over; }
  else { armsUp = P.arms[0][0] > 1.6 || P.arms[1][0] > 1.6; v = H.back + v + (armsUp ? H.svg + AL.svg + AR.svg : AL.svg + AR.svg + H.svg); }
  // transforms: breathing (scaleY at the feet), squash/stretch (≤6 %), tilt about the feet
  const br = P.breath || 1, sq = clamp(P.squash || 0, -0.06, 0.06);
  const tr = `translate(${f(x)} ${f(y)}) rotate(${f(tilt * 57.3)}) scale(${(1 + sq).toFixed(4)} ${(br * (1 - sq)).toFixed(4)}) translate(${f(-x)} ${f(-y)})`;
  const rot = (p) => { const c = Math.cos(tilt), sn = Math.sin(tilt), dx = p[0] - x, dy = (p[1] - y) * br * (1 - sq); return [x + dx * (1 + sq) * c - dy * sn, y + dx * (1 + sq) * sn + dy * c]; };
  return { svg: `${contactShadow(x, y + 6 * s, 210 * s, P.air ? 1 : 0)}<g transform="${tr}">${v}</g>`, hL: rot(AL.H), hR: rot(AR.H), head: rot([hx + hl[0], hy]), headR: HR };
}
// ---------- the baby (in a swaddle, sitting up in the cot) ----------
export function baby(x, y, s, P, o = {}) {
  const sw = o.swaddle || 'swaddle';
  const r = 92 * s;
  let v = '';
  const body = `M ${f(x - 120 * s)} ${f(y)} C ${f(x - 150 * s)} ${f(y - 160 * s)} ${f(x - 90 * s)} ${f(y - 230 * s)} ${f(x)} ${f(y - 232 * s)} C ${f(x + 90 * s)} ${f(y - 230 * s)} ${f(x + 150 * s)} ${f(y - 160 * s)} ${f(x + 120 * s)} ${f(y)} Z`;
  v += shape(body, sw);
  v += clipTo(body, tapered([x - 110 * s, y - 150 * s], [x - 10 * s, y - 70 * s], [x + 100 * s, y - 175 * s], 1, 5 * s, 1, M[sw].line) + tapered([x - 90 * s, y - 60 * s], [x, y - 20 * s], [x + 95 * s, y - 70 * s], 1, 4 * s, 1, M[sw].line) + [0, 1, 2, 3, 4].map((i) => `<circle cx="${f(x - 70 * s + i * 35 * s)}" cy="${f(y - 110 * s + (i % 2) * 22 * s)}" r="${f(6 * s)}" fill="${M[sw].highlight}"/>`).join(''));
  const hy = y - 240 * s;
  v += castOnto(body, `M ${f(x - r)} ${f(hy)} a ${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0 a ${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0 Z`, 16 * s, M[sw].shadow, 0.6);
  const H = head(x, hy, r, { variant: 'baby', ex: P.ex || 'pout', mouth: P.mouth, look: P.look, blink: P.blink, skin: o.skin || 'skinBaby', hair: o.hair || 'hairBaby', hairStyle: o.hairStyle || 'tuft', thickBrows: true });
  v += H.svg;
  const br = P.breath || 1;
  return { svg: `${contactShadow(x, y + 4, 280 * s)}<g transform="translate(${f(x)} ${f(y)}) scale(1 ${br.toFixed(4)}) translate(${f(-x)} ${f(-y)})">${v}</g>`, head: [x, hy], r };
}
// identities
export const KID = { body: 'kid', top: 'shirtRed', bottom: 'jeans', hair: 'hairKid', hairStyle: 'messy', iris: 'irisBrown' };
export const BULLY = { body: 'kid', top: 'shirtGreen', bottom: 'trousersDark', hair: 'hairBully', hairStyle: 'buzz', iris: 'irisBrown', stripes: 'stripe' };
export const DOCTOR = { body: 'adult', top: 'coat', bottom: 'trousersGrey', hair: 'hairDoc', hairStyle: 'sidePart', iris: 'irisGreen', coat: true, variant: 'adult' };
