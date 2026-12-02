// "What If You Were Reborn as Your Evil Stepmother's Baby?" — the whole film as continuous scenes (fluid engine):
// actors keep their place and pose between beats, acting is keyed to the words, eyes lead the head, hair bends,
// lip-sync from phonemes, the camera eases inside chosen setups, cuts/dissolves are deliberate.
import fs from 'fs';
import { figure, baby } from '../../ifsuperpower/src/characters/figure.mjs';
import { M } from '../../ifsuperpower/src/style/palette.mjs';
import { OUT } from '../../ifsuperpower/src/style/lines.mjs';
import { compose, camAt, f, clamp, lerp, blink, breath, rand, spring } from '../../enemy-baby/src/base.mjs';
import { fluidEngine, POSE as Q, R0, sm } from '../../ifsuperpower/src/fluid.mjs';
import * as W from './world.mjs';
import { cueLayer } from '../../ifsuperpower/src/visuals.mjs';
const { C } = W;
const J = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url)));
const SPEAK = (() => { try { return J('../story/speak.json'); } catch (e) { return []; } })();
const VIS = (() => { const o = {}; for (const s of SPEAK) { try { o[s.id] = J(`../dialogue/visemes/${s.id}.json`).mouthCues; } catch (e) { } } return o; })();
const E = fluidEngine({ words: J('../timeline/words.json').words, speak: SPEAK, visemes: VIS });
const at = E.at, T = E.track, A = E.arms, G = E.gaze, walk = E.walkX;
const nth = (phrase, n, from = -1) => { let t = from; for (let i = 0; i < n; i++) t = at(phrase, t + 0.01); return t; };

// ---------- landmarks (film time of the words) ----------
const L = {};
const mark = (k, p, from) => { L[k] = at(p, from); return L[k]; };
// I
mark('c1', 'The last thing you hear'); L.click1 = at('Click.'); L.click2 = at('Click.', L.click1 + 0.05); L.click3 = at('Click.', L.click2 + 0.05);
mark('sixteen', 'You were sixteen'); mark('phone', 'took your phone'); mark('diary', 'read your diary'); mark('locked1', 'locked you in every night'); mark('found', 'And two days ago');
mark('window', 'Tonight you climbed'); mark('rain', 'There was rain'); mark('headl', 'and headlights'); mark('light', 'Then light.'); mark('crying', 'A woman is crying');
mark('helloBen', 'Hello, Ben'); mark('pregnant', 'She was seven months'); mark('wiping', 'wiping his eyes'); mark('hated', 'You are the baby of the woman');
// II
mark('c2', 'Your father, Martin'); mark('kiss', "kiss Vivian's forehead"); mark('fragile', "You've been so fragile"); mark('saysNothing', 'Vivian says nothing'); mark('verdict', 'She watches him');
mark('nightN', 'That night she carries you'); mark('tucks', 'She tucks you in'); mark('hearIt', 'Then you hear it.', L.tucks); L.nc1 = at('Click.', L.hearIt); L.nc2 = at('Click.', L.nc1 + 0.05); L.nc3 = at('Click.', L.nc2 + 0.05);
mark('lockedN', 'She locked the nursery door'); mark('sameSound', 'The same sound'); mark('cantScream', "And now you can't"); mark('twoAM', 'At two in the morning'); mark('satisfied', 'Satisfied.');
// III
mark('c3', 'Plan one is to make Dad'); mark('worksTooWell', 'It works too well'); mark('pills', 'Are you taking your pills'); mark('plan2', 'Plan two is his phone'); mark('knock', 'you knock it out');
mark('bank', 'A message from the bank'); mark('cayman', 'Cayman. Papers.'); mark('plan3', 'Plan three is the locks'); mark('notNormal', 'Vivian, why do you keep'); mark('notNormal2', 'Not normal?');
mark('looksLong', 'Vivian looks at him'); mark('illStop', "I'll stop."); mark('doesnt', "She doesn't.", L.illStop);
// IV
mark('c4', 'At five months you can crawl'); mark('floor', 'She sits on the kitchen floor'); mark('sister', 'Your sister would have loved'); mark('confession', 'There it is.'); mark('nextMorning', 'The next morning');
mark('plate', 'A lock plate.'); mark('youKnow', 'You know it.'); mark('trophy', 'She kept it. A trophy.'); mark('orSo', 'Or so you think'); mark('twoDays', 'Two days before you died');
// V
mark('c5', 'Grace Okoye visits'); mark('charms', 'Martin charms her'); mark('opens', "Vivian's name opens every door"); mark('kitchenW', 'In the kitchen, Grace whispers'); mark('iKnow', 'I know,');
mark('thief', 'Every transfer. So maybe'); mark('almost', 'You almost believe it'); mark('avoiding', "And there's a thought"); mark('worries', 'She worries too much, sweetheart'); mark('whyWorry', 'Why would a woman');
// VI
mark('c6', 'Martin sits Vivian down'); mark('clinic', 'A clinic?'); mark('dontHave', "You don't have to"); mark('worried', "I'm worried about you"); mark('lifts', 'Then he lifts you');
mark('knowSmile', 'And you know that smile'); mark('arranging', "He isn't worried"); mark('disappears', 'If Vivian disappears'); mark('leaves', 'After he leaves'); mark('secondChance', 'I don\'t know what I did');
// VII
mark('c7', 'Vivian packs a small bag'); mark('keptThis', 'I kept this'); mark('turnKey', 'I just turned the key'); mark('toldTo', 'She locked you in because'); mark('choice', 'You have a choice');
mark('nightBefore', 'The night before you died'); mark('grab', 'You grab the plate'); mark('pops', 'until the back pops open'); mark('drops', 'A tiny flash drive');
// VIII
mark('c8', 'Mia?', L.drops); mark('plugs', 'She plugs the drive'); mark('books', 'Inside is the second set'); mark('email', 'One is dated the week'); mark('note', 'And one more file'); mark('noteText', 'If you find this, Vivian');
mark('three', 'Vivian reads it three times'); mark('clicked', 'I clicked that lock'); mark('noForgive', "She doesn't ask you to forgive her"); mark('walksIn', 'Your father walks in');
mark('honey', 'Vivian, honey'); mark('sweating', 'Then why are you sweating'); mark('reaches', 'He reaches for you'); mark('between', 'For the first time in two lives');
// IX
mark('c9', 'Grace calls the police'); mark('trial', 'At the trial'); mark('fifteen', 'Martin gets fifteen years'); mark('probation', 'Vivian pleads guilty'); mark('bedtime', "It's bedtime.");
mark('noLock', "She doesn't lock it"); mark('noClicks', 'No clicks.'); mark('gnBen', 'Goodnight, Ben'); mark('waited', "You've waited two lives"); mark('stays', 'She stays in the doorway');
mark('sundays', 'On Sundays she takes you'); mark('sorry', "I'm sorry, Mia"); mark('tellMe', 'So tell me');
export { L };
export const DURATION = J('../timeline/words.json').words.slice(-1)[0].end + 2.5;

// ---------- helpers ----------
const fig = (who, x, y, s, P) => figure(x, y, s, P, who);
const live = (g, seed, extra = {}) => ({ blink: blink(g, seed), breath: breath(g, seed), hands: ['relaxed', 'relaxed'], wrist: [0.05 * Math.sin(g * 1.4 + seed), 0.05 * Math.sin(g * 1.1 + seed)], ...extra });
const talkTilt = (who, g) => (E.mouth(who, g) ? 0.012 * Math.sin(g * 5.2) : 0);
const P_ = (who, g, seed, o) => { const m = E.mouth(who, g); return { ...live(g, seed), ...o, mouth: m || o.mouth, tilt: (o.tilt || 0) + talkTilt(who, g) }; };
const babyS = (x, y, s, g, ex, look = [0, 0], extra = {}) => baby(x, y, s, { ex, look, blink: blink(g, 41), breath: breath(g, 41), ...extra }, C.BABY).svg;
const words = (txt, x, y, size, col, t0, g, rot = -2) => { if (g < t0) return ''; const k = spring((g - t0) * 1.4);
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${f(0.6 + 0.4 * k)})"><text text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="${size}" fill="${col}" stroke="${OUT}" stroke-width="${size / 11}" paint-order="stroke">${txt}</text></g>`; };
const tagL = (txt, g, t0) => { const k = sm((g - t0) / 0.35); if (k <= 0) return ''; const w = txt.length * 24 + 80;
  return `<g opacity="${f(k)}"><rect x="${f(960 - w / 2)}" y="826" width="${w}" height="76" rx="38" fill="${M.label}" stroke="${OUT}" stroke-width="4"/><text x="960" y="878" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="40" fill="#2e221c">${txt}</text></g>`; };
const vig = (op = 0.5) => `<defs><radialGradient id="sv" cx=".5" cy=".5" r=".75"><stop offset=".58" stop-color="#05080c" stop-opacity="0"/><stop offset="1" stop-color="#05080c" stop-opacity="${op}"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#sv)"/>`;
const sepia = `<rect width="1920" height="1080" fill="#d8b88a" opacity=".38" style="mix-blend-mode:multiply"/><rect width="1920" height="1080" fill="#f4e2c0" opacity=".2"/>`;
const flash = (k, col = '#fffaf0') => k <= 0 ? '' : `<rect width="1920" height="1080" fill="${col}" opacity="${f(clamp(k))}"/>`;
const shake = (g, t0, a = 8, d = 0.35) => (g > t0 && g < t0 + d ? Math.sin((g - t0) * 70) * a * (1 - (g - t0) / d) : 0);
const pulseAt = (g, ts, d = 0.25) => ts.reduce((m, t) => Math.max(m, g > t && g < t + d ? 1 - (g - t) / d : 0), 0);
const insert = (g, t0, inner, bg = '#2a2e3a') => { const z = 1 + 0.05 * sm((g - t0) / 3); return `<g transform="translate(960 540) scale(${f(z)}) translate(-960 -540)"><rect width="1920" height="1080" fill="${bg}"/>${inner}</g>` + vig(0.6); };
const cam = (setups, g) => E.camera(g, setups);
const C_ = (z0, z1, x0, x1, y0, y1, d) => (u, len) => camAt(lerp(z0, z1, sm(u / (d || len))), lerp(x0, x1 ?? x0, sm(u / (d || len))), lerp(y0, y1 ?? y0, sm(u / (d || len))));

// ---------- I · Three Clicks ----------
function ch1(g) {
  if (g < L.window) { const S = W.miaRoom(g, 1), clicks = [L.click1, L.click2, L.click3];
    if (g < L.sixteen) { // the lock plate from inside: three clicks, the bolt jumps each time
      const k = pulseAt(g, clicks, 0.2), n = clicks.filter((c) => g > c).length;
      const c = cam([[0, C_(3.2, 3.5, 853, 853, 430, 430)], [L.click3 + 0.4, C_(1.4, 1.5, 900, 960, 560, 560)]], g);
      const mia = fig(C.MIA, 1150, 905, 0.85, P_('mia', g, 7, { ex: n ? 'angry' : 'focus', arm3: A(g, [[0, [R0, R0]], [L.click3 + 0.3, [Q.crossed, Q.crossed], 0.6]]), ...G(g, [[0, [-0.7, -0.1]], [L.click3 + 0.8, [-0.3, 0.2]]], 7) }));
      return compose(S, { ...c, sx: c.sx + shake(g, L.click1, 6) + shake(g, L.click2, 6) + shake(g, L.click3, 8) }, mia.svg) + flash(k * 0.12) + (g < L.click3 + 0.4 ? words(['', 'CLICK.', 'CLICK. CLICK.', 'CLICK. CLICK. CLICK.'][n], 960, 920, 70, '#fff', clicks[Math.max(0, n - 1)], g, 0) : '') + vig(0.65); }
    // the two years: Vivian takes the phone, reads the diary, locks the door; then the thing from the office
    const vx = T(g, [[0, 420], [L.phone - 0.6, 900, 1.0], [L.diary + 1.6, 520, 1.0]], sm), vw = walk(g, [[0, 420], [L.phone - 0.6, 900, 1.0], [L.diary + 1.6, 520, 1.0]]);
    const vivOn = g < L.found, mx = 1150;
    const viv = vivOn ? fig(C.VIVIAN, vx, 905, 0.85, P_('vivian', g, 3, { ex: 'focus', arm3: A(g, [[0, [R0, R0]], [L.phone, [R0, Q.reach], 0.4], [L.phone + 0.8, [R0, Q.hold], 0.5], [L.diary, [Q.hold, Q.hold], 0.5], [L.locked1, [R0, R0], 0.5]]), ...G(g, [[0, [0.7, 0]], [L.diary, [0, 0.5]], [L.locked1, [0.8, 0]]], 3), lift: vw.walk.lift, bob: vw.walk.bob })) : null;
    const mia = fig(C.MIA, mx, 905, 0.85, P_('mia', g, 7, { ex: g < L.found ? 'angry' : 'worried', arm3: A(g, [[0, [R0, Q.hold]], [L.phone + 0.5, [R0, Q.reach], 0.3], [L.phone + 1.2, [Q.crossed, Q.crossed], 0.6], [L.found, [Q.hold, Q.hold], 0.6]]), ...G(g, [[0, [-0.8, 0]], [L.found, [0, 0.6]], [L.found + 2.4, [-0.9, -0.2]]], 7) }));
    const phoneIn = g < L.phone + 0.5 ? [mia.hR[0], mia.hR[1] - 10] : viv && g < L.diary ? [viv.hR[0], viv.hR[1] - 10] : null;
    const drive = g > L.found ? W.flashDrive(mia.hR[0] - 10, mia.hR[1] - 12, 1.4, -20) : '';
    const c = cam([[L.sixteen, C_(1.15, 1.25, 900, 960, 560, 560)], [L.found, C_(2.2, 2.4, mx, mx, 470, 470)]], g);
    return compose(S, c, (viv ? viv.svg : '') + mia.svg + (phoneIn ? `<rect x="${f(phoneIn[0] - 14)}" y="${f(phoneIn[1] - 26)}" width="28" height="52" rx="6" fill="#22242c" stroke="${OUT}" stroke-width="3"/>` : '') + (viv && g > L.diary && g < L.locked1 ? W.diary(viv.hL[0] + 30, viv.hL[1] - 30, 0.7) : '') + drive) + (g > L.sixteen && g < L.sixteen + 2.2 ? tagL('MIA · 16', g, L.sixteen + 0.2) : '') + (g > L.phone - 0.5 && g < L.found ? tagL('VIVIAN REED · STEPMOTHER', g, L.phone - 0.4) : '') + vig(0.55); }
  if (g < L.light) { // out the window, the road, the rain, the headlights
    if (g < L.rain) { const S = W.miaRoom(g, 1, sm((g - L.window) / 0.8)), x = T(g, [[0, 1150], [L.window + 0.3, 1480, 1.2]], sm), w = walk(g, [[0, 1150], [L.window + 0.3, 1480, 1.2]]);
      const mia = fig(C.MIA, x, 905 - 120 * sm((g - L.window - 1.4) / 0.8), 0.85, P_('mia', g, 7, { ex: 'focus', arm3: A(g, [[0, [R0, R0]], [L.window + 1.2, [Q.reachUp, Q.reachUp], 0.6]]), ...G(g, [[0, [0.8, -0.3]]], 7), lift: w.walk.lift, bob: w.walk.bob }));
      return compose(S, cam([[L.window, C_(1.2, 1.35, 1150, 1400, 560, 520)]], g), mia.svg) + vig(0.6); }
    const S = W.road(g), x = lerp(300, 1100, sm((g - L.rain) / 2.6)), run = g * 12;
    const mia = fig(C.MIA, x, 905, 0.85, { ...live(g, 7), ex: g > L.headl ? 'shock' : 'worried', arm3: [{ fwd: 0.6 * Math.sin(run), out: 0.1, elbow: 1.2 }, { fwd: -0.6 * Math.sin(run), out: 0.1, elbow: 1.2 }], lift: [0.35 * Math.max(0, Math.sin(run)), 0.35 * Math.max(0, -Math.sin(run))], bob: 8 * Math.abs(Math.sin(run)), look: g > L.headl ? [0.9, 0] : [-0.2, 0], hood: true });
    const hk = clamp((g - L.headl) / (L.light - L.headl));
    return compose(S, camAt(1.1, x, 600, { sx: 2 * Math.sin(g * 9) }), mia.svg) + W.rainFX(g, 0.55) + W.headlights(hk) + vig(0.6); }
  // the hospital: from white to her face; she is crying and holding you; Martin beside her
  const S = W.hospital(g), white = clamp(1 - (g - L.light) / 1.4);
  const vP = P_('vivian', g, 3, { ex: g > L.helloBen ? 'smile' : 'worried', arm3: null, arms: [[0.35, -2.2 + 0.04 * Math.sin(g * 1.3)], [0.35, -2.2]], ...G(g, [[0, [0, 0.6]], [L.pregnant, [0.6, 0]], [L.wiping + 0.5, [0, 0.6]]], 3) });
  const V = figure(820, 905, 0.9, vP, C.VIVIAN_GOWN);
  const mP = P_('martin', g, 2, { ex: 'smile', arm3: A(g, [[0, [R0, R0]], [L.wiping - 0.2, [R0, Q.face], 0.5], [L.wiping + 1.6, [R0, R0], 0.7]]), ...G(g, [[0, [-0.6, 0.2]], [L.wiping + 0.5, [-0.5, 0.3]]], 2) });
  const Mx = T(g, [[0, 1500], [L.pregnant + 0.6, 1220, 1.2]], sm), Mw = walk(g, [[0, 1500], [L.pregnant + 0.6, 1220, 1.2]]);
  const Mf = figure(Mx, 905, 0.9, { ...mP, lift: Mw.walk.lift, bob: Mw.walk.bob }, C.MARTIN);
  const tears = `<path d="M ${f(V.head[0] - V.headR * 0.5)} ${f(V.head[1] + V.headR * 0.12)} q -6 ${f(V.headR * 0.4)} -2 ${f(V.headR * 0.7)}" stroke="#bfe6fb" stroke-width="6" fill="none" opacity=".8"/><path d="M ${f(V.head[0] + V.headR * 0.5)} ${f(V.head[1] + V.headR * 0.12)} q 6 ${f(V.headR * 0.4)} 2 ${f(V.headR * 0.7)}" stroke="#bfe6fb" stroke-width="6" fill="none" opacity=".8"/>`;
  const B = babyS(824, V.hL[1] + 34, 0.38, g, g > L.hated ? 'angry' : 'shock', [0, -0.6]);
  const c = cam([[L.light, C_(2.4, 2.6, 830, 830, 470, 470)], [L.pregnant, C_(1.3, 1.4, 1000, 1000, 560, 560)], [L.hated, C_(3.4, 3.7, 824, 824, V.hL[1] + 10)]], g);
  return compose(S, c, V.svg + tears + B + Mf.svg) + (g > L.crying + 1 && g < L.pregnant ? tagL('VIVIAN · NOW YOUR MOTHER', g, L.crying + 1) : '') + (g > L.pregnant + 1.2 && g < L.hated ? tagL('MARTIN · YOUR FATHER', g, L.pregnant + 1.2) : '') + flash(white) + vig(0.45); }

// ---------- II · The Nursery ----------
function ch2(g) {
  if (g < L.nightN) { const S = W.living(g);
    const Mx = T(g, [[0, 1350], [L.kiss - 0.9, 1050, 1.0]], sm), Mw = walk(g, [[0, 1350], [L.kiss - 0.9, 1050, 1.0]]);
    const lean = sm((g - L.kiss) / 0.4) * (1 - sm((g - L.kiss - 1.0) / 0.5));
    const Mf = figure(Mx, 905, 0.88, P_('martin', g, 2, { ex: 'smile', arm3: A(g, [[0, [R0, R0]], [L.kiss, [R0, { fwd: 0.8, out: 0.3, elbow: 1.4, inward: 0.6 }], 0.5], [L.fragile + 1.4, [R0, Q.open], 0.4], [L.saysNothing, [R0, R0], 0.6]]), ...G(g, [[0, [-0.6, 0]], [L.fragile, [-0.7, 0.1]]], 2), tilt: -0.08 * lean, lift: Mw.walk.lift, bob: Mw.walk.bob }), C.MARTIN);
    const Vf = figure(820, 905, 0.86, P_('vivian', g, 3, { ex: g > L.saysNothing ? 'worried' : 'neutral', arm3: null, arms: CR(g), ...G(g, [[0, [0.3, 0.3]], [L.verdict, [0.75, 0]]], 3) }), C.VIVIAN);
    const B = babyS(824, Vf.hL[1] + 34, 0.36, g, 'focus', [0.6, -0.4]);
    const c = cam([[L.c2, C_(1.2, 1.3, 1000, 960, 560, 560)], [L.fragile, C_(2.0, 2.1, 1000, 1000, 470, 470)], [L.verdict, C_(2.4, 2.6, 820, 820, 460, 460)]], g);
    return compose(S, c, Vf.svg + B + Mf.svg) + vig(0.45); }
  // night: she carries you in, tucks you in, walks out; three clicks from outside; at 2 a.m. the handle turns twice
  if (g > L.sameSound && g < L.cantScream) { const S = W.miaRoom(g, 0), tug = Math.sin(g * 11) * (g > L.sameSound + 0.6 ? 1 : 0);
    const mf = figure(900, 905, 0.9, { ...live(g, 7), ex: 'angry', arm3: [R0, { fwd: 1.05 + 0.06 * tug, out: -0.05, elbow: 0.5, inward: 0.4 }], look: [-0.5, 0], tilt: 0.03 * tug }, C.MIA);
    return compose(S, cam([[L.sameSound, C_(1.7, 1.9, 870, 860, 470, 450)]], g), mf.svg) + sepia + words('TWO YEARS', 960, 180, 70, '#fff', L.sameSound + 0.4, g, 0) + vig(0.7); }
  const N = W.nursery(g, 1, { open: g < L.hearIt - 0.4 ? 0.85 * (1 - sm((g - L.tucks - 1.6) / 0.7)) : 0, lit: g < L.hearIt - 0.4 ? 0.6 * (1 - sm((g - L.tucks - 1.6) / 0.7)) : 0 });
  const vx = T(g, [[0, 300], [L.nightN + 0.3, 900, 1.6], [L.tucks + 0.9, 300, 1.4]], sm), vw = walk(g, [[0, 300], [L.nightN + 0.3, 900, 1.6], [L.tucks + 0.9, 300, 1.4]]);
  const vivOn = g < L.hearIt - 0.2, inCrib = g > L.tucks - 0.2;
  const Vf = vivOn ? figure(vx, 905, 0.86, P_('vivian', g, 3, { ex: 'neutral', arm3: inCrib ? A(g, [[0, [R0, R0]], [L.tucks - 0.2, [Q.reach, Q.reach], 0.4], [L.tucks + 0.8, [R0, R0], 0.5]]) : null, arms: inCrib ? undefined : CR(g), ...G(g, [[0, [0.6, 0.3]], [L.tucks + 0.9, [-0.8, 0]]], 3), tilt: inCrib ? -0.06 * sm((g - L.tucks) / 0.3) * (1 - sm((g - L.tucks - 0.8) / 0.4)) : 0, lift: vw.walk.lift, bob: vw.walk.bob }), C.VIVIAN) : null;
  const handleTurn = (g > L.twoAM + 0.6 && g < L.twoAM + 1.1) || (g > L.twoAM + 1.5 && g < L.twoAM + 2.0);
  const B = inCrib ? babyS(960, 960, 0.8, g, g > L.lockedN ? 'angry' : 'focus', g > L.hearIt ? [-0.9, -0.3] : [0.3, -0.5]) : Vf ? babyS(vx + 4, Vf.hL[1] + 34, 0.36, g, 'focus') : '';
  const clicks = [L.nc1, L.nc2, L.nc3], kc = pulseAt(g, clicks, 0.2);
  const c = cam([[L.nightN, C_(1.1, 1.2, 700, 900, 600, 600)], [L.hearIt, C_(2.8, 3.0, 300, 300, 450, 450)], [L.lockedN, C_(2.2, 2.4, 960, 960, 820, 820)], [L.twoAM, C_(2.6, 2.8, 300, 300, 450, 450)], [L.satisfied, C_(2.3, 2.5, 960, 960, 830, 830)]], g);
  const sil = g > L.twoAM + 0.3 && g < L.satisfied + 0.6 ? `<rect x="160" y="1000" width="280" height="80" fill="#ffe8b0" opacity=".25"/><ellipse cx="300" cy="1040" rx="120" ry="16" fill="#000" opacity=".5"/>` : '';
  return compose(N, { ...c, sx: c.sx + shake(g, L.nc1, 4) + shake(g, L.nc2, 4) + shake(g, L.nc3, 5) + (handleTurn ? Math.sin(g * 60) * 2 : 0) }, (Vf ? Vf.svg : '') + B + sil, { front: N.cotFront }) + flash(kc * 0.1) + (g > L.nc1 && g < L.lockedN ? words(['', 'CLICK.', 'CLICK. CLICK.', 'CLICK. CLICK. CLICK.'][clicks.filter((x) => g > x).length], 960, 200, 70, '#fff', L.nc1, g, 0) : '') + (g > L.twoAM && g < L.twoAM + 2 ? words('2:00 A.M.', 1500, 200, 64, '#fff', L.twoAM, g, 0) : '') + vig(0.6); }
const CR = (g) => [[0.35, -2.2 + 0.03 * Math.sin(g * 1.2)], [0.35, -2.2]];

// ---------- III · Plans ----------
function ch3(g) {
  if (g < L.plan2) { const S = W.living(g); const toDad = g > L.worksTooWell - 1.2;
    const scream = !toDad && g > L.c3 + 1.2;
    const Vf = figure(760, 905, 0.86, P_('vivian', g, 3, { ex: toDad ? 'neutral' : 'worried', arm3: toDad ? A(g, [[0, [R0, R0]], [L.pills + 0.4, [Q.crossed, Q.crossed], 0.6]]) : null, arms: toDad ? undefined : CR(g), ...G(g, [[0, [0, 0.6]], [L.worksTooWell, [0.7, 0]]], 3) }), C.VIVIAN);
    const Mf = figure(1200, 905, 0.88, P_('martin', g, 2, { ex: g > L.pills - 0.4 ? 'neutral' : 'grin', arm3: toDad ? null : A(g, [[0, [R0, R0]]]), arms: toDad ? CR(g) : undefined, ...G(g, [[0, [-0.6, 0]], [L.worksTooWell, [0, 0.6]], [L.pills - 0.4, [-0.8, 0]]], 2) }), C.MARTIN);
    const B = toDad ? babyS(1204, Mf.hL[1] + 34, 0.36, g, 'smile', [-0.3, -0.5]) : babyS(764, Vf.hL[1] + 34 + (scream ? 3 * Math.sin(g * 40) : 0), 0.36, g, scream ? 'shock' : 'angry');
    const c = cam([[L.c3, C_(1.5, 1.6, 760, 800, 500, 500)], [L.worksTooWell - 1.2, C_(1.25, 1.3, 980, 1000, 560, 560)], [L.pills - 0.4, C_(1.9, 2.0, 1000, 1000, 480, 480)]], g);
    return compose(S, { ...c, sx: c.sx + (scream ? Math.sin(g * 50) * 3 : 0) }, Vf.svg + Mf.svg + B + (g > L.pills ? W.pills(1000, 860, 1.4) : '')) + (scream ? words('WAAAH!', 760, 200, 110, '#fff', L.c3 + 1.2, g, 6) : '') + (g < L.c3 + 2.5 ? words('PLAN 1', 960, 120, 70, '#fff', L.c3, g, 0) : '') + vig(0.45); }
  if (g < L.plan3) { if (g > L.bank && g < L.plan3) { const txt = g < L.cayman ? ['Did Vivian sign the', 'Cayman papers?'] : ['Did Vivian sign the', 'Cayman papers?'];
      return insert(g, L.bank, W.phoneScreen(960, 560, 1.2, txt, 'BANK') + (g > L.cayman ? words('CAYMAN · PAPERS · VIVIAN', 960, 960, 64, M.lampStar.base, L.cayman, g, 0) : ''), '#14161c'); }
    const N = W.nursery(g, 0); const knock = sm((g - L.knock) / 0.25);
    const Mf = figure(1150, 905, 0.88, P_('martin', g, 2, { ex: g > L.knock ? 'shock' : 'smile', arm3: A(g, [[0, [R0, Q.phone]], [L.knock, [R0, { fwd: 0.6, out: 0.4, elbow: 0.6 }], 0.25]]), ...G(g, [[0, [-0.4, 0.6]]], 2), tilt: -0.07 }), C.MARTIN);
    const ph = g < L.knock ? [Mf.hR[0], Mf.hR[1] - 16, 0] : [lerp(Mf.hR[0], 600, sm((g - L.knock) / 0.9)), lerp(Mf.hR[1], 880, sm((g - L.knock) / 0.9)), (g - L.knock) * 900];
    const phone = `<g transform="translate(${f(ph[0])} ${f(ph[1])}) rotate(${f(ph[2])})"><rect x="-22" y="-40" width="44" height="80" rx="8" fill="#22242c" stroke="${OUT}" stroke-width="3"/><rect x="-17" y="-33" width="34" height="62" fill="${g > L.knock + 0.2 ? '#a8d8f8' : '#14161c'}"/></g>`;
    const c = cam([[L.plan2, C_(1.5, 1.6, 1000, 1000, 560, 560)], [L.knock, C_(1.3, 1.35, 900, 800, 620, 650)]], g);
    return compose(N, c, Mf.svg + babyS(960, 960, 0.8, g, g > L.knock ? 'smug' : 'focus', [0.6, -0.6], {}) + phone, { front: N.cotFront }) + (g < L.plan2 + 2 ? words('PLAN 2', 960, 120, 70, '#fff', L.plan2, g, 0) : '') + vig(0.45); }
  // plan three: the door is locked; Martin, then Vivian in the doorway; "I'll stop." She doesn't.
  const dark = g > L.doesnt, N = W.nursery(g, dark ? 1 : 0.3, { open: g > L.notNormal - 0.8 && !dark ? 0.85 : 0, lit: g > L.notNormal - 0.8 && !dark ? 0.6 : 0 });
  const Mf = figure(T(g, [[0, 360], [L.notNormal, 520, 0.8]], sm), 905, 0.88, P_('martin', g, 2, { ex: 'neutral', arm3: A(g, [[0, [R0, Q.reach]], [L.notNormal, [R0, Q.open], 0.5], [L.notNormal2, [R0, R0], 0.6]]), ...G(g, [[0, [-0.8, 0]], [L.notNormal, [0.9, 0]]], 2) }), C.MARTIN);
  const Vf = figure(T(g, [[0, 1500], [L.notNormal + 0.5, 1150, 1.0]], sm), 905, 0.86, P_('vivian', g, 3, { ex: g > L.looksLong ? 'worried' : 'neutral', arm3: A(g, [[0, [R0, R0]], [L.looksLong, [Q.crossed, Q.crossed], 0.8]]), ...G(g, [[0, [-0.8, 0]], [L.illStop + 0.6, [-0.3, 0.4]]], 3) }), C.VIVIAN);
  const on = !dark;
  const c = cam([[L.plan3, C_(1.2, 1.3, 700, 760, 560, 560)], [L.notNormal2, C_(2.3, 2.5, 960, 960, 830, 830)], [L.looksLong, C_(2.0, 2.2, 1150, 1150, 470, 470)], [L.doesnt, C_(2.6, 2.8, 300, 300, 450, 450)]], g);
  const ks = [L.doesnt + 0.6, L.doesnt + 1.0, L.doesnt + 1.4], kc = pulseAt(g, ks, 0.2);
  return compose(N, { ...c, sx: c.sx + ks.reduce((s, t) => s + shake(g, t, 4), 0) }, (on ? Mf.svg + Vf.svg : '') + babyS(960, 960, 0.8, g, g > L.notNormal2 ? 'angry' : 'shock', [-0.5, -0.4]), { front: N.cotFront }) + flash(kc * 0.12) + (g < L.plan3 + 2 ? words('PLAN 3', 960, 120, 70, '#fff', L.plan3, g, 0) : '') + (g > ks[0] ? words(['', 'CLICK.', 'CLICK. CLICK.', 'CLICK. CLICK. CLICK.'][ks.filter((x) => g > x).length], 960, 200, 70, '#fff', ks[0], g, 0) : '') + vig(0.6); }

// ---------- IV · The Confession ----------
function ch4(g) {
  if (g < L.nextMorning) { const S = W.kitchen(g, 1), crawl = g < L.floor + 0.8;
    const bx = T(g, [[0, 300], [L.c4 + 0.6, 700, 2.4]], sm);
    const Bf = figure(bx, 905, 0.6, { ...live(g, 61), crouch: 1, ex: g > L.confession ? 'angry' : 'focus', arm3: crawl ? [{ fwd: 1.3 + 0.3 * Math.sin(g * 6), out: 0.1, elbow: 0.2 }, { fwd: 1.3 - 0.3 * Math.sin(g * 6), out: 0.1, elbow: 0.2 }] : [R0, R0], look: [0.8, -0.2] }, C.BEN1);
    const Vf = figure(1150, 960, 0.86, { ...P_('vivian', g, 3, { ex: 'worried', arm3: A(g, [[0, [Q.hold, Q.hold]], [L.sister + 2, [Q.face, Q.hold], 0.8], [L.confession, [Q.hold, Q.hold], 0.8]]), ...G(g, [[0, [0, 0.7]], [L.sister, [-0.6, 0.2]]], 3) }), crouch: 1 }, C.VIVIAN);
    const tears = `<path d="M ${f(Vf.head[0] - Vf.headR * 0.5)} ${f(Vf.head[1] + Vf.headR * 0.12)} q -5 ${f(Vf.headR * 0.4)} -2 ${f(Vf.headR * 0.7)}" stroke="#bfe6fb" stroke-width="5" fill="none" opacity=".8"/>`;
    const c = cam([[L.c4, C_(1.3, 1.4, 600, 900, 640, 640)], [L.floor, C_(1.6, 1.7, 1000, 1050, 600, 600)], [L.sister, C_(2.4, 2.6, 1150, 1150, 560, 560)], [L.confession, C_(2.6, 2.8, bx, bx, 740, 740)]], g);
    return compose(S, c, Bf.svg + Vf.svg + tears + W.diary(Vf.hL[0] + 50, Vf.hL[1] + 50, 0.6, -10)) + vig(0.6); }
  if (g < L.twoDays) { const S = W.bedroom(g, sm((g - L.nextMorning - 1.4) / 0.6));
    if (g > L.plate && g < L.orSo) return insert(g, L.plate, W.lockPlate(960, 520, 6) + W.diary(1400, 700, 1.4, 12), '#5a4030') + (g > L.youKnow ? words('FROM YOUR BEDROOM DOOR', 960, 950, 60, '#fff', L.youKnow, g, 0) : '') + (g > L.trophy ? words('A TROPHY?', 960, 160, 90, '#e8584a', L.trophy, g, 0) : '');
    const Bf = figure(T(g, [[0, 1200], [L.nextMorning + 0.2, 760, 1.6]], sm), 905, 0.6, { ...live(g, 61), crouch: 1, ex: 'focus', arm3: g > L.nextMorning + 1.4 ? A(g, [[0, [R0, Q.reach]]]) : [{ fwd: 1.3 + 0.3 * Math.sin(g * 6), out: 0.1, elbow: 0.2 }, { fwd: 1.3 - 0.3 * Math.sin(g * 6), out: 0.1, elbow: 0.2 }], look: [-0.6, 0.2] }, C.BEN1);
    return compose(S, cam([[L.nextMorning, C_(1.4, 1.6, 900, 760, 640, 700)]], g), Bf.svg) + (g > L.orSo ? vig(0.7) : vig(0.45)); }
  // the memory: two days before you died, Mia at her door with the lock plate
  const S = W.miaRoom(g, 0), mf = figure(820, 905, 0.9, { ...live(g, 7), ex: 'focus', arm3: [R0, { fwd: 1.1, out: 0.1, elbow: 0.8, inward: 0.3 }], look: [-0.6, -0.2] }, C.MIA);
  return compose(S, cam([[L.twoDays, C_(1.6, 1.8, 800, 780, 500, 480)]], g), mf.svg) + sepia + vig(0.7); }

// ---------- V · The Good Father ----------
function ch5(g) {
  if (g < L.kitchenW) { const S = W.living(g);
    const gx = T(g, [[0, 1900], [L.c5, 1300, 1.8]], sm), gw = walk(g, [[0, 1900], [L.c5, 1300, 1.8]]);
    const Gf = figure(gx, 905, 0.86, P_('grace', g, 9, { ex: 'worried', arm3: A(g, [[0, [R0, Q.hold]], [L.charms + 1, [Q.hold, Q.hold], 0.6]]), ...G(g, [[0, [-0.7, 0]]], 9), lift: gw.walk.lift, bob: gw.walk.bob }), C.GRACE);
    const mx = T(g, [[0, 800], [L.opens - 0.6, 300, 2.0]], sm), mw = walk(g, [[0, 800], [L.opens - 0.6, 300, 2.0]]);
    const Mf = figure(mx, 905, 0.88, P_('martin', g, 2, { ex: 'grin', arm3: A(g, [[0, [R0, R0]], [L.charms, [R0, Q.reach], 0.5], [L.charms + 1.4, [R0, Q.phone], 0.5], [L.opens, [{ fwd: 0.4, out: 0.6, elbow: 0.9 }, Q.phone], 0.4]]), ...G(g, [[0, [0.8, 0]], [L.opens + 1.5, [-0.3, 0]]], 2), lift: mw.walk.lift, bob: mw.walk.bob }), C.MARTIN);
    const c = cam([[L.c5, C_(1.15, 1.25, 1100, 1000, 560, 560)], [L.opens, C_(1.7, 1.8, 600, 450, 500, 500)]], g);
    return compose(S, c, Mf.svg + Gf.svg + W.briefcase(Gf.hR[0] + 10, Gf.hR[1] + 40, 0.9) + (g > L.charms + 0.6 && g < L.opens ? `<rect x="${f(Mf.hR[0] - 18)}" y="${f(Mf.hR[1] - 30)}" width="36" height="40" rx="6" fill="#f4f4f4" stroke="${OUT}" stroke-width="3"/>` : '')) + (g > L.c5 + 1.4 && g < L.charms ? tagL('GRACE OKOYE · BOOKKEEPER', g, L.c5 + 1.4) : '') + vig(0.45); }
  if (g < L.avoiding) { if (g > L.thief && g < L.almost) return insert(g, L.thief, [0, 1, 2].map((i) => W.paperDoc(560 + i * 400, 540, 1.1, -6 + i * 6, 'TRANSFER #' + (4410 + i * 37), 'V. Reed')).join(''), '#3a3028') + words('EVERY TRANSFER', 960, 960, 70, '#fff', L.thief, g, 0);
    const S = W.kitchen(g, 0);
    const Gf = figure(1250, 905, 0.86, P_('grace', g, 9, { ex: 'worried', arm3: A(g, [[0, [R0, Q.hold]], [L.kitchenW + 1.4, [R0, Q.beat], 0.4], [L.iKnow, [R0, Q.hold], 0.6]]), ...G(g, [[0, [-0.8, 0]]], 9), tilt: -0.05 }), C.GRACE);
    const Vf = figure(850, 905, 0.86, P_('vivian', g, 3, { ex: g > L.iKnow ? 'worried' : 'neutral', arm3: A(g, [[0, [Q.crossed, Q.crossed]], [L.iKnow + 0.6, [R0, R0], 0.8]]), ...G(g, [[0, [0.8, 0]], [L.iKnow + 0.5, [0, 0.4]]], 3) }), C.VIVIAN);
    const B = figure(1060, 920, 0.5, { ...live(g, 61), crouch: 1, ex: 'focus', look: [g < L.iKnow ? 0.8 : -0.8, -0.3] }, C.BEN1);
    const c = cam([[L.kitchenW, C_(1.4, 1.5, 1050, 1080, 540, 540)], [L.iKnow, C_(2.4, 2.6, 850, 850, 460, 460)], [L.almost, C_(2.6, 2.9, 1060, 1060, 740, 740)]], g);
    return compose(S, c, Vf.svg + B.svg + Gf.svg) + vig(0.45); }
  // the thought you avoided: a memory, Martin bending to young Mia
  if (g < L.whyWorry) { const S = W.living(g), Mf = figure(1100, 905, 0.9, { ...P_('martin', g, 2, { ex: 'smile', arm3: [R0, { fwd: 1.0, out: 0.2, elbow: 0.8, inward: 0.5 }], look: [-0.6, 0.4] }), tilt: -0.08 }, C.MARTIN);
    const mi = figure(800, 905, 0.78, { ...live(g, 7), ex: 'worried', look: [0.7, -0.4] }, C.MIA);
    return compose(S, cam([[L.avoiding, C_(1.4, 1.6, 950, 950, 520, 500)]], g), mi.svg + Mf.svg) + sepia + vig(0.65); }
  const S = W.kitchen(g, 0); return compose(S, cam([[L.whyWorry, C_(2.4, 2.7, 1060, 1060, 740, 740)]], g), figure(1060, 920, 0.5, { ...live(g, 61), crouch: 1, ex: 'worried', look: [-0.3, -0.3] }, C.BEN1).svg + figure(850, 905, 0.86, { ...live(g, 3), ex: 'worried', look: [0.5, 0.5] }, C.VIVIAN).svg) + vig(0.55); }

// ---------- VI · Friday ----------
function ch6(g) { const S = W.kitchen(g, 0);
  if (g > L.knowSmile && g < L.disappears) { // the smile: memory + "He's arranging"
    if (g < L.arranging) { const Mf = figure(1100, 905, 0.9, { ...P_('martin', g, 2, { ex: 'smile', arm3: [R0, { fwd: 1.0, out: 0.2, elbow: 0.8, inward: 0.5 }], look: [-0.6, 0.4] }), tilt: -0.08 }, C.MARTIN);
      return compose(W.living(g), cam([[L.knowSmile, C_(2.2, 2.4, 1100, 1100, 460, 460)]], g), figure(800, 905, 0.78, { ...live(g, 7), ex: 'worried', look: [0.7, -0.4] }, C.MIA).svg + Mf.svg) + sepia + vig(0.65); }
    return compose(S, cam([[L.arranging, C_(2.4, 2.6, 1200, 1200, 460, 460)]], g), figure(1200, 905, 0.88, { ...live(g, 2), ex: 'smug', look: [-0.3, 0] }, C.MARTIN).svg) + words("HE'S ARRANGING.", 960, 200, 80, '#fff', L.arranging + 0.8, g, 0) + vig(0.7); }
  const lifted = g > L.lifts + 0.5 && g < L.leaves;
  const Vf = figure(800, 960, 0.86, { ...P_('vivian', g, 3, { ex: g > L.secondChance ? 'smile' : g > L.clinic ? 'angry' : 'worried', arm3: A(g, [[0, [Q.hold, Q.hold]], [L.clinic + 1.2, [R0, Q.beat], 0.4], [L.dontHave, [Q.hold, Q.hold], 0.6]]), ...G(g, [[0, [0.8, 0]], [L.leaves + 1, [0.3, 0.4]]], 3) }), crouch: 0.75 }, C.VIVIAN);
  const mx = T(g, [[0, 1200], [L.leaves, 1900, 1.8]], sm), mw = walk(g, [[0, 1200], [L.leaves, 1900, 1.8]]);
  const Mf = g < L.leaves + 1.8 ? figure(mx, lifted ? 905 : 960, 0.88, { ...P_('martin', g, 2, { ex: g > L.worried ? 'smile' : 'neutral', arm3: lifted ? null : A(g, [[0, [Q.hold, Q.hold]], [L.c6 + 1.5, [R0, Q.beat], 0.4], [L.dontHave, [{ fwd: 0.9, out: 0.2, elbow: 0.6, inward: 0.4 }, Q.hold], 0.6], [L.lifts, [Q.reach, Q.reach], 0.5]]), arms: lifted ? CR(g) : undefined, ...G(g, [[0, [-0.8, 0]], [L.lifts, [-0.3, 0.5]]], 2), lift: mw.walk.lift, bob: mw.walk.bob }), crouch: lifted ? 0 : 0.75 }, C.MARTIN) : null;
  const benX = lifted ? Mf.hL[0] + 4 : 1010, benY = lifted ? Mf.hL[1] + 120 : 920;
  const B = g < L.leaves ? figure(benX, benY, 0.5, { ...live(g, 61), crouch: lifted ? 0 : 1, ex: g > L.knowSmile ? 'worried' : 'focus', look: [lifted ? -0.3 : 0.5, -0.3] }, C.BEN1).svg : figure(1010, 920, 0.5, { ...live(g, 61), crouch: 1, ex: 'worried', look: [-0.8, -0.3] }, C.BEN1).svg;
  const table = `<rect x="700" y="820" width="640" height="26" rx="6" fill="#8a6444" stroke="${OUT}" stroke-width="3"/>`;
  const c = cam([[L.c6, C_(1.35, 1.45, 1000, 1000, 560, 560)], [L.clinic, C_(2.2, 2.4, 800, 800, 500, 500)], [L.dontHave, C_(2.2, 2.4, 1200, 1200, 500, 500)], [L.lifts, C_(1.6, 1.7, 1100, 1150, 500, 500)], [L.disappears, C_(1.4, 1.5, 1000, 1000, 560, 560)], [L.secondChance - 0.8, C_(2.3, 2.5, 860, 860, 520, 520)]], g);
  return compose(S, c, (Mf ? Mf.svg : '') + Vf.svg + table + B) + vig(0.45); }

// ---------- VII · The Impossible Choice ----------
function ch7(g) { const N = W.nursery(g, 0.8);
  if (g > L.nightBefore && g < L.grab) { const S = W.miaRoom(g, 0), mf = figure(820, 905, 0.9, { ...live(g, 7), ex: 'focus', arm3: [R0, { fwd: 1.1 + 0.08 * Math.sin(g * 14), out: 0.1, elbow: 0.8, inward: 0.3 }], look: [-0.6, -0.2] }, C.MIA);
    return compose(S, cam([[L.nightBefore, C_(1.8, 2.1, 780, 760, 470, 440)]], g), mf.svg + W.flashDrive(mf.hR[0] - 20, mf.hR[1] - 10, 1.2)) + sepia + vig(0.7); }
  const pound = g > L.grab + 0.6 && g < L.drops, hit = pound ? Math.abs(Math.sin((g - L.grab) * 9)) : 0, dropK = sm((g - L.drops) / 0.6);
  const Vf = figure(1590, 960, 0.86, { ...P_('vivian', g, 3, { ex: g > L.drops ? 'shock' : 'worried', arm3: A(g, [[0, [Q.hold, Q.hold]], [L.keptThis + 1.5, [Q.hold, Q.chest], 0.6], [L.turnKey + 0.8, [Q.hold, Q.hold], 0.6]]), ...G(g, [[0, [-0.6, 0.4]], [L.grab, [-0.7, 0.2]]], 3) }), crouch: 0.8 }, C.VIVIAN);
  const plateIn = g < L.grab ? [Vf.hL[0] + 6, Vf.hL[1] - 16] : [990 + 40 * hit, 800 - 30 * hit];
  const drive = g > L.drops ? W.flashDrive(lerp(990, Vf.hL[0] + 60, dropK), lerp(800, Vf.hL[1] + 20, dropK) - 60 * Math.sin(Math.PI * dropK), 1.5, dropK * 380) : '';
  const c = cam([[L.c7, C_(1.25, 1.35, 1150, 1200, 600, 600)], [L.keptThis, C_(2.2, 2.4, 1590, 1590, 520, 520)], [L.toldTo, C_(2.5, 2.8, 960, 960, 830, 830)], [L.grab, C_(2.0, 2.1, 1000, 1000, 760, 760)], [L.drops, C_(2.4, 2.6, Vf.hL[0], Vf.hL[0], Vf.hL[1] - 20)]], g);
  return compose(N, { ...c, sx: c.sx + (pound ? hit * 4 : 0) }, Vf.svg + `<rect x="1700" y="850" width="160" height="110" rx="12" fill="#6a5a7a" stroke="${OUT}" stroke-width="3"/>` + babyS(960, 960, 0.8, g, g > L.grab ? 'clench' : 'worried', [0.7, -0.2]) + W.lockPlate(plateIn[0], plateIn[1], 1.4, g > L.pops ? 1 : 0) + drive, { front: N.cotFront }) + (pound ? words('BANG!', 700 + 100 * Math.sin(g * 3), 260, 100, '#fff', L.grab + 0.6, g, 6) : '') + (g > L.choice && g < L.nightBefore ? words('STAY QUIET  /  TELL THE TRUTH', 960, 160, 60, '#fff', L.choice + 0.5, g, 0) : '') + vig(0.6); }

// ---------- VIII · The Revelation ----------
function ch8(g) { const N = W.nursery(g, 0);
  const screen = g < L.books ? '' : g < L.email ? `<text x="-130" y="-170" font-family="Liberation Mono" font-size="15" fill="#1a1a1a">LEDGER_2.xlsx</text>` + Array.from({ length: 7 }, (_, i) => `<rect x="-130" y="${-150 + i * 20}" width="260" height="14" fill="${i % 2 ? '#dfe8f0' : '#c8d8e8'}"/>`).join('') : g < L.note ? `<text x="-130" y="-170" font-family="Liberation Sans" font-weight="bold" font-size="15" fill="#1a1a1a">From: Martin Reed</text><text x="-130" y="-120" font-family="Liberation Sans" font-size="16" fill="#1a1a1a">Lock her in until Monday.</text><text x="-130" y="-96" font-family="Liberation Sans" font-size="16" fill="#1a1a1a">She can't talk to anyone</text><text x="-130" y="-72" font-family="Liberation Sans" font-size="16" fill="#1a1a1a">before the audit.</text>` : `<text x="-120" y="-150" font-family="DejaVu Sans" font-style="oblique" font-size="17" fill="#1e2a4a">If you find this, Vivian,</text><text x="-120" y="-124" font-family="DejaVu Sans" font-style="oblique" font-size="17" fill="#1e2a4a">it isn't you. Dad lied</text><text x="-120" y="-98" font-family="DejaVu Sans" font-style="oblique" font-size="17" fill="#1e2a4a">to us both. — Mia</text>`;
  if (g > L.email && g < L.three) { const big = W.laptop(960, 800, 3.2, screen); return insert(g, L.email, big, '#2a2e3a') + (g > L.noteText ? `<g opacity="${f(0.35 * sm((g - L.noteText) / 0.6))}">${figure(1650, 1100, 1.2, { ...live(g, 7), ex: 'smile', look: [-0.6, -0.2] }, C.MIA).svg}</g>` : ''); }
  const gx = T(g, [[0, 2100], [L.plugs + 1, 1760, 1.6]], sm), gw = walk(g, [[0, 2100], [L.plugs + 1, 1760, 1.6]]);
  const Gf = figure(gx, 905, 0.86, P_('grace', g, 9, { ex: 'focus', arm3: [R0, R0], look: [-0.6, 0.5], tilt: -0.06, lift: gw.walk.lift, bob: gw.walk.bob }), C.GRACE);
  const shield = g > L.reaches + 0.2, vx = T(g, [[0, 1540], [L.reaches + 0.2, 640, 0.9]], (u) => (u <= 0 ? 0 : spring(u * 1.1)));
  const Vf = figure(vx, shield ? 905 : 960, 0.86, { ...P_('vivian', g, 3, { ex: g > L.sweating - 0.3 ? 'angry' : g > L.clicked ? 'worried' : 'shock', arm3: A(g, [[0, [Q.hold, Q.hold]], [L.clicked + 2, [Q.face, Q.face], 0.8], [L.walksIn, [Q.hold, Q.hold], 0.6], [L.between - 0.6, [Q.open, Q.open], 0.4]]), ...G(g, [[0, [-0.7, 0.2]], [L.plugs, [0.2, 0.5]], [L.walksIn, [-0.9, 0]], [L.between, [-0.9, 0]]], 3) }), crouch: shield ? 0 : 0.8 }, C.VIVIAN);
  const mx = T(g, [[0, 220], [L.walksIn + 0.4, 420, 1.2], [L.reaches, 460, 0.5]], sm), mw = walk(g, [[0, 220], [L.walksIn + 0.4, 420, 1.2]]);
  const Mf = g > L.walksIn ? figure(mx, 905, 0.88, P_('martin', g, 2, { ex: g > L.walksIn + 1.4 ? (g > L.sweating ? 'worried' : 'neutral') : 'smile', arm3: A(g, [[0, [R0, Q.hold]], [L.honey, [R0, Q.open], 0.4], [L.reaches, [R0, Q.reach], 0.5]]), ...G(g, [[0, [0.8, 0]]], 2), lift: mw.walk.lift, bob: mw.walk.bob }), C.MARTIN) : null;
  const sweat = Mf && g > L.sweating ? `<path d="M ${f(Mf.head[0] + Mf.headR * 0.7)} ${f(Mf.head[1] - Mf.headR * 0.3)} q 8 14 0 22 q -8 -8 0 -22" fill="#bfe6fb" stroke="#6aa8d0" stroke-width="2"/>` : '';
  const desk = `<rect x="1460" y="820" width="300" height="24" rx="5" fill="#8a6444" stroke="${OUT}" stroke-width="3"/>` + W.laptop(1610, 820, 0.75, screen);
  const c = cam([[L.c8, C_(2.4, 2.6, 1540, 1540, 520, 520)], [L.plugs, C_(1.4, 1.5, 1450, 1500, 580, 580)], [L.three, C_(2.3, 2.5, 1540, 1540, 520, 520)], [L.walksIn, C_(1.05, 1.1, 960, 960, 560, 560)], [L.honey, C_(2.1, 2.3, 460, 460, 480, 480)], [L.sweating, C_(2.1, 2.3, 1540, 1540, 500, 500)], [L.reaches, C_(1.25, 1.35, 700, 700, 600, 600)]], g);
  return compose(N, c, desk + (Mf ? Mf.svg + sweat : '') + babyS(960, 960, 0.8, g, g > L.walksIn ? 'worried' : 'focus', [g > L.walksIn ? -0.8 : 0.5, -0.3]) + (shield ? '' : Vf.svg) + Gf.svg, { front: N.cotFront + (shield ? Vf.svg : '') }) + vig(0.45); }

// ---------- IX · Second Life ----------
function ch9(g) {
  if (g < L.trial) { const S = W.living(g); const out = sm((g - (L.trial - 3)) / 2.5);
    const Gf = figure(600, 905, 0.86, P_('grace', g, 9, { ex: 'focus', arm3: [R0, Q.phone], look: [0.6, 0] }), C.GRACE);
    const Mf = figure(lerp(1100, 1700, out), 905, 0.88, { ...live(g, 2), ex: 'angry', arm3: [{ fwd: -0.3, out: 0.05, elbow: 1.2, inward: 1.4 }, { fwd: -0.3, out: 0.05, elbow: 1.2, inward: 1.4 }], look: [-0.5, 0] }, C.MARTIN);
    const Of = figure(lerp(1260, 1860, out), 905, 0.88, { ...live(g, 12), ex: 'neutral', arm3: [R0, Q.reach] }, C.OFFICER);
    const red = 0.12 * (Math.sin(g * 8) > 0 ? 1 : 0), blue = 0.12 * (Math.sin(g * 8) <= 0 ? 1 : 0);
    return compose(S, cam([[L.c9, C_(1.15, 1.25, 1000, 1100, 560, 560)]], g), Gf.svg + Mf.svg + Of.svg) + `<rect width="1920" height="1080" fill="#e84040" opacity="${red}"/><rect width="1920" height="1080" fill="#4060e8" opacity="${blue}"/>` + vig(0.5); }
  if (g < L.bedtime) { const S = W.court(g);
    const people = figure(500, 905, 0.86, { ...live(g, 9), ex: 'focus', look: [0.6, 0] }, C.GRACE).svg + figure(960, 905, 0.88, { ...live(g, 2), ex: 'worried', look: [0, 0.3] }, C.MARTIN).svg + figure(1420, 905, 0.86, { ...live(g, 3), ex: 'worried', look: [-0.6, 0.2] }, C.VIVIAN).svg;
    const c = cam([[L.trial, C_(1.1, 1.2, 960, 960, 540, 540)], [L.fifteen, C_(2.0, 2.2, 960, 960, 460, 460)], [L.probation, C_(2.0, 2.2, 1420, 1420, 470, 470)]], g);
    return compose(S, c, people) + (g > L.fifteen && g < L.probation ? words('15 YEARS', 960, 200, 110, '#fff', L.fifteen + 0.4, g, 0) : '') + (g > L.probation + 0.4 ? words('PROBATION', 960, 200, 90, '#fff', L.probation + 1.2, g, 0) : '') + vig(0.45); }
  if (g < L.sundays) { const S = W.benRoom(g, 1);
    const vx = T(g, [[0, 900], [L.noLock - 1.2, 1300, 1.4]], sm), vw = walk(g, [[0, 900], [L.noLock - 1.2, 1300, 1.4]]);
    const Vf = figure(vx, 905, 0.86, P_('vivian', g, 3, { ex: 'smile', arm3: A(g, [[0, [R0, Q.reach]], [L.bedtime + 2, [R0, R0], 0.6], [L.noLock, [R0, { fwd: 0.6, out: 0.4, elbow: 0.6 }], 0.6], [L.noClicks, [R0, R0], 0.8]]), ...G(g, [[0, [-0.6, 0.3]], [L.gnBen, [-0.9, 0.2]]], 3), lift: vw.walk.lift, bob: vw.walk.bob }), C.VIVIAN);
    const Bf = figure(680, 905, 0.7, { ...P_('ben', g, 62, { ex: 'smile', arm3: [R0, R0], look: [0.8, -0.3] }), crouch: 0.5 }, C.BEN6);
    const c = cam([[L.bedtime, C_(1.2, 1.3, 960, 1000, 560, 560)], [L.noClicks, C_(2.4, 2.6, 1300, 1300, 440, 440)], [L.gnBen, C_(1.9, 2.0, 1300, 1300, 470, 470)], [L.waited, C_(2.2, 2.4, 680, 680, 560, 560)], [L.stays, C_(1.15, 1.2, 1000, 1000, 560, 560)]], g);
    return compose(S, c, Bf.svg + Vf.svg) + (g > L.noClicks && g < L.gnBen ? words('NO CLICKS.', 960, 200, 90, '#fff', L.noClicks, g, 0) : '') + vig(0.45); }
  const S = W.cemetery(g);
  const Vf = figure(980, 905, 0.86, P_('vivian', g, 3, { ex: 'worried', arm3: [R0, { fwd: 0.4, out: 0.3, elbow: 0.2 }], look: [0.6, 0.4] }), C.VIVIAN);
  const Bf = figure(860, 905, 0.7, { ...live(g, 62), ex: 'smile', arm3: [R0, { fwd: 0.5, out: -0.2, elbow: 0.3 }], look: [0.5, -0.3] }, C.BEN6);
  const end = g > L.tellMe;
  return compose(S, cam([[L.sundays, C_(1.2, 1.35, 1100, 1100, 560, 560)], [L.sorry, C_(1.9, 2.1, 960, 960, 520, 520)], [L.tellMe, C_(1.0, 1.0, 1000, 1000, 560, 560)]], g), Bf.svg + Vf.svg) + (end ? `<rect width="1920" height="1080" fill="#1a1210" opacity="${f(0.55 * sm((g - L.tellMe) / 0.8))}"/>` + words('WHICH PARENT WOULD YOU HAVE BELIEVED?', 960, 540, 64, '#fff', L.tellMe + 0.6, g, 0) : '') + vig(0.45); }

// ---------- router, HUD, chapter cards, transitions ----------
const CH = [[L.c1, ch1, 'I · Three Clicks', 'THE NIGHT YOU DIED'], [L.c2, ch2, 'II · The Nursery', 'AGE: 0 DAYS'], [L.c3, ch3, 'III · Plans', 'AGE: 3 MONTHS'], [L.c4, ch4, 'IV · The Confession', 'AGE: 5 MONTHS'],
  [L.c5, ch5, 'V · The Good Father', 'AGE: 7 MONTHS'], [L.c6, ch6, 'VI · Friday', 'AGE: 9 MONTHS'], [L.c7, ch7, 'VII · The Impossible Choice', 'THURSDAY NIGHT'], [L.c8, ch8, 'VIII · The Revelation', 'FRIDAY, 7:00 A.M.'], [L.c9, ch9, 'IX · Second Life', 'THAT AFTERNOON']];
CH[0][0] = 0;
const cardOf = (g, i) => i < 8 ? CH[i][3] : g < L.trial ? 'THAT AFTERNOON' : g < L.bedtime ? 'SIX MONTHS LATER' : 'AGE: 6 YEARS';
const hud = (clock, chap) => `<g><rect x="${f(1860 - clock.length * 22 - 60)}" y="34" width="${clock.length * 22 + 60}" height="70" rx="35" fill="${M.label}" stroke="${OUT}" stroke-width="3.5"/><text x="1830" y="82" text-anchor="end" font-family="Liberation Mono" font-weight="bold" font-size="38" fill="#2e221c">${clock}</text></g><g><rect x="56" y="956" width="${chap.length * 21 + 64}" height="66" rx="33" fill="${M.chip}"/><text x="88" y="1000" font-family="Liberation Sans" font-weight="bold" font-size="32" fill="${M.label}">${chap}</text></g>`;
// sub-scene cut times inside chapters, for cut-safe motion blur
export const CUTS = Object.values(L).sort((a, b) => a - b);
// word-synced visual cues (the narrator names it -> it appears)
const CUES = [
  { t: at('The audit is Friday') + 0.6, d: 1.9, kind: 'calendar', side: 'center', title: 'AUDIT WEEK', mark: 'FRI', note: 'AUDIT', scale: 1.45 },
  { t: at('Lakeview.'), d: 1.6, kind: 'building', side: 'center', label: 'LAKEVIEW CLINIC', scale: 1.15 },
  { t: at('few weeks of rest'), d: 1.6, kind: 'calendar', side: 'center', title: 'A FEW WEEKS', mark: '', rows: 3, strike: 3, scale: 1.3 },
  { t: at('gone before the audit') + 0.3, d: 1.5, kind: 'calendar', side: 'center', title: 'AUDIT WEEK', mark: 'FRI', note: 'GONE?', scale: 1.3 },
  { t: at("won't sign anything"), d: 1.8, kind: 'doc', side: 'center', title: 'TRANSFER', sig: false, refuse: true, scale: 1.2 },
  { t: at('Your name is already'), d: 2.6, kind: 'docStack', side: 'center', n: 5, name: 'V. Reed', scale: 1.35 },
];
export function draw(g) { let i = 0; while (i < CH.length - 1 && g >= CH[i + 1][0] - 0.25) i++;
  let v = CH[i][1](g) + cueLayer(g, CUES);
  // chapter change: a short dip (0.25 s out of the old chapter is handled by starting the new one early, then 0.35 s in)
  const t0 = CH[i][0]; if (i > 0 && g < t0 + 0.2) v += `<rect width="1920" height="1080" fill="#000" opacity="${f(1 - clamp((g - (t0 - 0.25)) / 0.45))}"/>`;
  v += hud(cardOf(g, i), CH[i][2]);
  if (i > 0 && g > t0 && g < t0 + 2.4) { const tk = sm((g - t0 - 0.15) / 1.0), op = clamp((g - t0) / 0.3) * clamp((t0 + 2.4 - g) / 0.4), title = CH[i][2].split(' · ')[1].toUpperCase();
    v += `<g opacity="${f(op)}"><rect x="0" y="420" width="1920" height="200" fill="#1a1210" opacity=".35"/><text x="960" y="545" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif" font-weight="bold" font-size="76" letter-spacing="${f(28 - 18 * tk)}" fill="#f6eedc" stroke="${OUT}" stroke-width="9" paint-order="stroke">${title}</text></g>`; }
  if (g < 4.5) v += `<g opacity="${f(clamp((4.5 - g) / 0.6))}"><text x="960" y="1040" text-anchor="middle" font-family="Liberation Sans" font-size="24" fill="#fff" opacity=".8">An original animated story. Narration and voices are AI-generated.</text></g>`;
  return v; }
export const mbAt = (g) => { for (const c of CUTS) if (g - c >= 0 && g - c < 2 / 30) return 1; const fast = [L.knock, L.reaches, L.grab + 0.8, L.drops, L.click1, L.click2, L.click3]; return fast.some((t) => Math.abs(g - t) < 0.3) ? 3 : 1; };
