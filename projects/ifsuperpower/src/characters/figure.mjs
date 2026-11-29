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
};
const EXPR = {
  neutral: { mood: 0, sq: 0, m: 'neutral' }, angry: { mood: 1, sq: 0.35, m: 'frown' }, focus: { mood: 0.75, sq: 0.45, m: 'neutral' },
  smug: { mood: -0.15, sq: 0.12, m: 'smirk', asym: 0.4 }, shock: { mood: -0.9, raise: 0.13, sq: -0.15, m: 'open', irisK: 0.8 },
  grin: { mood: -0.25, sq: 0.25, m: 'grin' }, smile: { mood: -0.1, sq: 0.1, m: 'smile' }, clench: { mood: 1, sq: 0.4, m: 'clench' },
  worried: { mood: -0.6, raise: 0.05, m: 'frown' }, pout: { mood: 0.9, sq: 0.3, m: 'pout' },
};
// ---------- head ----------
export function head(x, y, r, o) {
  const v0 = o.variant || 'kid', ex = EXPR[o.ex || 'neutral'] || EXPR.neutral, skin = o.skin || 'skin', hair = o.hair || 'hairKid', hl = o.hairLag || [0, 0], tilt = o.tilt || 0;
  const chin = v0 === 'adult' ? 1.12 : v0 === 'baby' ? 0.92 : 1.02, jaw = v0 === 'adult' ? 0.8 : v0 === 'baby' ? 0.98 : 0.9;
  const faceD = `M ${f(x - r * 0.95)} ${f(y - r * 0.12)} C ${f(x - r * 0.98)} ${f(y - r * 1.12)} ${f(x + r * 0.98)} ${f(y - r * 1.12)} ${f(x + r * 0.95)} ${f(y - r * 0.12)} C ${f(x + r * 0.96)} ${f(y + r * 0.55)} ${f(x + r * jaw * 0.6)} ${f(y + r * chin)} ${f(x)} ${f(y + r * chin)} C ${f(x - r * jaw * 0.6)} ${f(y + r * chin)} ${f(x - r * 0.96)} ${f(y + r * 0.55)} ${f(x - r * 0.95)} ${f(y - r * 0.12)} Z`;
  let v = '';
  for (const sd of [-1, 1]) { const ex0 = x + sd * r * 0.97, ey0 = y + r * 0.12, d = `M ${f(ex0)} ${f(ey0 - r * 0.26)} C ${f(ex0 + sd * r * 0.26)} ${f(ey0 - r * 0.3)} ${f(ex0 + sd * r * 0.26)} ${f(ey0 + r * 0.3)} ${f(ex0)} ${f(ey0 + r * 0.26)} Z`;
    v += shape(d, skin, { soft: true }) + `<path d="M ${f(ex0 + sd * r * 0.04)} ${f(ey0 - r * 0.12)} Q ${f(ex0 + sd * r * 0.14)} ${f(ey0)} ${f(ex0 + sd * r * 0.03)} ${f(ey0 + r * 0.1)}" ${detailLine()}/>`; }
  v += shape(faceD, skin, { soft: true });
  // hair -> forehead cast shadow (clipped to the face), blush, rim light on the lit side
  const hairD = hairPath(x + hl[0], y + hl[1], r, o.hairStyle || 'messy');
  v += castOnto(faceD, hairD.front, r * 0.1, M[skin].shadow, 0.6);
  for (const sd of [-1, 1]) v += `<ellipse cx="${f(x + sd * r * 0.56)}" cy="${f(y + r * 0.36)}" rx="${f(r * 0.2)}" ry="${f(r * 0.13)}" fill="url(#blush)"/>`;
  v += clipTo(faceD, `<path d="M ${f(x - r * 0.95)} ${f(y - r * 0.05)} C ${f(x - r * 0.97)} ${f(y + r * 0.45)} ${f(x - r * 0.55)} ${f(y + r * 0.95)} ${f(x - r * 0.05)} ${f(y + r * chin)}" stroke="${M[skin].highlight}" stroke-width="${f(r * 0.09)}" fill="none" opacity=".8"/>`);
  if (v0 === 'adult') v += clipTo(faceD, `<path d="M ${f(x - r * 0.7)} ${f(y + r * 0.45)} C ${f(x - r * 0.6)} ${f(y + r * 1.0)} ${f(x + r * 0.6)} ${f(y + r * 1.0)} ${f(x + r * 0.7)} ${f(y + r * 0.45)} L ${f(x + r * 0.5)} ${f(y + r * 0.95)} L ${f(x - r * 0.5)} ${f(y + r * 0.95)} Z" fill="#8a6a5a" opacity=".14"/>`);
  // eyes + brows (brows do most of the acting)
  const ew = r * (v0 === 'adult' ? 0.19 : 0.21), eh = r * (v0 === 'adult' ? 0.12 : 0.14), ey = y + r * (v0 === 'baby' ? 0.1 : 0.0), blinkK = o.blink || 0;
  for (const sd of [-1, 1]) { const cx = x + sd * r * 0.38, sq = clamp((ex.sq || 0) + (ex.asym && sd > 0 ? ex.asym * 0.3 : 0), -0.3, 0.8);
    v += eye(cx, ey, ew, eh * (1 + Math.max(0, -sq)), { look: o.look, blink: Math.max(blinkK, Math.max(0, sq) * 0.22), squint: Math.max(0, sq), iris: o.iris, irisK: ex.irisK, skin, tilt });
    const mood = ex.mood + (ex.asym && sd < 0 ? -ex.asym : 0), raise = (ex.raise || 0) * r;
    v += brow(cx, ey - eh * 1.9 - (v0 === 'adult' ? r * 0.04 : 0), ew * 1.15, sd, mood, raise, M[hair].shadow, v0 === 'baby' || o.thickBrows ? 1.35 : 1); }
  if (v0 === 'adult') for (const sd of [-1, 1]) v += `<path d="M ${f(x + sd * r * 0.5)} ${f(ey + eh * 1.6)} q ${f(sd * r * 0.08)} ${f(r * 0.03)} ${f(sd * r * 0.16)} ${f(-r * 0.02)}" ${detailLine()} opacity=".6"/>`;
  // nose: a bridge shadow + one tapered side line (light from the left -> shadow on the right)
  const ny = y + r * (v0 === 'baby' ? 0.32 : 0.3), nl = r * (v0 === 'adult' ? 0.34 : v0 === 'baby' ? 0.14 : 0.24);
  v += `<path d="M ${f(x + r * 0.03)} ${f(ny - nl)} Q ${f(x + r * 0.14)} ${f(ny - nl * 0.2)} ${f(x + r * 0.12)} ${f(ny)} L ${f(x + r * 0.02)} ${f(ny + r * 0.02)} Z" fill="${M[skin].shadow}" opacity=".8"/>`;
  v += tapered([x + r * 0.04, ny - nl * 0.5], [x + r * 0.14, ny - nl * 0.05], [x - r * 0.05, ny + r * 0.04], r * 0.012, r * 0.04, r * 0.02, DETAIL);
  v += mouth(x + r * 0.02, y + r * (v0 === 'adult' ? 0.66 : v0 === 'baby' ? 0.58 : 0.6), r * (v0 === 'baby' ? 0.16 : 0.24), o.mouth || ex.m, skin);
  // hair on top (shine material: highlight band on the lit side)
  v += hairD.svg(hair);
  return { svg: v, faceD };
}
function hairPath(x, y, r, style) {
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
// ---------- body ----------
// P: { arms:[[a1,a2] left, right] (rad from down, + outward), lift:[l,r], crouch, bob, tilt, air, ex, mouth, look, blink,
//      breath (scaleY), squash, headLag:[dx,dy], hairLag:[dx,dy] }
// o: { body:'kid'|'adult', top, bottom, shoe, skin, hair, hairStyle, iris, stripes, coat, variant }
export function figure(x, y, s, P, o) {
  const B = BODY[o.body || 'kid'], top = o.top, bottom = o.bottom, skin = o.skin || 'skin', shoe = o.shoe || 'shoe';
  const cr = P.crouch || 0, bob = P.bob || 0, lift = P.lift || [0, 0], tilt = P.tilt || 0, hl = P.headLag || [0, 0];
  const hipY = y - B.legs * s + cr * 60 * s - bob, shY = hipY - B.torso * s, hx = x, HR = B.headR * s;
  const sx = (k) => f(hx + k * s), yh = (k) => f(hipY + k * s), ys = (k) => f(shY + k * s);
  let v = '';
  // legs
  const legSegs = (sd, l) => { const H = [hx + sd * B.hipW * 0.58 * s, hipY + 8 * s], K = [hx + sd * (B.hipW * 0.65 + cr * 30) * s, hipY + (B.legs * 0.49 - l * B.legs * 0.46 - cr * 20) * s], F = [hx + sd * (B.hipW * 0.58 + cr * 26) * s, y - l * B.legs * 0.4 * s - (P.air ? 30 * s : 0)], w = (1 + l * 0.18);
    return { H, K, F, w }; };
  const drawLeg = (sd, l) => { const { H, K, F, w } = legSegs(sd, l), Lb = limb([{ A: H, B: K, wa: B.legW * s * w, wb: B.legW * 0.86 * s * w, mat: bottom }, { A: K, B: F, wa: B.legW * 0.86 * s * w, wb: B.legW * 0.74 * s * w, mat: bottom }]);
    const sw = 32 * s * w, upper = `M ${f(F[0] - sw)} ${f(F[1] - 6 * s)} Q ${f(F[0] - sw * 1.05)} ${f(F[1] + sw * 0.5)} ${f(F[0])} ${f(F[1] + sw * 0.55)} Q ${f(F[0] + sw * 1.05)} ${f(F[1] + sw * 0.5)} ${f(F[0] + sw)} ${f(F[1] - 6 * s)} Q ${f(F[0])} ${f(F[1] - 18 * s)} ${f(F[0] - sw)} ${f(F[1] - 6 * s)} Z`;
    const sole = `M ${f(F[0] - sw * 1.02)} ${f(F[1] + sw * 0.28)} Q ${f(F[0])} ${f(F[1] + sw * 0.38)} ${f(F[0] + sw * 1.02)} ${f(F[1] + sw * 0.28)} Q ${f(F[0] + sw * 0.9)} ${f(F[1] + sw * 0.62)} ${f(F[0])} ${f(F[1] + sw * 0.66)} Q ${f(F[0] - sw * 0.9)} ${f(F[1] + sw * 0.62)} ${f(F[0] - sw * 1.02)} ${f(F[1] + sw * 0.28)} Z`;
    // knee fold (detail) + hem cuff line (part)
    const kf = `<g opacity=".55">${tapered([K[0] - sd * 9 * s, K[1] - 4 * s], [K[0] - sd * 1 * s, K[1] + 2 * s], [K[0] + sd * 10 * s, K[1] - 6 * s], 0.3, 2 * s, 0.3, M[bottom].line)}</g>`;
    return Lb.svg + kf + shape(upper, shoe) + shape(sole, 'sole', { line: 'part', noUnder: true }) + `<path d="M ${f(F[0] - sw * 0.5)} ${f(F[1] - 4 * s)} Q ${f(F[0])} ${f(F[1] - 10 * s)} ${f(F[0] + sw * 0.5)} ${f(F[1] - 4 * s)}" ${detailLine(M[shoe].line)}/>`; };
  v += lift[0] > lift[1] ? drawLeg(1, lift[1]) + drawLeg(-1, lift[0]) : drawLeg(-1, lift[0]) + drawLeg(1, lift[1]);
  // torso
  const sw = B.shW, hw = B.hipW, hem = o.coat ? B.legs * 0.42 : 16;
  const torsoD = `M ${sx(-hw - (o.coat ? 10 : 0))} ${yh(hem)} Q ${sx(0)} ${yh(hem + 8)} ${sx(hw + (o.coat ? 10 : 0))} ${yh(hem)} C ${sx(hw + 6)} ${yh(-40)} ${sx(sw + 4)} ${ys(B.torso * 0.5)} ${sx(sw + 2)} ${ys(26)} Q ${sx(sw - 2)} ${ys(0)} ${sx(sw - 30)} ${ys(-2)} L ${sx(-sw + 30)} ${ys(-2)} Q ${sx(-sw + 2)} ${ys(0)} ${sx(-sw - 2)} ${ys(26)} C ${sx(-sw - 4)} ${ys(B.torso * 0.5)} ${sx(-hw - 6)} ${yh(-40)} ${sx(-hw - (o.coat ? 10 : 0))} ${yh(hem)} Z`;
  const neckD = `M ${sx(-15)} ${ys(-30)} L ${sx(15)} ${ys(-30)} L ${sx(17)} ${ys(10)} L ${sx(-17)} ${ys(10)} Z`;
  v += shape(neckD, skin, { soft: true, line: 'part' }) + castOnto(neckD, `M ${sx(-60)} ${ys(-120)} L ${sx(60)} ${ys(-120)} L ${sx(60)} ${ys(-24)} Q ${sx(0)} ${ys(-6)} ${sx(-60)} ${ys(-24)} Z`, 0, M[skin].shadow, 0.9);
  if (!o.coat) {
    const bx = [hx - (sw + 6) * s, shY, hx + (sw + 6) * s, hipY + hem * s];
    v += shape(torsoD, top, { fill: celBox(top, ...bx) });
    let inner = '';
    if (o.stripes) { const sf = celBox(o.stripes, ...bx); for (const k of [0.3, 0.55, 0.8]) { const yy = lerp(hipY, shY, k), wk = lerp(hw, sw, k) + 8; inner += `<path d="M ${f(hx - wk * s)} ${f(yy - 7 * s)} Q ${f(hx)} ${f(yy + 1 * s)} ${f(hx + wk * s)} ${f(yy - 7 * s)} L ${f(hx + wk * s)} ${f(yy + 7 * s)} Q ${f(hx)} ${f(yy + 15 * s)} ${f(hx - wk * s)} ${f(yy + 7 * s)} Z" fill="${sf}"/>`; } }
    // waist folds + hem line + crew collar
    inner += tapered([hx - hw * 0.7 * s, hipY - 8 * s], [hx - hw * 0.45 * s, hipY - 2 * s], [hx - hw * 0.15 * s, hipY - 9 * s], 0.3, 2 * s, 0.3, M[top].line);
    inner += tapered([hx + hw * 0.2 * s, hipY - 6 * s], [hx + hw * 0.45 * s, hipY + 1 * s], [hx + hw * 0.75 * s, hipY - 10 * s], 0.3, 2 * s, 0.3, M[top].line);
    v += clipTo(torsoD, inner) + `<path d="M ${sx(-hw)} ${yh(hem - 10)} Q ${sx(0)} ${yh(hem - 2)} ${sx(hw)} ${yh(hem - 10)}" ${detailLine(M[top].line)}/>`;
    v += `<path d="M ${sx(-24)} ${ys(-1)} Q ${sx(0)} ${ys(26)} ${sx(24)} ${ys(-1)}" fill="none" ${partLine()}/><path d="M ${sx(-28)} ${ys(2)} Q ${sx(0)} ${ys(34)} ${sx(28)} ${ys(2)}" ${detailLine(M[top].line)}/>`;
    // waistband
    v += shape(`M ${sx(-hw)} ${yh(26)} Q ${sx(0)} ${yh(34)} ${sx(hw)} ${yh(26)} L ${sx(hw)} ${yh(12)} Q ${sx(0)} ${yh(20)} ${sx(-hw)} ${yh(12)} Z`, bottom, { line: 'part', noUnder: true });
  } else { // the doctor: blue shirt + tie inside an open white coat
    v += shape(torsoD, 'shirtBlue');
    v += shape(`M ${sx(-10)} ${ys(14)} L ${sx(10)} ${ys(14)} L ${sx(14)} ${ys(B.torso * 0.75)} L ${sx(0)} ${ys(B.torso * 0.85)} L ${sx(-14)} ${ys(B.torso * 0.75)} Z`, 'tie', { line: 'part', noUnder: true });
    const coatL = `M ${sx(-hw - 10)} ${yh(hem)} Q ${sx(-hw * 0.5)} ${yh(hem + 6)} ${sx(-6)} ${yh(hem + 2)} L ${sx(-14)} ${ys(B.torso * 0.62)} L ${sx(-34)} ${ys(4)} L ${sx(-sw + 30)} ${ys(-2)} Q ${sx(-sw + 2)} ${ys(0)} ${sx(-sw - 2)} ${ys(26)} C ${sx(-sw - 4)} ${ys(B.torso * 0.5)} ${sx(-hw - 6)} ${yh(-40)} ${sx(-hw - 10)} ${yh(hem)} Z`;
    const coatR = coatL.replace(/M ([\d.-]+)/, (m) => m).split(' ').map((t) => t); // mirrored below
    const mir = (d) => d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m, a, b) => `${f(2 * hx - +a)} ${b}`);
    v += shape(coatL, 'coat') + shape(mir(coatL), 'coat');
    v += `<path d="M ${sx(-34)} ${ys(4)} L ${sx(-50)} ${ys(40)} L ${sx(-22)} ${ys(B.torso * 0.5)}" fill="none" ${partLine()}/><path d="M ${sx(34)} ${ys(4)} L ${sx(50)} ${ys(40)} L ${sx(22)} ${ys(B.torso * 0.5)}" fill="none" ${partLine()}/>`;
    v += `<rect x="${sx(26)}" y="${ys(B.torso * 0.4)}" width="${f(34 * s)}" height="${f(30 * s)}" rx="${f(3 * s)}" fill="none" ${partLine(M.coat.line)}/><path d="M ${sx(34)} ${ys(B.torso * 0.38)} L ${sx(34)} ${ys(B.torso * 0.48)}" stroke="#3a6aa0" stroke-width="${f(5 * s)}" stroke-linecap="round"/>`;
    v += `<rect x="${sx(-30)}" y="${ys(B.torso * 0.32)}" width="${f(26 * s)}" height="${f(16 * s)}" rx="${f(2 * s)}" fill="${M.trim.base}" ${PART}/>`;
  }
  // arms: sleeve (top or coat) + forearm (skin, or coat sleeve for the doctor) + mitten hand; arm shadow onto torso
  const arm = (sd, a) => { const S = [hx + sd * (sw - 10) * s, shY + 24 * s], E = [S[0] + sd * Math.sin(a[0]) * B.ua * s, S[1] + Math.cos(a[0]) * B.ua * s], H = [E[0] + sd * Math.sin(a[0] + a[1]) * B.fa * s, E[1] + Math.cos(a[0] + a[1]) * B.fa * s];
    const sl = o.coat ? 'coat' : top, fore = o.coat ? 'coat' : skin, aw = B.armW * s;
    const Lb = limb([{ A: S, B: E, wa: aw, wb: aw * 0.86, mat: sl }, { A: E, B: H, wa: aw * 0.8, wb: aw * 0.7, mat: fore, soft: !o.coat }]);
    const dx = H[0] - E[0], dy = H[1] - E[1], l = Math.hypot(dx, dy) || 1, cuff = o.coat ? [H[0] - dx / l * 14 * s, H[1] - dy / l * 14 * s] : [E[0] + dx / l * 4 * s, E[1] + dy / l * 4 * s], nx = -dy / l, ny = dx / l, cw = (o.coat ? aw * 0.72 : aw * 0.82) / 2;
    let w = Lb.svg + `<path d="M ${f(cuff[0] + nx * cw)} ${f(cuff[1] + ny * cw)} L ${f(cuff[0] - nx * cw)} ${f(cuff[1] - ny * cw)}" ${partLine()}/>`;
    w += tapered([E[0] - nx * aw * 0.3, E[1] - ny * aw * 0.3 - 6 * s], [E[0] - nx * aw * 0.05, E[1] - 2 * s], [E[0] + nx * aw * 0.25, E[1] + ny * aw * 0.25 - 4 * s], 0.3, 1.8 * s, 0.3, M[sl].line);
    const hr = 19 * s * (o.body === 'adult' ? 1.15 : 1), thumbX = H[0] - sd * hr * 0.75;
    w += shape(`M ${f(thumbX - hr * 0.4)} ${f(H[1] - hr * 0.3)} a ${f(hr * 0.42)} ${f(hr * 0.42)} 0 1 0 ${f(hr * 0.84)} 0 a ${f(hr * 0.42)} ${f(hr * 0.42)} 0 1 0 ${f(-hr * 0.84)} 0 Z`, skin, { soft: true, line: 'part' }) + shape(`M ${f(H[0] - hr)} ${f(H[1])} a ${f(hr)} ${f(hr * 1.05)} 0 1 0 ${f(hr * 2)} 0 a ${f(hr)} ${f(hr * 1.05)} 0 1 0 ${f(-hr * 2)} 0 Z`, skin, { soft: true });
    return { svg: w, upper: capsule(S, E, aw, aw * 0.86), H }; };
  const AL = arm(-1, P.arms[0]), AR = arm(1, P.arms[1]);
  // cast shadows of the arms onto the torso where they overlap (offset away from the key light)
  const armsDown = (P.arms[0][0] < 1.2) || (P.arms[1][0] < 1.2);
  if (armsDown) v += castOnto(torsoD, AL.upper + ' ' + AR.upper, 9 * s, M[o.coat ? 'coat' : top].shadow, 0.45);
  const hy = shY - HR * 0.92 + hl[1], H = head(hx + hl[0], hy, HR, { variant: o.variant || (o.body === 'adult' ? 'adult' : 'kid'), ex: P.ex, mouth: P.mouth, look: P.look, blink: P.blink, skin, hair: o.hair, hairStyle: o.hairStyle, iris: o.iris, hairLag: P.hairLag, tilt, thickBrows: o.thickBrows });
  const armsUp = P.arms[0][0] > 1.6 || P.arms[1][0] > 1.6;
  v += armsUp ? H.svg + AL.svg + AR.svg : AL.svg + AR.svg + H.svg;
  // transforms: breathing (scaleY at the feet), squash/stretch (≤6 %), tilt about the feet
  const br = P.breath || 1, sq = clamp(P.squash || 0, -0.06, 0.06);
  const tr = `translate(${f(x)} ${f(y)}) rotate(${f(tilt * 57.3)}) scale(${(1 + sq).toFixed(4)} ${(br * (1 - sq)).toFixed(4)}) translate(${f(-x)} ${f(-y)})`;
  const rot = (p) => { const c = Math.cos(tilt), sn = Math.sin(tilt), dx = p[0] - x, dy = (p[1] - y) * br * (1 - sq); return [x + dx * (1 + sq) * c - dy * sn, y + dx * (1 + sq) * sn + dy * c]; };
  return { svg: `${contactShadow(x, y + 6 * s, 210 * s, P.air ? 1 : 0)}<g transform="${tr}">${v}</g>`, hL: rot(AL.H), hR: rot(AR.H), head: rot([hx + hl[0], hy]), headR: HR };
}
// ---------- the baby (in a swaddle, sitting up in the cot) ----------
export function baby(x, y, s, P) {
  const r = 92 * s;
  let v = '';
  const body = `M ${f(x - 120 * s)} ${f(y)} C ${f(x - 150 * s)} ${f(y - 160 * s)} ${f(x - 90 * s)} ${f(y - 230 * s)} ${f(x)} ${f(y - 232 * s)} C ${f(x + 90 * s)} ${f(y - 230 * s)} ${f(x + 150 * s)} ${f(y - 160 * s)} ${f(x + 120 * s)} ${f(y)} Z`;
  v += shape(body, 'swaddle');
  v += clipTo(body, tapered([x - 110 * s, y - 150 * s], [x - 10 * s, y - 70 * s], [x + 100 * s, y - 175 * s], 1, 5 * s, 1, M.swaddle.line) + tapered([x - 90 * s, y - 60 * s], [x, y - 20 * s], [x + 95 * s, y - 70 * s], 1, 4 * s, 1, M.swaddle.line) + [0, 1, 2, 3, 4].map((i) => `<circle cx="${f(x - 70 * s + i * 35 * s)}" cy="${f(y - 110 * s + (i % 2) * 22 * s)}" r="${f(6 * s)}" fill="${M.swaddle.highlight}"/>`).join(''));
  const hy = y - 240 * s;
  v += castOnto(body, `M ${f(x - r)} ${f(hy)} a ${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0 a ${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0 Z`, 16 * s, M.swaddle.shadow, 0.6);
  const H = head(x, hy, r, { variant: 'baby', ex: P.ex || 'pout', mouth: P.mouth, look: P.look, blink: P.blink, skin: 'skinBaby', hair: 'hairBaby', hairStyle: 'tuft', thickBrows: true });
  v += H.svg;
  const br = P.breath || 1;
  return { svg: `${contactShadow(x, y + 4, 280 * s)}<g transform="translate(${f(x)} ${f(y)}) scale(1 ${br.toFixed(4)}) translate(${f(-x)} ${f(-y)})">${v}</g>`, head: [x, hy], r };
}
// identities
export const KID = { body: 'kid', top: 'shirtRed', bottom: 'jeans', hair: 'hairKid', hairStyle: 'messy', iris: 'irisBrown' };
export const BULLY = { body: 'kid', top: 'shirtGreen', bottom: 'trousersDark', hair: 'hairBully', hairStyle: 'buzz', iris: 'irisBrown', stripes: 'stripe' };
export const DOCTOR = { body: 'adult', top: 'coat', bottom: 'trousersGrey', hair: 'hairDoc', hairStyle: 'sidePart', iris: 'irisGreen', coat: true, variant: 'adult' };
