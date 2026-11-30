// Shot router for "What If You Were Reborn as Your Biggest Enemy's Baby?". Every shot: a set from sets.mjs, the cast
// from cast.mjs, props from props.mjs, all through the shared style system. Each narration beat picks a composition by
// its words; camera always moves (push / pan / pull); a new image at every beat (≤ ~3.5 s).
import { figure, baby } from '../../ifsuperpower/src/characters/figure.mjs';
import { label, serif, puff, contactShadow } from '../../ifsuperpower/src/lib/components.mjs';
import { M } from '../../ifsuperpower/src/style/palette.mjs';
import { OUT } from '../../ifsuperpower/src/style/lines.mjs';
import * as SETS from './sets.mjs';
import * as C from './cast.mjs';
import { starLamp, stopwatch, clipboard, cake, balloons, flute, phone, flashlight, rocketDrawing, poster, whistle, blocks, umbrella, foam, hud, bubble } from './props.mjs';
import { setNow, compose, camAt, alive, walkP, runP, P, f, clamp, lerp, sm, easeInOut, easeOut, rand, spring, blink, breath } from './base.mjs';

const has = (l, ...w) => w.some((x) => l.toLowerCase().includes(x.toLowerCase()));
// chapter data: chip, age, grudge (or a stat), bubble (shown on the beat that contains `on`)
export const CH = {
  toast: { chap: '0 · The Toast', age: 22, grudge: 100, bub: ['DEREK?!', 'uninvited guest'] },
  notyou: { chap: 'I · Not You', age: 0, grudge: 100, bub: ['NOT YOU!', 'Hi, little champ'] },
  stopwatch: { chap: 'II · The Stopwatch', age: 0, stat: 'NAPS: TIMED', bub: ['STOP TIMING!', 'Ninety-one minutes'] },
  plans: { chap: 'III · Plan 1, 2, 3', age: 1, grudge: 100, to: 82, at: 'Grudge: eighty-two', bub: ['LOOK AT ME!', 'not a single person'] },
  lamp: { chap: 'IV · The Star Lamp', age: 1, stat: 'SECRETS: 1', grudge2: 70, at: 'Grudge: seventy', bub: ["THAT'S MINE.", "It's your lamp"] },
  coach: { chap: 'V · Coach Cole', age: 3, grudge: 70, to: 55, at: 'Grudge: fifty-five', bub: ['STOP IT.', 'Second is just'] },
  posters: { chap: 'VI · The Posters', age: 5, grudge: 55, to: 40, at: 'Your whole chest', bub: ['PRIYA?!', 'Out comes'] },
  race: { chap: 'VII · The Race', age: 7, grudge: 40, to: 28, at: 'You stop. You help', bub: ['YOUR TURN.', 'Derek is the first person'] },
  bench: { chap: 'VIII · The Bench', age: 8, grudge: 28, to: 8, at: 'Two long, one short', bub: ['TWO LONG, ONE SHORT.', 'press the switch'] },
  second: { chap: 'IX · Second Life', age: 8, grudge: 8, to: 0, at: 'You hold out a hand', bub: ['STAY.', '"Stay."'] },
};
let LINE = '', K = 0, N = 1, DUR = 3, G = 0;
const cams = (t, k, wide, close) => { const p = easeInOut(t / DUR), m = k % 4; // four camera moves, picked per beat
  if (m === 0) return camAt(lerp(wide.z, wide.z * 1.07, p), wide.cx, wide.cy);
  if (m === 1) return camAt(close.z * lerp(1, 1.06, p), close.cx, close.cy);
  if (m === 2) return camAt(wide.z * 1.04, lerp(wide.cx - 70, wide.cx + 70, p), wide.cy);
  return camAt(lerp(close.z * 1.12, close.z, p), lerp(close.cx + 30, close.cx, p), close.cy); };
const fig = (x, y, s, pose, who) => figure(x, y, s, pose, who).svg;
const holding = (x, y, s, ex, babyEx, who = C.DEREK, t = 0, seed = 5) => { const D = figure(x, y, s, alive(t, seed, ex, P.cradle), who), cy = D.hL[1];
  return D.svg + baby(x + 4 * s, cy + 40 * s, 0.42 * s, { ex: babyEx, blink: blink(t, 41), breath: breath(t, 41) }, C.BABY).svg; };
const tod = (x, y, s, ex, arms, t, extra = {}) => fig(x, y, s, alive(t, 61, ex, arms, extra), C.TODDLER);
const kid = (x, y, s, ex, arms, t, extra = {}) => fig(x, y, s, alive(t, 62, ex, arms, extra), C.KID);
const sepia = `<rect width="1920" height="1080" fill="#d8b88a" opacity=".35" style="mix-blend-mode:multiply"/><rect width="1920" height="1080" fill="#f4e2c0" opacity=".18"/>`;
const flash = (k) => `<rect width="1920" height="1080" fill="#fffaf0" opacity="${f(clamp(k))}"/>`;
const words = (txt, x, y, size = 96, col = '#fff', t0 = 0, t = 1, rot = -3) => { if (t < t0) return ''; const k = spring((t - t0) * 1.4), hw = txt.length * size * 0.3; if (y < 250 && x + hw > 1440) { if (x - hw > 60 && hw < 700) x = Math.min(x, 1420 - hw); else y = 290; }
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${f(0.6 + 0.4 * k)})"><text text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="${size}" fill="${col}" stroke="${OUT}" stroke-width="${size / 11}" paint-order="stroke">${txt}</text></g>`; };

// ---------- 0 · The Toast ----------
function toast(t) { const S = SETS.party(G), l = LINE, k = K;
  const guests = C.GUESTS.map((g, i) => fig(220 + i * 140 + (i > 1 ? 900 : 0), 860 - (i % 2) * 20, 0.62, alive(t, 70 + i, has(l, 'laughs') ? 'grin' : 'smile', has(l, 'laughs') ? P.clap(t + i) : P.rest), g)).join('');
  const you = (ex, arms = P.rest, extra = {}) => fig(1000, 935, 0.82, alive(t, 1, ex, arms, extra), C.YOU22), der = (ex, arms = P.rest, x = 1460) => fig(x, 900, 0.82, alive(t, 2, ex, arms), C.DEREK22);
  const cakeL = (lit = 1) => `<rect x="560" y="900" width="300" height="26" rx="8" fill="${M.white.base}" stroke="${OUT}" stroke-width="4"/><rect x="580" y="926" width="14" height="60" fill="#8a6444"/><rect x="826" y="926" width="14" height="60" fill="#8a6444"/>` + cake(710, 900, 0.75, 3, lit, G);
  if (has(l, 'One bright flash')) return compose(S, camAt(1.3 + 0.2 * t, 960, 640), guests + you('neutral', P.rest, { blink: 1 }) + cakeL(0), { over: flash(0.25 + t / DUR) });
  if (has(l, 'You wish', 'anyone but Derek')) return compose(S, camAt(2.6 + 0.2 * t / DUR, 880, 560), you('clench', P.rest, { blink: 1 }) + cakeL(1));
  if (has(l, 'blow out', 'smile with your teeth')) { const lit = has(l, 'blow') ? clamp(1 - (t - DUR * 0.5) / 0.4) : 1; return compose(S, cams(t, k, { z: 1.1, cx: 900, cy: 640 }, { z: 2.0, cx: 820, cy: 640 }), guests + you(t > DUR * 0.45 && has(l, 'blow') ? 'neutral' : 'grin', P.rest, has(l, 'blow') && t > DUR * 0.45 ? { mouth: 'o' } : {}) + cakeL(lit) + (lit < 1 ? `<path d="M 710 760 q 10 -40 -6 -80 q 20 30 12 80" stroke="#d8d0c8" stroke-width="6" fill="none" opacity="${f(1 - lit)}"/>` : '')); }
  if (has(l, 'whole room laughs')) return compose(S, camAt(1.0 + 0.08 * t / DUR, lerp(700, 1200, t / DUR), 600), guests + you('angry') + der('grin', P.clap(t)) + cakeL());
  if (has(l, 'taps his glass', 'A toast')) return (() => { const D = figure(1460, 900, 0.82, alive(t, 2, 'smug', P.toast), C.DEREK22); return compose(S, cams(t, k, { z: 1.25, cx: 1300, cy: 600 }, { z: 2.4, cx: 1460, cy: 520 }), guests + you('angry') + D.svg + flute(D.hR[0], D.hR[1] + 4, 0.9) + cakeL()); })();
  if (has(l, 'night-light', 'shaped like a star') && !has(l, 'toast')) return compose(SETS.purpleRoom(G, 0.85), camAt(2.2 + 0.3 * t / DUR, 960, 590), starLamp(960, 760, 1.6, 1, G)) + words('A STAR NIGHT-LIGHT', 960, 200, 70, '#fff', 0.3, t);
  if (has(l, 'valedictorian', 'job offer')) { const job = has(l, 'job'); return compose(S, camAt(1.3 + 0.08 * t / DUR, 1100, 560), fig(900, 900, 0.82, alive(t, 1, 'angry'), C.YOU22) + fig(1300, 900, 0.82, alive(t, 2, 'smug', job ? P.holdOut : P.cheer), C.DEREK22) + (job ? `<rect x="1180" y="640" width="200" height="120" fill="${M.paper.base}" stroke="${OUT}" stroke-width="4"/><text x="1280" y="695" text-anchor="middle" font-family="Liberation Mono" font-weight="bold" font-size="20" fill="#2e221c">JOB OFFER</text><text x="1280" y="730" text-anchor="middle" font-family="Liberation Mono" font-size="16" fill="#7a6a58">to: YOU</text>` : `<rect x="1180" y="300" width="240" height="60" rx="8" fill="#e8c86a" stroke="${OUT}" stroke-width="4"/><text x="1300" y="342" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="30" fill="#2e221c">#1</text>`), { over: sepia }) + words(job ? 'HIS JOB. YOUR NAME.' : 'VALEDICTORIAN: DEREK', 960, 190, 64, '#fff', 0.2, t); }
  if (has(l, 'uninvited', 'Derek Cole')) { const x = lerp(1900, 1460, easeOut(t / 1.4)); return compose(S, camAt(1.1, 1200, 600), guests + you('shock') + cakeL() + fig(x, 900, 0.82, { ...walkP(t), ex: 'smug', blink: blink(t, 2) }, C.DEREK22), { front: t > 1 ? label(1000, 330, 'DEREK COLE', 1240, 360, x - 70, 470, clamp((t - 1) / 0.3)) : '' }); }
  if (has(l, 'Candles, balloons')) return compose(S, cams(t, k, { z: 1.0, cx: 960, cy: 600 }, { z: 2.4, cx: 710, cy: 760 }), guests + you('smile') + cakeL());
  return compose(S, camAt(1.0 + 0.06 * t / DUR, 960, 600), guests + you(t > 1 ? 'smile' : 'neutral') + cakeL()) + (k === 0 ? serif(960, 200, 'AGE 22', 110, 'middle', clamp(t / 0.5)) : ''); }

// ---------- I · Not You ----------
function notyou(t) { const S = SETS.maternity(G), l = LINE, k = K;
  const maya = (ex) => fig(980, 880, 0.78, alive(t, 3, ex, P.holdOut), C.MAYA_GOWN);
  const linda = (ex, x = 1500) => { const L = figure(x, 900, 0.85, alive(t, 7, ex, [[0.16, -0.3], [0.9, -1.9]]), C.LINDA); return L.svg + clipboard(L.hR[0] + 6, L.hR[1] - 30, 0.9, has(l, 'stars') ? 2 : 0); };
  if (has(l, 'ceiling is gigantic', 'open your eyes')) return compose(S, camAt(1.6 - 0.3 * t / DUR, 960, 520), `<ellipse cx="960" cy="60" rx="300" ry="60" fill="#fff8e0" opacity=".8"/>` + baby(960, 1180, 1.25, { ex: t < 0.6 ? 'neutral' : 'shock', blink: t < 0.6 ? 1 - t / 0.6 : 0 }, C.BABY).svg);
  if (has(l, 'hands are tiny')) return compose(S, camAt(1.6 + 0.15 * t / DUR, 960, 620), baby(960, 1000, 1.0, { ex: 'shock', look: [0, 0.6] }, C.BABY).svg + `<ellipse cx="860" cy="800" rx="30" ry="25" fill="${M.skinBaby.base}" stroke="${OUT}" stroke-width="4"/><ellipse cx="1060" cy="800" rx="30" ry="25" fill="${M.skinBaby.base}" stroke="${OUT}" stroke-width="4"/>`) + words('TINY.', 1300, 300, 110, '#fff', 0.2, t);
  if (has(l, 'leaning over you', 'Older beard', 'same smirk')) return compose(S, camAt(1.2, 960, 520, { rot: 4 }), fig(960, 1420, 1.25, alive(t, 2, has(l, 'smirk') ? 'smug' : 'grin', P.cradle), C.DEREK) + baby(960, 1270, 0.8, { ex: 'shock' }, C.BABY).svg);
  if (has(l, 'Hi, little champ', "I'm your dad")) return compose(S, cams(t, k, { z: 1.2, cx: 1000, cy: 560 }, { z: 2.1, cx: 1000, cy: 470 }), maya('smile') + holding(1260, 905, 0.85, 'grin', 'shock', C.DEREK, t)) + bubble(1240, 220, 560, 170, 1200, 470, 'NOT YOU!', 0.4, t);
  if (has(l, 'Absolutely not', 'Waaah')) return compose(S, camAt(2.6 + 0.3 * t / DUR, 1260, 500), holding(1260, 905, 0.85, 'smile', has(l, 'Waaah') ? 'shock' : 'angry', C.DEREK, t)) + (has(l, 'Waaah') ? words('WAAAH!', 1460, 300, 120, '#fff', 0.2, t) : words('"ABSOLUTELY NOT."', 1300, 260, 70, '#fff', 0.2, t));
  if (has(l, 'Maya', 'new mom', 'lovely')) return compose(S, cams(t, k, { z: 1.4, cx: 980, cy: 520 }, { z: 2.6, cx: 980, cy: 420 }), maya(has(l, 'worse') ? 'smile' : 'grin')) + (has(l, 'Maya cries') ? `` : '');
  if (has(l, 'throw a punch', 'You miss', 'slap yourself')) { const hit = has(l, 'slap'); return compose(S, camAt(2.3, 1260, 520, { sx: hit && t < 0.4 ? Math.sin(t * 60) * 10 : 0 }), holding(1260, 905, 0.85, 'smile', hit ? 'pout' : 'angry', C.DEREK, t)) + words(hit ? 'BONK.' : 'POW!', 1550, 320, 110, '#fff', 0.15, t, 6); }
  if (has(l, 'great arm')) return compose(S, camAt(1.8 + 0.15 * t / DUR, 1260, 540), holding(1260, 905, 0.85, 'grin', 'angry', C.DEREK, t));
  if (has(l, 'burrito', 'furious')) return compose(S, camAt(2.0 - 0.2 * t / DUR, 960, 760), baby(960, 1000, 1.25, { ex: 'angry', breath: breath(t, 41) }, C.BABY).svg) + words('22 YEARS OLD, INSIDE', 960, 170, 64, '#fff', 0.3, t);
  if (has(l, 'Linda', 'old boss')) return compose(S, camAt(1.3 + 0.08 * t / DUR, 1400, 560), maya('smile') + linda('neutral'), { front: label(1060, 330, 'LINDA · OLD BOSS', 1200, 360, 1460, 470, clamp((t - 0.4) / 0.3)) });
  if (has(l, 'early', 'Typical')) return compose(S, camAt(2.4, 1500, 470), linda('smug'));
  if (has(l, 'performance review', 'Two stars')) { const L = figure(1500, 900, 0.85, alive(t, 7, 'smug', [[0.16, -0.3], [0.9, -1.9]]), C.LINDA); return compose(S, camAt(2.4, L.hR[0] - 60, L.hR[1] - 80), L.svg + clipboard(L.hR[0] + 6, L.hR[1] - 30, 0.9, 2)) + words('★★☆☆☆', 960, 200, 100, M.lampStar.base, 0.3, t, 0); }
  return compose(S, cams(t, k, { z: 1.1, cx: 1000, cy: 580 }, { z: 2.0, cx: 1100, cy: 520 }), maya('smile') + holding(1260, 905, 0.85, 'grin', 'angry', C.DEREK, t) + linda('neutral', 1650)); }

// ---------- II · The Stopwatch ----------
function stopwatchS(t) { const l = LINE, k = K;
  const crib = (ex, extra = '') => { const S = SETS.purpleRoom(G, 0); return compose(S, cams(t, k, { z: 1.15, cx: 960, cy: 640 }, { z: 2.3, cx: 960, cy: 700 }), baby(960, 960, 0.8, { ex, blink: blink(t, 41), breath: breath(t, 41) }, C.BABY).svg + extra, { front: S.cotFront }); };
  const derW = (ex, arms, S, x = 1350) => { const D = figure(x, 900, 0.85, alive(t, 2, ex, arms), C.DEREK); return D.svg + stopwatch(D.hR[0], D.hR[1] - 12, 1.1, t * 6); };
  if (has(l, 'three things')) return crib('pout') + words('1 · 2 · 3', 960, 220, 110, '#fff', 0.2, t, 0);
  if (has(l, 'times everything', 'Feedings', 'silver stopwatch', 'breathe')) { const S = SETS.purpleRoom(G, 0); return compose(S, has(l, 'silver') ? camAt(3.2 + 0.3 * t / DUR, 1440, 520) : cams(t, k, { z: 1.1, cx: 1100, cy: 600 }, { z: 2.0, cx: 1300, cy: 520 }), baby(960, 960, 0.8, { ex: 'angry' }, C.BABY).svg + derW(has(l, 'breathe') ? 'neutral' : 'focus', [[0.16, -0.3], [0.9, -1.8]], S), { front: S.cotFront }) + (has(l, 'Feedings') ? words('FEEDINGS · BURPS · NAPS', 960, 180, 60, '#fff', 0.2, t, 0) : ''); }
  if (has(l, 'beat your record', 'Personal best', 'Ninety minutes')) { const S = SETS.purpleRoom(G, 0); return compose(S, camAt(1.3, 1200, 560), baby(960, 960, 0.8, { ex: 'angry' }, C.BABY).svg + derW('grin', P.cheer, S), { front: S.cotFront }) + words('90:00', 1500, 230, 120, M.lampStar.base, 0.2, t, 0); }
  const S2 = SETS.clinic(G);
  const ok = (ex) => { const O = figure(1350, 905, 0.88, alive(t, 8, ex, [[0.16, -0.3], [0.9, -1.9]]), C.OKAFOR); return O.svg + clipboard(O.hR[0] + 4, O.hR[1] - 30, 0.85); };
  if (has(l, 'pediatrician', 'Okafor', 'landlord')) return compose(S2, camAt(1.2 + 0.08 * t / DUR, 1100, 580), holding(780, 905, 0.85, 'smile', 'pout', C.DEREK, t) + ok('neutral'), { front: label(820, 300, 'DR. OKAFOR · OLD LANDLORD', 1180, 330, 1330, 440, clamp((t - 0.4) / 0.3)) });
  if (has(l, 'over his glasses', 'bathroom door', 'still owe')) return compose(S2, camAt(2.6 + 0.2 * t / DUR, 1350, 480), ok('smug')) + (has(l, 'owe') ? words('"THE BATHROOM DOOR."', 960, 200, 64, '#fff', 0.3, t) : '');
  if (has(l, 'You scream', 'Ninety-one')) return compose(S2, camAt(1.7, 1000, 560, { sx: t < 0.5 ? Math.sin(t * 50) * 8 : 0 }), holding(900, 905, 0.85, 'grin', 'shock', C.DEREK, t) + ok('neutral') + stopwatch(1070, 640, 1.0, t * 6)) + words('91:00', 1500, 230, 110, M.lampStar.base, 0.2, t, 0) + bubble(260, 220, 620, 170, 800, 520, 'STOP TIMING!', 0.5, t);
  const S3 = SETS.studio(G);
  const brad = (ex, x = 1300) => fig(x, 905, 0.9, alive(t, 9, ex, has(l, 'yelling', 'lifestyle') ? P.cheer : P.hips), C.BRAD);
  const babies = [500, 820, 1140, 1460].map((x, i) => baby(x, 900, 0.5, { ex: i === 1 ? 'angry' : 'grin', blink: blink(t, 80 + i) }, i === 1 ? C.BABY : { swaddle: ['swaddle', 'gown', 'stripe', 'sweaterTeal'][i], hair: 'hairDark', hairStyle: 'tuft' }).svg).join('');
  if (has(l, 'Baby and Me', 'Brad', 'gym instructor')) return compose(S3, camAt(1.1 + 0.07 * t / DUR, 1100, 560), brad('grin'), { front: label(500, 300, 'BRAD · OLD GYM TEACHER', 860, 330, 1230, 430, clamp((t - 0.4) / 0.3)) });
  if (has(l, 'mirror', 'Tummy time is a lifestyle', 'writes it down')) return compose(S3, has(l, 'writes') ? camAt(1.6, 760, 560) : camAt(2.2 + 0.2 * t / DUR, 1300, 480), brad('grin') + (has(l, 'writes') ? fig(700, 905, 0.85, alive(t, 2, 'focus', [[0.9, -1.5], [0.16, -0.3]]), C.DEREK) + `<rect x="650" y="600" width="90" height="110" rx="6" fill="${M.paper.base}" stroke="${OUT}" stroke-width="4"/>` : '')) + (has(l, 'lifestyle') ? words('"TUMMY TIME IS A LIFESTYLE!"', 960, 190, 64, '#fff', 0.2, t) : '');
  if (has(l, 'tummy time, furious', 'room full of babies', 'embarrassing')) return compose(S3, cams(t, k, { z: 1.05, cx: 980, cy: 640 }, { z: 2.4, cx: 820, cy: 760 }), babies);
  if (has(l, 'race', 'sign up')) return compose(S3, camAt(2.6 - 0.3 * t / DUR, 820, 760), babies) + words("YOU DIDN'T SIGN UP.", 960, 190, 70, '#fff', 0.4, t);
  return crib('angry'); }

// ---------- III · Plan 1, 2, 3 ----------
function plans(t) { const l = LINE, k = K, S = SETS.living(G, 0);
  const der = (ex, arms = P.rest, x = 1300) => fig(x, 905, 0.85, alive(t, 2, ex, arms), C.DEREK), may = (ex, x = 1600) => fig(x, 905, 0.8, alive(t, 3, ex), C.MAYA);
  if (has(l, 'At one', 'tell him who you are')) return compose(S, cams(t, k, { z: 1.1, cx: 960, cy: 620 }, { z: 2.2, cx: 760, cy: 760 }), tod(760, 905, 1.0, 'focus', P.rest, t) + der('smile'));
  if (has(l, 'crayons', 'lopsided rocket', 'third grade')) return compose(S, camAt(1.7 + 0.1 * t / DUR, 860, 700), tod(760, 905, 1.0, 'focus', P.holdOut, t) + rocketDrawing(900, 820, 0.9)) + words('PLAN 1', 300, 200, 90, M.lampStar.base, 0, t, -4);
  if (has(l, 'potato with legs', 'tilts his head')) return compose(S, camAt(1.5, 1100, 560), tod(760, 905, 1.0, 'angry', P.rest, t) + fig(1250, 905, 0.85, alive(t, 2, 'neutral', [[1.0, -0.9], [0.16, -0.3]], { tilt: -0.08 }), C.DEREK) + rocketDrawing(1120, 600, 0.8, -12)) + words('"A POTATO?"', 1400, 220, 80, '#fff', 0.3, t);
  if (has(l, 'secret knock', 'crib bars', 'rhythm')) { const S2 = SETS.purpleRoom(G, 0), knock = Math.floor(t * 3) % 3; return compose(S2, cams(t, k, { z: 1.4, cx: 960, cy: 660 }, { z: 2.3, cx: 960, cy: 700 }), tod(960, 960, 0.85, 'clench', [[1.2, -1.2], [1.2, -1.2]], t, { bob: knock === 2 ? 4 : 0 }) + (has(l, 'Maya', 'rhythm') ? fig(1500, 905, 0.8, alive(t, 3, 'grin', P.clap(t)), C.MAYA) : ''), { front: S2.cotFront }) + words('— — ·', 960, 190, 110, '#fff', 0.1, t, 0) + (has(l, 'knock') ? words('PLAN 2', 300, 200, 90, M.lampStar.base, 0, t, -4) : ''); }
  if (has(l, 'bath foam', 'bubbles', 'erases')) { const S3 = SETS.bathroom(G); return compose(S3, cams(t, k, { z: 1.4, cx: 960, cy: 680 }, { z: 2.4, cx: 960, cy: 640 }), tod(960, 860, 0.85, 'focus', [[1.1, -1.0], [1.1, -1.0]], t) + `<rect x="360" y="790" width="1200" height="150" rx="50" fill="${M.white.base}" stroke="${OUT}" stroke-width="5"/><rect x="380" y="900" width="1160" height="30" rx="15" fill="${M.white.shadow}"/>` + foam(960, 790, 1.1, t) + (has(l, 'erases') ? fig(1450, 905, 0.85, alive(t, 2, 'smile', [[1.3, -0.8], [0.16, -0.3]]), C.DEREK) : `<text x="960" y="730" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="60" fill="#7ab8d8" opacity=".8">I'M Y</text>`)) + (has(l, 'Plan three') ? words('PLAN 3', 300, 200, 90, M.lampStar.base, 0, t, -4) : ''); }
  if (has(l, 'his phone', 'eleven minutes', 'talkative', 'saying nothing')) return compose(S, camAt(2.0 + 0.2 * t / DUR, 860, 680), tod(820, 905, 1.0, has(l, 'nothing') ? 'pout' : 'clench', [[1.0, -1.3], [0.16, -0.3]], t) + phone(900, 760, 1.4)) + words(has(l, 'eleven') ? 'CALLING: GRANDMA · 11:00' : 'PLAN 4', has(l, 'eleven') ? 960 : 300, 200, has(l, 'eleven') ? 64 : 90, has(l, 'eleven') ? '#fff' : M.lampStar.base, 0, t, -3);
  if (has(l, 'soaked', 'crayon', 'suspects')) return compose(S, camAt(1.3, 960, 620), tod(860, 905, 1.0, 'pout', P.rest, t) + der('smile') + may('smile')) + bubble(280, 220, 600, 170, 820, 560, 'LOOK AT ME!', 0.3, t);
  if (has(l, 'towels you off', 'humming', 'relaxing')) return compose(S, camAt(1.9 + 0.1 * t / DUR, 1100, 580), tod(1000, 905, 1.0, has(l, 'relaxing') ? 'smile' : 'pout', P.rest, t) + fig(1250, 905, 0.85, alive(t, 2, 'smile', [[1.2, -1.4], [1.2, -1.4]]), C.DEREK) + `<path d="M 1040 640 q 60 -30 120 0 l -10 90 q -50 20 -100 0 Z" fill="${M.white.base}" stroke="${OUT}" stroke-width="4"/>`) + words('♪ ♫', 1400, 260, 90, '#fff', 0.2, t, 8);
  if (has(l, 'Grudge', 'blame the bubbles')) return compose(S, camAt(2.6, 900, 640), tod(900, 905, 1.0, 'pout', P.rest, t)) + words('82%', 1350, 300, 150, '#e8a23a', 0.2, t, 0);
  return compose(S, cams(t, k, { z: 1.1, cx: 960, cy: 620 }, { z: 2.0, cx: 860, cy: 700 }), tod(820, 905, 1.0, 'angry', P.rest, t) + der('smile') + may('smile')); }

// ---------- IV · The Star Lamp ----------
function lampS(t) { const l = LINE, k = K;
  const dark = has(l, 'power cuts', 'flashlight', 'plugs it in', 'heart stops', "It's your lamp", 'cracked', 'lost the night', 'Why does', 'sits on the floor', 'mumbles', 'thinks you', "You're not", 'detective');
  const S = SETS.purpleRoom(G, dark ? 1 : 0), lampOn = !has(l, 'power cuts', 'flashlight'), lamp = (x = 1520, y = 900, s = 1.0) => starLamp(x, y, s, lampOn && dark ? 1 : lampOn ? 0.4 : 0, G);
  const crib = (ex, extra = '', cam) => compose(S, cam || cams(t, k, { z: 1.15, cx: 1100, cy: 640 }, { z: 2.2, cx: 960, cy: 700 }), tod(960, 960, 0.85, ex, P.rest, t) + extra, { front: S.cotFront });
  if (has(l, 'power cuts', 'flashlight', 'drawer')) return crib('shock', fig(1500, 905, 0.85, { ...walkP(t), ex: 'worried', arms: [[0.16, -0.3], [1.4, -0.2]] }, C.DEREK) + flashlight(1600, 620, 1.0, 190, 1)) + (has(l, 'power') ? `<rect width="1920" height="1080" fill="#000" opacity="${f(0.25 * clamp(1 - t))}"/>` : '');
  if (has(l, 'plugs it in')) return crib('neutral', fig(1700, 905, 0.85, alive(t, 2, 'smile', [[1.0, -1.2], [0.16, -0.3]]), C.DEREK) + lamp());
  if (has(l, 'heart stops', "It's your lamp", 'cracked left point', 'lost the night')) return compose(S, camAt(2.8 + 0.25 * t / DUR, 1520, 790), lamp(1520, 900, 1.0), { front: has(l, 'cracked') ? label(1000, 560, 'CRACKED LEFT POINT', 1300, 600, 1470, 760, clamp((t - 0.3) / 0.3)) : '' }) + (has(l, "It's your lamp") ? bubble(240, 240, 620, 170, 760, 520, "THAT'S MINE.", 0.3, t) : '');
  if (has(l, 'Why does')) return crib('shock', lamp() + fig(1750, 905, 0.85, alive(t, 2, 'neutral'), C.DEREK), camAt(1.5, 1300, 640)) + words('WHY DOES HE HAVE IT?', 960, 190, 70, '#fff', 0.2, t);
  if (has(l, 'sits on the floor', 'golden glow', 'mumbles', 'say sorry', 'never found')) return crib('neutral', lamp() + fig(1700, 1010, 0.85, { ...alive(t, 2, 'worried', [[0.45, -0.25], [0.45, -0.25]]), crouch: 1 }, C.DEREK), cams(t, k, { z: 1.4, cx: 1450, cy: 700 }, { z: 2.4, cx: 1640, cy: 640 })) + (has(l, 'sorry', 'never found') ? words('"I NEVER FOUND THEM."', 960, 190, 60, '#fff', 0.2, t) : '');
  if (has(l, 'thinks you', "You're not", 'detective', 'first clue')) return crib('focus', lamp(), camAt(2.7 + 0.2 * t / DUR, 960, 700)) + (has(l, 'clue') ? words('CLUE #1', 1450, 250, 100, M.lampStar.base, 0.3, t) : '');
  if (has(l, 'morning', 'Do you like it', 'holds up the lamp')) { const D = figure(1640, 905, 0.85, alive(t, 2, 'smile', [[1.5, -1.0], [0.16, -0.3]]), C.DEREK); return compose(S, cams(t, k, { z: 1.3, cx: 1300, cy: 600 }, { z: 2.0, cx: 1350, cy: 560 }), tod(960, 960, 0.85, 'neutral', P.rest, t) + D.svg + starLamp(D.hL[0], D.hL[1] + 60, 0.6, 0.4, G), { front: S.cotFront }); }
  if (has(l, 'choice', 'Cry, or smile', 'both', 'medal')) return crib(has(l, 'both', 'medal') ? 'grin' : 'worried', has(l, 'medal') ? fig(1650, 905, 0.85, alive(t, 2, 'grin', P.cheer), C.DEREK) : '', camAt(2.4, 960, 700)) + (has(l, 'both') ? `<path d="M 905 640 q -6 20 0 30 q 6 -10 0 -30" fill="#a8d8f0" stroke="${OUT}" stroke-width="2"/>` : '');
  if (has(l, 'Grudge', 'seventy')) return crib('smile', lamp(), camAt(2.0, 1100, 680)) + words('70%', 1450, 300, 150, '#e8a23a', 0.2, t, 0);
  return crib('neutral', lamp()); }

// ---------- V · Coach Cole ----------
function coach(t) { const l = LINE, k = K, night = has(l, 'That night', 'hallway', 'clicks it off', 'drawer', 'Nobody'); const S = SETS.living(G, night ? 1 : 0);
  const co = (ex, arms = P.hips, x = 1400) => fig(x, 905, 0.9, alive(t, 11, ex, arms), C.COACH), der = (ex, x = 1650, extra = {}) => fig(x, 905, 0.85, alive(t, 2, ex, P.rest, extra), C.DEREK);
  if (has(l, 'At three', 'everything makes sense')) return compose(S, cams(t, k, { z: 1.1, cx: 1000, cy: 620 }, { z: 2.1, cx: 760, cy: 760 }), tod(760, 905, 1.0, 'neutral', P.rest, t) + blocks(560, 905, 0.8, 3) + der('neutral'));
  if (has(l, 'track suit', 'arrives')) { const x = lerp(1950, 1400, easeOut(t / 1.6)); return compose(S, camAt(1.1, 1200, 600), tod(760, 905, 1.0, 'shock', P.rest, t) + blocks(560, 905, 0.8, 3) + fig(x, 905, 0.9, { ...walkP(t), ex: 'angry' }, C.COACH) + whistle(x, 560, 0.9), { front: t > 1 ? label(900, 300, 'COACH COLE', 1140, 330, x - 60, 440, clamp((t - 1) / 0.3)) : '' }); }
  if (has(l, 'stacking blocks', 'Slow', 'first loser')) return compose(S, has(l, 'loser') ? camAt(2.4, 1400, 470) : camAt(1.4, 1050, 640), tod(760, 905, 1.0, 'angry', P.rest, t) + blocks(560, 905, 0.8, 3, t) + co('angry', P.point) + whistle(1400, 560, 0.9)) + (has(l, 'loser') ? words('"SECOND IS THE FIRST LOSER."', 960, 190, 60, '#fff', 0.2, t) + bubble(240, 260, 520, 160, 700, 520, 'STOP IT.', 0.6, t) : '');
  if (has(l, 'bite his whistle', 'gasps', 'You laugh')) return compose(S, camAt(1.9, 1100, 600), tod(980, 905, 1.0, has(l, 'laugh') ? 'grin' : 'clench', [[1.3, -1.0], [1.3, -1.0]], t) + co(has(l, 'gasps', 'laugh') ? 'shock' : 'neutral', P.shrug) + whistle(1080, 690, 1.0)) + (has(l, 'gasps') ? words('*GASP*', 1500, 260, 90, '#fff', 0.1, t) : '');
  if (has(l, 'shoulders drop', "doesn't even notice", 'You do')) return compose(S, cams(t, k, { z: 1.4, cx: 1400, cy: 600 }, { z: 2.3, cx: 1650, cy: 480 }), co('angry', P.hips, 1350) + der('worried', 1650, { bob: -6 }) + fig(1850, 905, 0.8, alive(t, 3, 'smile'), C.MAYA));
  if (has(l, 'posture', 'graduation stage', 'one tenth')) return compose(SETS.track(G), camAt(1.3, 1000, 640), fig(800, 960, 0.82, alive(t, 1, 'angry'), C.YOU22) + fig(1200, 960, 0.82, alive(t, 2, 'worried', P.cheer), C.DEREK22), { over: sepia }) + words('98.7  vs  98.6', 960, 200, 90, '#fff', 0.2, t, 0);
  if (has(l, 'never competing', 'running from this')) return compose(S, camAt(1.3 - 0.1 * t / DUR, 1500, 560), fig(1350, 905, 1.05, alive(t, 11, 'angry', P.point), C.COACH) + fig(1700, 905, 0.8, alive(t, 2, 'worried', P.rest), C.DEREK));
  if (night) { const D = figure(1100, 905, 0.9, alive(t, 2, has(l, 'Nobody') ? 'smile' : 'neutral', has(l, 'drawer') ? [[0.16, -0.3], [1.1, -0.6]] : [[0.16, -0.3], [0.9, -1.8]]), C.DEREK);
    return compose(S, has(l, 'Nobody') ? camAt(2.4, 1100, 470) : cams(t, k, { z: 1.3, cx: 1250, cy: 600 }, { z: 2.4, cx: 1300, cy: 640 }), D.svg + (has(l, 'drawer') ? '' : stopwatch(D.hR[0], D.hR[1] - 12, 1.1, has(l, 'clicks it off') ? 0 : t * 6))) + (has(l, 'clicks it off') ? words('CLICK.', 1400, 260, 100, '#fff', 0.3, t) : '') + (has(l, 'Nobody') ? words('"NOBODY\'S TIMING YOU."', 960, 190, 64, '#fff', 0.3, t) : ''); }
  if (has(l, 'Grudge')) return compose(S, camAt(2.4, 760, 700), tod(760, 905, 1.0, 'smile', P.rest, t) + blocks(560, 905, 0.8, 4)) + words('55%', 1300, 300, 150, '#e8a23a', 0.2, t, 0);
  return compose(S, cams(t, k, { z: 1.1, cx: 1050, cy: 620 }, { z: 2.0, cx: 1400, cy: 520 }), tod(760, 905, 1.0, 'pout', P.rest, t) + co('angry')); }

// ---------- VI · The Posters ----------
function posters(t) { const l = LINE, k = K;
  if (has(l, 'in the car', 'parks', 'engine', 'every Saturday', 'with your eyes', "He doesn't, yet")) { const S = SETS.carNight(G); return compose(S, cams(t, k, { z: 1.1, cx: 960, cy: 620 }, { z: 1.8, cx: has(l, 'eyes') ? 1350 : 700, cy: 560 }), fig(700, 1260, 1.25, alive(t, 2, has(l, 'Saturday') ? 'worried' : 'neutral', [[0.8, -1.4], [0.8, -1.4]]), C.DEREK) + fig(1350, 1250, 1.2, alive(t, 62, 'focus', P.rest), C.KID)) + (has(l, 'Saturday') ? words('"EVERY SATURDAY. FOR YEARS."', 960, 180, 60, '#fff', 0.2, t) : ''); }
  const S = SETS.park(G, 0), pri = (ex, arms = [[0.45, -0.25], [0.45, -0.25]]) => fig(900, 905, 0.82, { ...alive(t, 12, ex, arms), crouch: 0.9 }, C.PRIYA);
  const stack = `<rect x="850" y="740" width="110" height="80" fill="${M.paper.base}" stroke="${OUT}" stroke-width="4"/><text x="905" y="790" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="18" fill="${M.sign.base}">MISSING</text>`;
  if (has(l, 'At five', 'at the park', 'when you see it')) return compose(S, cams(t, k, { z: 1.0, cx: 960, cy: 600 }, { z: 1.8, cx: 1400, cy: 640 }), fig(1600, 905, 0.85, alive(t, 2, 'smile'), C.DEREK) + kid(1400, 905, 0.9, 'neutral', P.rest, t));
  if (has(l, 'faded poster', 'MISSING', 'Your old face', 'old name', 'know by heart')) return compose(S, camAt(3.6 + 0.3 * t / DUR, 1180, 540), '') + (has(l, 'heart') ? words('555-0142', 1450, 300, 90, '#fff', 0.2, t) : '');
  if (has(l, 'bench below', 'best friend', 'Priya. Older', 'Still looking')) return compose(S, has(l, 'Older') ? camAt(2.4, 900, 520) : camAt(1.4 + 0.1 * t / DUR, 1000, 620), pri('worried') + stack, { front: has(l, 'best friend') ? label(400, 300, 'PRIYA · YOUR BEST FRIEND', 560, 330, 840, 470, clamp((t - 0.3) / 0.3)) : '' });
  if (has(l, 'REWARD', 'pancakes')) return compose(S, camAt(4.5, 1180, 760), '') + words('🥞', 1500, 300, 120, '#fff', 0.3, t) ;
  if (has(l, 'chest goes hollow', 'open your mouth', 'Out comes', '"Pry!"')) return compose(S, camAt(2.3, 1300, 560), kid(1300, 905, 0.9, has(l, 'Out comes', 'Pry') ? 'shock' : 'worried', has(l, 'Pry') ? P.reach : P.rest, t)) + bubble(240, 230, 560, 170, 1150, 470, 'PRIYA?!', has(l, 'Pry') ? 0.1 : 99, t);
  if (has(l, 'Priya turns', 'one second, she looks')) return compose(S, camAt(2.4, 900, 520), pri('shock') + stack);
  if (has(l, 'scoops you up', 'Ice cream', 'reach back')) { const D = figure(lerp(1500, 1750, t / DUR), 905, 0.85, { ...walkP(t), ex: 'smile', arms: P.cradle }, C.DEREK); return compose(S, camAt(1.2, 1300, 600), pri('smile') + stack + D.svg + fig(D.hL[0], D.hL[1] + 200, 0.6, alive(t, 62, 'worried', [[1.6, -0.1], [0.4, -0.4]]), C.KID)) + (has(l, 'Ice cream') ? words('"ICE CREAM."', 1500, 220, 80, '#fff', 0.2, t) : ''); }
  if (has(l, 'smiles at the toddler', 'taping')) return compose(S, camAt(1.6, 1100, 560), fig(1080, 905, 0.82, alive(t, 12, 'smile', [[1.4, -0.5], [1.4, -0.5]]), C.PRIYA) + poster(1180, 600, 0.75, 0, 2));
  if (has(l, 'scream so loud')) return compose(S, camAt(2.8, 1500, 520), kid(1500, 905, 0.9, 'clench', P.rest, t));
  if (has(l, 'Derek notices', 'says nothing')) return compose(S, camAt(2.2, 1550, 480), fig(1550, 905, 0.85, alive(t, 2, 'worried', P.cradle, { look: [-0.8, 0] }), C.DEREK));
  return compose(S, cams(t, k, { z: 1.1, cx: 1000, cy: 600 }, { z: 2.0, cx: 900, cy: 520 }), pri('worried') + stack + kid(1450, 905, 0.9, 'worried', P.rest, t)); }

// ---------- VII · The Race ----------
function race(t) { const l = LINE, k = K;
  if (has(l, 'That night', 'losing was the worst', 'And now', 'second worst')) { const S = SETS.living(G, 1); return compose(S, has(l, 'And now') ? camAt(2.6, 800, 640) : cams(t, k, { z: 1.4, cx: 1000, cy: 640 }, { z: 2.4, cx: 1200, cy: 520 }), fig(1200, 905, 0.85, { ...alive(t, 2, has(l, 'second worst') ? 'smile' : 'worried', P.rest), crouch: 0.6 }, C.DEREK) + kid(800, 905, 0.9, has(l, 'And now') ? 'focus' : 'neutral', P.rest, t)) + (has(l, 'second worst') ? words('"THE SECOND WORST."', 960, 180, 70, '#fff', 0.3, t) : ''); }
  const S = SETS.track(G);
  const crowd = fig(400, 560, 0.5, alive(t, 2, has(l, 'first person standing', 'clapping') ? 'grin' : 'focus', has(l, 'clapping', 'first person') ? P.clap(t) : P.rest), C.DEREK) + fig(560, 560, 0.48, alive(t, 3, 'smile', has(l, 'hold his arm') ? P.reach : P.rest), C.MAYA);
  if (has(l, 'field day', 'Faster than anyone', 'learned to run twice')) { const p = t * 15, x = lerp(300, 1700, (t / DUR)); return compose(S, camAt(1.3, x, 700), fig(x, 960, 0.85, { ...runP(p), ex: 'grin' }, C.KID) + fig(x - 260, 960, 0.8, { ...runP(p + 1), ex: 'focus' }, C.THEO) + puff(x - 60, 966, (t * 3) % 1, 26)); }
  if (has(l, 'in the stands', "doesn't take it out", 'stopwatch')) return compose(S, camAt(2.6, 480, 500), crowd) + words('IT STAYS IN THE POCKET.', 960, 180, 60, '#fff', 0.3, t);
  if (has(l, 'Theo falls', 'Everyone runs past')) return compose(S, camAt(1.3, 960, 720, { sx: t < 0.3 ? Math.sin(t * 60) * 10 : 0 }), fig(900, 1000, 0.8, { ...alive(t, 63, 'shock', [[1.6, -0.2], [1.6, -0.2]]), crouch: 1, tilt: -0.3 }, C.THEO) + fig(lerp(600, 1500, t / DUR), 960, 0.8, { ...runP(t * 15), ex: 'focus' }, { ...C.THEO, top: 'shirtGreen', skin: 'skinTan', hair: 'hairAuburn' }) + puff(900, 1006, t / 0.6, 60));
  if (has(l, 'You stop', 'help him up')) return compose(S, camAt(1.8, 1000, 680), fig(1150, 960, 0.85, alive(t, 62, 'smile', [[1.0, -0.8], [0.16, -0.3]]), C.KID) + fig(900, 1000, 0.8, { ...alive(t, 63, 'smile', [[1.0, -0.8], [0.16, -0.3]]), crouch: clamp(1 - t / DUR) }, C.THEO));
  if (has(l, 'finish line last', 'together, laughing')) { const x = lerp(1000, 1560, t / DUR); return compose(S, camAt(1.3, x, 700), fig(x, 960, 0.82, { ...walkP(t, 7), ex: 'grin' }, C.KID) + fig(x - 150, 960, 0.8, { ...walkP(t + 0.4, 7), ex: 'grin' }, C.THEO)); }
  if (has(l, 'expected to be furious', 'both lives', 'how to win')) return compose(S, camAt(2.5, 1300, 600), fig(1300, 960, 0.85, alive(t, 62, 'worried'), C.KID));
  if (has(l, 'first person standing', 'clapping so hard', 'hold his arm')) return compose(S, cams(t, k, { z: 1.9, cx: 480, cy: 480 }, { z: 2.6, cx: 400, cy: 440 }), crowd) + bubble(1150, 250, 560, 170, 700, 420, 'YOUR TURN.', 0.4, t);
  if (has(l, 'hug Theo', 'mom thanks', 'swallows')) return compose(S, camAt(1.6, 1200, 640), fig(1100, 960, 0.85, alive(t, 62, 'grin', [[1.0, -0.6], [1.0, -0.6]]), C.KID) + fig(1260, 960, 0.8, alive(t, 63, 'grin', [[1.0, -0.6], [1.0, -0.6]]), C.THEO) + fig(1550, 960, 0.85, alive(t, 64, 'smile', P.holdOut), C.THEO_MOM));
  return compose(S, cams(t, k, { z: 1.1, cx: 960, cy: 640 }, { z: 2.0, cx: 900, cy: 600 }), fig(900, 960, 0.85, alive(t, 62, 'focus', P.hips), C.KID) + fig(1200, 960, 0.8, alive(t, 63, 'smile'), C.THEO)) + (K === 0 ? '' : ''); }

// ---------- VIII · The Bench & IX · Second Life ----------
function benchSet(rainy) { return SETS.park(G, rainy); }
function bench(t) { const l = LINE, k = K, S = benchSet(1);
  const pri = (ex, arms = [[0.45, -0.25], [0.45, -0.25]]) => fig(900, 905, 0.82, { ...alive(t, 12, ex, arms), crouch: 0.9 }, C.PRIYA_RAIN);
  const der = (ex, arms = P.rest, x = 1080, sit = 1) => fig(x, 905, 0.85, { ...alive(t, 2, ex, arms), crouch: sit }, C.DEREK);
  const rainL = S.rain(G);
  const lampIn = (x, y, s, on) => starLamp(x, y, s, on, G);
  if (has(l, 'At eight', 'rainy evening', 'takes you')) return compose(S, camAt(1.1, 1100, 600), fig(lerp(1700, 1400, t / DUR), 905, 0.85, { ...walkP(t), ex: 'neutral' }, C.DEREK) + umbrella(lerp(1640, 1340, t / DUR), 905, 1.0) + kid(lerp(1550, 1250, t / DUR), 905, 0.9, 'focus', P.rest, t) + pri('worried')) + rainL;
  if (has(l, 'You freeze', 'knew exactly')) return compose(S, camAt(2.6, 1300, 520), kid(1300, 905, 0.9, 'shock', P.rest, t)) + rainL;
  if (has(l, 'sits down beside her', 'holds out your star lamp')) { const D = figure(1080, 905, 0.85, { ...alive(t, 2, 'worried', [[1.3, -1.7], [1.3, -1.7]]), crouch: 1 }, C.DEREK); return compose(S, cams(t, k, { z: 1.4, cx: 1000, cy: 640 }, { z: 2.2, cx: 1000, cy: 640 }), pri('neutral') + D.svg + lampIn((D.hL[0] + D.hR[0]) / 2, D.hL[1] + 40, 0.55, 0) + kid(1400, 905, 0.9, 'focus', P.rest, t)) + rainL; }
  if (has(l, "I'm Derek Cole", 'embarrassed', 'cruelest', 'scared of losing', 'trying to find', "I can't", 'giving you this', "it's theirs")) { const D = figure(1080, 905, 0.85, { ...alive(t, 2, has(l, 'cruelest', 'scared') ? 'worried' : 'neutral', [[1.3, -1.7], [1.3, -1.7]]), crouch: 1 }, C.DEREK);
    const lampX = (D.hL[0] + D.hR[0]) / 2; const cam = [camAt(2.4, 1080, 560), camAt(2.4, 900, 600), camAt(1.5, 1000, 640), camAt(3.2, lampX, D.hL[1] + 20)][k % 4];
    return compose(S, camAt(cam.z * lerp(1, 1.05, t / DUR), cam.cx, cam.cy), pri(has(l, 'theirs') ? 'worried' : 'neutral') + D.svg + lampIn(lampX, D.hL[1] + 40, 0.55, 0) + kid(1400, 905, 0.9, 'focus', P.rest, t)) + rainL; }
  if (has(l, 'Priya takes the lamp', 'face crumples', 'Do you know where')) { const Pr = figure(900, 905, 0.82, { ...alive(t, 12, 'worried', [[1.3, -1.7], [1.3, -1.7]]), crouch: 0.9 }, C.PRIYA_RAIN); return compose(S, camAt(2.4 + 0.15 * t / DUR, 900, 600), Pr.svg + lampIn((Pr.hL[0] + Pr.hR[0]) / 2, Pr.hL[1] + 40, 0.55, 0) + der('neutral', P.rest, 1100)) + rainL; }
  if (has(l, '"No," Derek says', 'closer than we think', "doesn't look at you", "doesn't need to")) return compose(S, has(l, 'look') ? camAt(2.2, 1300, 560) : camAt(2.4, 1080, 540), der(has(l, 'closer') ? 'smile' : 'neutral', P.rest) + kid(1400, 905, 0.9, 'focus', P.rest, t)) + rainL;
  if (has(l, 'press the switch', 'Two long, one short')) { const pat = [[0, 0.5], [0.7, 1.2], [1.4, 1.6]], on = pat.some(([a, b]) => (t % 2.2) > a && (t % 2.2) < b) ? 1 : 0, Pr = figure(900, 905, 0.82, { ...alive(t, 12, 'shock', [[1.3, -1.7], [1.3, -1.7]]), crouch: 0.9 }, C.PRIYA_RAIN);
    return compose(S, camAt(2.6, (Pr.hL[0] + Pr.hR[0]) / 2 + 60, Pr.hL[1] - 20), Pr.svg + lampIn((Pr.hL[0] + Pr.hR[0]) / 2, Pr.hL[1] + 40, 0.55, on) + kid(1150, 905, 0.9, 'focus', P.reach, t)) + rainL + bubble(1150, 220, 640, 170, 1050, 470, 'TWO LONG, ONE SHORT.', 0.6, t); }
  if (has(l, 'stops breathing')) return compose(S, camAt(3.0, 900, 520), pri('shock', P.holdOut)) + rainL;
  if (has(l, 'Hi, Pry', 'very quietly')) return compose(S, camAt(2.8 - 0.2 * t / DUR, 1150, 560), kid(1150, 905, 0.9, 'smile', P.rest, t)) + rainL + words('"HI, PRY."', 960, 200, 90, '#fff', 0.5, t);
  return compose(S, cams(t, k, { z: 1.3, cx: 1000, cy: 620 }, { z: 2.2, cx: 1000, cy: 600 }), pri('worried') + der('neutral') + kid(1400, 905, 0.9, 'focus', P.rest, t)) + rainL; }
function second(t) { const l = LINE, k = K;
  if (has(l, 'week later', 'backyard', 'Three candles', 'no stopwatch', 'star lamp glows', 'close your eyes', 'what to wish', 'blow out the candles', 'everyone stays', 'Would you forgive', 'Tell me', 'next life', 'reborn as', '"Stay."')) { const S = SETS.backyard(G);
    const lit = has(l, 'blow out', 'everyone stays', 'Would you', 'Tell me', 'next life', 'reborn as') ? (has(l, 'blow out') ? clamp(1 - (t - DUR * 0.5) / 0.4) : 0) : 1;
    const group = fig(460, 905, 0.82, alive(t, 12, 'grin', has(l, 'everyone stays') ? P.cheer : P.rest), C.PRIYA) + fig(660, 905, 0.8, alive(t, 3, 'smile', has(l, 'everyone stays') ? P.cheer : P.rest), C.MAYA) + fig(1620, 905, 0.85, alive(t, 2, 'grin', has(l, 'everyone stays') ? P.cheer : P.rest), C.DEREK) + `<rect x="1040" y="870" width="420" height="30" rx="8" fill="${M.white.base}" stroke="${OUT}" stroke-width="4"/><rect x="1060" y="900" width="16" height="80" fill="#8a6444"/><rect x="1424" y="900" width="16" height="80" fill="#8a6444"/>` + cake(1200, 875, 0.7, 3, lit, G, 1) + starLamp(1390, 875, 0.5, 1, G) + kid(920, 960, 0.9, has(l, 'close your eyes', 'what to wish') ? 'smile' : 'grin', P.rest, t, has(l, 'close your eyes', 'what to wish', '"Stay."') ? { blink: 1 } : has(l, 'blow') && t > DUR * 0.45 ? { mouth: 'o' } : {});
    const end = has(l, 'Would you', 'Tell me', 'next life', 'reborn as');
    return compose(S, has(l, 'close your eyes', 'what to wish', '"Stay."') ? camAt(2.3, 1030, 640) : cams(t, k, { z: 1.0, cx: 1000, cy: 600 }, { z: 1.8, cx: 1060, cy: 680 }), group) + (has(l, '"Stay."') ? bubble(380, 240, 460, 170, 820, 470, 'STAY.', 0.2, t) : '') + (end ? `<rect width="1920" height="1080" fill="#1a1210" opacity="${f(0.45 * clamp(t / 0.8))}"/>` + words(has(l, 'Would you') ? 'WOULD YOU FORGIVE THEM?' : 'WHO NEXT? ↓', 960, 520, 96, '#fff', 0.3, t, 0) : ''); }
  const S = benchSet(1), rainL = S.rain(G);
  if (has(l, 'hug so tight', "doesn't say anything")) { const Pr = figure(1000, 905, 0.85, { ...alive(t, 12, 'worried', [[1.0, -0.6], [1.0, -0.6]]), crouch: 1 }, C.PRIYA_RAIN); return compose(S, cams(t, k, { z: 1.6, cx: 1000, cy: 620 }, { z: 2.3, cx: 1000, cy: 580 }), kid(1000, 905, 0.9, 'smile', [[1.0, -0.6], [1.0, -0.6]], t) + Pr.svg) + rainL; }
  if (has(l, 'Is it really you', 'You nod', 'laughs and cries', 'What do I call you')) return compose(S, camAt(2.4, 950, 560), fig(950, 905, 0.85, { ...alive(t, 12, has(l, 'laughs') ? 'grin' : 'worried', P.holdOut), crouch: 1 }, C.PRIYA_RAIN) + kid(1200, 905, 0.9, has(l, 'nod') ? 'smile' : 'neutral', P.rest, t, { headLag: [0, has(l, 'nod') ? Math.abs(Math.sin(t * 8)) * 8 : 0] })) + rainL;
  if (has(l, 'Captain', 'Same as always')) return compose(S, camAt(2.8, 1200, 560), kid(1200, 905, 0.9, 'grin', P.rest, t)) + rainL + words('"CAPTAIN."', 960, 200, 100, '#fff', 0.3, t);
  if (has(l, 'a step away', 'hands open', 'eyes red', 'forgiveness', 'just waits')) return compose(S, cams(t, k, { z: 1.5, cx: 1400, cy: 600 }, { z: 2.4, cx: 1500, cy: 480 }), fig(1500, 905, 0.85, alive(t, 2, 'worried', [[0.5, -0.4], [0.5, -0.4]]), C.DEREK) + kid(1150, 905, 0.9, 'neutral', P.rest, t)) + rainL;
  if (has(l, 'hold out a hand', 'He takes it')) { const KD = figure(1150, 905, 0.9, alive(t, 62, 'smile', [[0.16, -0.3], [1.1, -0.2]]), C.KID), D = figure(1450, 905, 0.85, alive(t, 2, has(l, 'takes') ? 'smile' : 'worried', [[1.0, -0.2], [0.16, -0.3]]), C.DEREK);
    return compose(S, camAt(2.0 + 0.2 * t / DUR, 1300, 620), KD.svg + D.svg) + rainL + (has(l, 'takes') ? words('0%', 1600, 280, 150, '#5aa860', 0.4, t, 0) : ''); }
  return compose(S, cams(t, k, { z: 1.4, cx: 1050, cy: 620 }, { z: 2.2, cx: 1050, cy: 600 }), fig(950, 905, 0.85, { ...alive(t, 12, 'worried', P.holdOut), crouch: 1 }, C.PRIYA_RAIN) + kid(1200, 905, 0.9, 'smile', P.rest, t)) + rainL; }

const SECS = { toast, notyou, stopwatch: stopwatchS, plans, lamp: lampS, coach, posters, race, bench, second };
// draw one beat. info: { sec, line, k, n, dur, start, first } ; t local seconds; g global
export function drawShot(info, t, g) { setNow(g); LINE = info.line; K = info.k; N = info.n; DUR = info.dur; G = g;
  const ch = CH[info.sec];
  let v = SECS[info.sec](t);
  // HUD: grudge counts down on the line that announces it (animated), else steady
  let o = { chap: ch.chap, age: ch.age };
  if (ch.stat && !(ch.grudge2 && info.after)) o.stat = ch.stat; else { const from = ch.grudge ?? ch.grudge2, to = ch.to ?? ch.grudge2 ?? from; o.grudge = info.after ? to : info.at ? lerp(from, to, easeInOut((t - 0.3) / 1.2)) : from; if (ch.grudge2 && !info.after && !info.at) { o.stat = ch.stat; delete o.grudge; } }
  v += hud(o, t);
  // chapter title card on the first beat of a chapter (spaced serif, like the reference)
  if (info.first) { const tk = easeOut((t - 0.15) / 1.0), op = clamp(t / 0.3) * clamp((DUR - t) / 0.4); v += `<g opacity="${f(op)}"><rect x="0" y="420" width="1920" height="200" fill="#1a1210" opacity=".35"/><text x="960" y="545" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif" font-weight="bold" font-size="76" letter-spacing="${f(28 - 18 * tk)}" fill="#f6eedc" stroke="${OUT}" stroke-width="9" paint-order="stroke">${ch.chap.toUpperCase()}</text></g>`; }
  return v; }
