// "What If You Were Reborn as a Mafia Boss's Only Weakness?" — continuous scenes (fluid engine) + the reference-style
// layer: one visual per phrase (word-synced cues), a goal HUD (day · time left · SUSPECTS n counting down), name tags,
// lower-third captions of every quoted line, flashbacks, the hook's title card. Direction rules (learned on Secret
// Child): every action the narrator names is performed on screen; furniture at real heights; held objects in hands;
// babies are carried in a front carrier (arms free) or held with visible hands.
import fs from 'fs';
import { figure, baby } from '../../ifsuperpower/src/characters/figure.mjs';
import { M } from '../../ifsuperpower/src/style/palette.mjs';
import { OUT } from '../../ifsuperpower/src/style/lines.mjs';
import { compose, camAt, f, clamp, lerp, blink, breath, spring } from '../../enemy-baby/src/base.mjs';
import { fluidEngine, POSE as Q, R0, sm } from '../../ifsuperpower/src/fluid.mjs';
import { cueLayer, goalHUD, nameTag, quoteCap, titleCard } from '../../ifsuperpower/src/visuals.mjs';
import * as KW from '../../killer-child/full/src/world.mjs';
import * as W from './world.mjs';
const { C, ICON } = W;
const J = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url)));
const SPEAK = (() => { try { return J('../story/speak.json'); } catch (e) { return []; } })();
const LINES = Object.fromEntries(J('../dialogue/lines.json').map(([id, , , t]) => [id, t]));
const VIS = (() => { const o = {}; for (const s of SPEAK) { try { o[s.id] = J(`../dialogue/visemes/${s.id}.json`).mouthCues; } catch (e) { } } return o; })();
const WORDS = J('../timeline/words.json').words;
const E = fluidEngine({ words: WORDS, speak: SPEAK, visemes: VIS });
const at = E.at, T = E.track, A = E.arms, G = E.gaze, walk = E.walkX;
export const DURATION = WORDS[WORDS.length - 1].end + 3;

// ---------- landmarks ----------
const L = {}; const m = (k, p, from) => { L[k] = at(p, from); return L[k]; };
// I · hook
m('c1', 'Twelve men in black suits'); m('dangerous', 'while the most dangerous man'); m('father', 'He is your father'); m('neverLost', 'He has never lost'); m('looks', 'And he looks at you');
m('ring', 'Then the phone on the nursery wall rings'); m('oneSentence', 'and a voice says one sentence'); m('thatsYou', "That's you."); m('ellie', 'Nine months ago you were Ellie Park'); m('erNurse', 'an ER nurse who died');
m('bean', 'Now you are five days old'); m('cantWalk', "You can't walk."); m('nanny', 'You eat when a nanny says so'); m('windows', 'and the only windows'); m('lowers', 'But nobody lowers their voice');
m('someone', 'Someone in this house is telling Orr'); m('fiveDays', 'You have five days to find out who'); m('breakfast', 'is dead by breakfast'); m('title', 'So, what if you were reborn');
// II · coin
m('c2', 'Every morning at six'); m('clink1', 'Clink.', L.c2); m('catch1', 'Catch.', L.c2); m('heads1', '"Heads, you live,"'); m('cook', 'He says it to the cook'); m('lawyers', 'He says it to his lawyers'); m('garden', 'He said it to a man in the garden'); m('eleven', 'You watch the coin land eleven');
m('luck', "A man who never loses a toss doesn't"); m('planning', 'He believes in planning'); m('captains', 'At nine, the captains file in'); m('nobodySits', 'Nobody sits until Vale sits'); m('nobodySpeaks', 'Nobody speaks until he flips');
m('thatNight', 'That night you hear him on the phone'); m('namePrice', 'Name your price'); m('laughs', 'And Vale laughs, softly'); m('four', 'Four people are close enough'); m('ruiz2', 'Ruiz, his right hand'); m('pia2', 'Pia, the nanny');
m('sato2', 'Doc Sato, the pediatrician'); m('lena2', 'And Lena, his sister'); m('plan', 'Your plan is simple'); m('nurse2', 'You were an ER nurse, after all'); m('readRoom', 'You know how to read a room');
// III · Pia
m('c3', 'Pia hums while she folds'); m('noon', 'At noon she steps into the laundry'); m('whispers', 'and whispers into a phone'); m('cant', "I can't, mi hija"); m('secretPhone', 'A secret phone.'); m('falls', 'and you scream until the phone falls'); m('faceUp', 'It lands face up');
m('notSelling', "Pia isn't selling you"); m('paying', 'Pia is paying for her'); m('bends', 'Ruiz bends down'); m('nobodySaw', 'Nobody saw this'); m('nods', 'Pia nods, shaking'); m('gone1', "That's one suspect gone"); m('price', 'everybody has a price');
// IV · Sato & Lena
m('c4', 'On Wednesday Doc Sato weighs you'); m('shake4', 'His hands shake'); m('kickBag', 'You kick it open'); m('note', 'and a note from Orr'); m('foundHim', "You think you've found him"); m('dragging', 'You can already hear the guards'); m('kneels', 'he drops to his knees');
m('swear', 'I never answered him'); m('notAngry', "Vale doesn't get angry"); m('clink2', 'Clink.', L.notAngry); m('catch2', 'Catch.', L.clink2); m('youLive', 'You live,', L.clink2); m('lenaTakes', 'That night, Lena tries to take you'); m('blocks', 'Then Vale steps into the hallway');
m('letMe', 'Let me take her tonight'); m('notTonight', 'Not tonight,'); m('whyFriday', 'Friday. Why Friday?'); m('answer4', "You don't like the answer");
// V · Ruiz
m('c5', 'Only Ruiz is left'); m('drives', 'and drives.'); m('kick5', 'You kick. You scream.'); m('promise', 'He made me promise'); m('sorry', 'He looks sorry'); m('warehouse', 'He stops outside a closed warehouse');
m('driver', "Orr's driver is waiting"); m('handsEnv', 'Ruiz hands him an envelope'); m('itsHim', "It's him."); m('inEnv', "Then you see what's in the envelope"); m('map', 'A map of the docks'); m('time1158', 'Friday, 11:58 p.m.');
m('errand', "Ruiz isn't a traitor"); m('signed', 'And the man who gave him the envelope');
// VI · docks
m('c6', 'Friday, at the docks'); m('lines6', "Orr's men line up"); m('middle', 'In the middle stands Vale'); m('takeHer', 'Take her,', L.middle); m('handsYou', 'He hands you to Ruiz'); m('whoHands', 'who hands you to'); m('gasp', "Vale's men gasp"); m('camera', 'a camera flashes');
m('understand', 'You finally understand'); m('war', 'A war, with the whole city'); m('blame', 'If Orr takes his daughter'); m('everyMan', 'he told every man who ever'); m('rigged1', 'He never told them the coin was rigged'); m('frowns', 'Orr frowns'); m('tooEasy', 'Too easy, Dante'); m('oldWay', 'The old way,'); m('clink3', 'Clink.', L.oldWay);
m('kick6', 'You kick. Your tiny foot'); m('picks', 'Orr picks it up'); m('twoHeads', 'Two heads,'); m('saysNothing', 'Vale says nothing');
// VII · second life
m('c7', 'Orr walks away that night'); m('cantWin', "You can't win a war"); m('lenaOut', 'Lena takes you out of the dock gate'); m('alone', 'He stands on the wet planks alone'); m('clink4', 'Clink.', L.alone); m('catch4', 'Catch.', L.clink4); m('fogSw', 'The fog swallows');
m('testifies', 'Ruiz testifies'); m('surgery', "Pia's daughter gets her surgery"); m('nothing7', 'Vale gets nothing'); m('stopAnswer', 'His captains stop answering'); m('yearLater', 'A year later'); m('drawer', 'You find a silver coin');
m('headsAgain', 'Heads again'); m('takesIt', 'She takes it from you gently'); m('youKnow', 'But you know exactly'); m('tellMe', 'So tell me');
export { L };

// ---------- helpers ----------
const live = (g, seed, extra = {}) => ({ blink: blink(g, seed), breath: breath(g, seed), hands: ['relaxed', 'relaxed'], wrist: [0.05 * Math.sin(g * 1.4 + seed), 0.05 * Math.sin(g * 1.1 + seed)], ...extra });
const P_ = (who, g, seed, o) => { const mo = E.mouth(who, g); return { ...live(g, seed), ...o, mouth: mo || o.mouth, tilt: (o.tilt || 0) + (mo ? 0.012 * Math.sin(g * 5.2) : 0) }; };
const babyS = (x, y, s, g, ex, look = [0, 0], extra = {}) => baby(x, y, s, { ex, look, blink: blink(g, 41), breath: breath(g, 41), ...extra }, C.BABY).svg;
const vig = (op = 0.5) => `<defs><radialGradient id="mv" cx=".5" cy=".5" r=".75"><stop offset=".58" stop-color="#05080c" stop-opacity="0"/><stop offset="1" stop-color="#05080c" stop-opacity="${op}"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#mv)"/>`;
const sepia = `<rect width="1920" height="1080" fill="#d8b88a" opacity=".38" style="mix-blend-mode:multiply"/><rect width="1920" height="1080" fill="#f4e2c0" opacity=".2"/>`;
const chip = (txt) => `<g><rect x="${f(960 - txt.length * 11 - 30)}" y="40" width="${txt.length * 22 + 60}" height="54" rx="27" fill="#1a1416" opacity=".85"/><text x="960" y="76" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="28" fill="#fff">${txt}</text></g>`;
const big = (txt, g, t0, y = 230, size = 110, col = '#fff') => { if (g < t0) return ''; const k = spring((g - t0) * 1.5); return `<g transform="translate(960 ${y}) scale(${f(0.5 + 0.5 * k)})"><text text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="${size}" fill="${col}" stroke="${OUT}" stroke-width="${size / 10}" paint-order="stroke">${txt}</text></g>`; };
const flash = (g, t0, d = 0.15) => g > t0 && g < t0 + d ? `<rect width="1920" height="1080" fill="#fff" opacity="${f(0.8 * (1 - (g - t0) / d))}"/>` : '';
const C_ = (z0, z1, x0, x1, y0, y1, d) => (u, len) => camAt(lerp(z0, z1, sm(u / (d || len))), lerp(x0, x1 ?? x0, sm(u / (d || len))), lerp(y0, y1 ?? y0, sm(u / (d || len))));
const cam = (setups, g) => E.camera(g, setups);
const scr = (c, p) => [(p[0] - c.cx) * c.z + 960, (p[1] - c.cy) * c.z + 540];
const tagAt = (c, F, name, sub, g, t0, t1) => g > t0 && g < t1 ? (() => { const s = scr(c, F.head); return nameTag(name, sub, clamp(s[0] + 90, 40, 1500), clamp(s[1] - 60, 120, 900), clamp((g - t0) / 0.35) * clamp((t1 - g) / 0.3)); })() : '';
const EAR = { fwd: 0.35, out: 0.3, elbow: 2.55, inward: 0.15 };
const FLIP = { fwd: 0.75, out: 0.2, elbow: 1.35, inward: 0.25 };      // coin hand in front of the chest
const REACHL = { fwd: 0.85, out: 1.05, elbow: 0.35 };                  // left arm out to the screen-left
const OFFER = { fwd: 1.1, out: 0.15, elbow: 0.45, inward: 0.3 };
const handset = (F) => `<rect x="${f(F.hR[0] - 12)}" y="${f(F.hR[1] - 44)}" width="24" height="52" rx="8" fill="#e8d8b8" stroke="${OUT}" stroke-width="3"/>`;
const cellAtEar = (F) => `<rect x="${f(F.hR[0] - 12)}" y="${f(F.hR[1] - 44)}" width="24" height="48" rx="6" fill="#22242c" stroke="${OUT}" stroke-width="3"/>`;
// the coin toss: from the hand up ~230 px and back, spinning; caught at the end; resting in the hand otherwise
function coinToss(F, g, t0, opts = {}) { const d = opts.dur || 0.9, u = (g - t0) / d, hx = F.hR[0], hy = F.hR[1] - 14;
  if (u < 0 || u > 1) return u > 1 && !opts.gone ? W.coin(hx, hy, 0.8, 0) : u < 0 ? W.coin(hx, hy, 0.8, 0) : '';
  const y = hy - 230 * 4 * u * (1 - u); return W.coin(hx + (opts.dx || 0) * u, y, 0.9, u * 20); }
const carrier = (F, g, ex, look = [0, -0.5], extra = {}, col = '#3a3a44') => { const r = F.headR, hx = F.head[0], hy = F.head[1], by = hy + r * 2.6;
  const shL = [hx - r * 0.95, hy + r * 1.25], shR = [hx + r * 0.95, hy + r * 1.25], pw = r * 0.95, pt = by + r * 0.1, pb = by + r * 1.55;
  const strap = (a, b) => `<path d="M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])}" stroke="${OUT}" stroke-width="${f(r * 0.3)}" stroke-linecap="round"/><path d="M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])}" stroke="${col}" stroke-width="${f(r * 0.22)}" stroke-linecap="round"/>`;
  return strap(shL, [hx - pw * 0.9, pt + r * 0.1]) + strap(shR, [hx + pw * 0.9, pt + r * 0.1]) + babyS(hx, by + r * 0.55, 0.36, g, ex, look, extra)
    + `<path d="M ${f(hx - pw)} ${f(pt)} Q ${f(hx)} ${f(pt + r * 0.35)} ${f(hx + pw)} ${f(pt)} L ${f(hx + pw * 0.92)} ${f(pb - r * 0.25)} Q ${f(hx)} ${f(pb + r * 0.2)} ${f(hx - pw * 0.92)} ${f(pb - r * 0.25)} Z" fill="${col}" stroke="${OUT}" stroke-width="3"/>`; };
// a baby held out in two hands (handover): baby + the holder's two hands visible on its sides
const heldOut = (x, y, g, ex, skin = 'skin', look = [0, -0.4]) => babyS(x, y, 0.36, g, ex, look) + `<ellipse cx="${f(x - 46)}" cy="${f(y + 10)}" rx="15" ry="12" fill="${M[skin].base}" stroke="${OUT}" stroke-width="3"/><ellipse cx="${f(x + 46)}" cy="${f(y + 10)}" rx="15" ry="12" fill="${M[skin].base}" stroke="${OUT}" stroke-width="3"/>`;
const babyFoot = (x, y, k, dir = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${dir} 1) rotate(${f(-20 + 30 * k)})"><rect x="0" y="-12" width="${f(40 + 30 * k)}" height="24" rx="12" fill="#dde4ee" stroke="${OUT}" stroke-width="3"/><ellipse cx="${f(50 + 30 * k)}" cy="0" rx="20" ry="16" fill="${M.skinBaby.base}" stroke="${OUT}" stroke-width="3"/></g>`;
const cellBack = (p, rot = 0) => `<g transform="translate(${f(p[0])} ${f(p[1] - 16)}) rotate(${f(rot)})"><rect x="-17" y="-30" width="34" height="60" rx="7" fill="#2a2c34" stroke="${OUT}" stroke-width="3"/><circle cx="-4" cy="-17" r="4" fill="#5a6a8a"/></g>`;
const envInHand = (p, rot = 0) => `<g transform="translate(${f(p[0])} ${f(p[1] - 4)}) rotate(${f(rot)})"><rect x="-40" y="-26" width="80" height="52" fill="#d8c8a0" stroke="${OUT}" stroke-width="3"/><path d="M -40 -26 L 0 4 L 40 -26" fill="none" stroke="${OUT}" stroke-width="2"/></g>`;
const noteInHand = (p) => `<g transform="translate(${f(p[0])} ${f(p[1] - 10)}) rotate(-8)"><rect x="-30" y="-38" width="60" height="76" fill="#f4ecd8" stroke="${OUT}" stroke-width="3"/>${[0, 1, 2, 3].map((i) => `<rect x="-22" y="${-26 + i * 14}" width="${40 - (i % 2) * 10}" height="5" fill="#3a2a1a" opacity=".5"/>`).join('')}</g>`;
const docBag = (x, y, open = 0) => `<g transform="translate(${f(x)} ${f(y)}) scale(0.7)"><path d="M -90 0 L 90 0 L 100 -90 L -100 -90 Z" fill="#3a2a22" stroke="${OUT}" stroke-width="4"/><path d="M -40 -90 Q -40 -130 0 -130 Q 40 -130 40 -90" fill="none" stroke="${OUT}" stroke-width="7"/>${open ? `<rect x="-60" y="-62" width="120" height="34" rx="4" fill="#140e0c"/>` : ''}<g transform="translate(-60 -62) rotate(${f(-150 * open)})"><rect x="0" y="0" width="120" height="36" rx="4" fill="#4a3a30" stroke="${OUT}" stroke-width="3"/><rect x="52" y="10" width="16" height="14" fill="#c8a040"/></g></g>`;
const scale = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-110" y="-24" width="220" height="24" rx="6" fill="#e8ecf0" stroke="${OUT}" stroke-width="3"/><path d="M -100 -24 Q 0 -80 100 -24 Z" fill="#cfe0ec" stroke="${OUT}" stroke-width="3"/><rect x="-26" y="-16" width="52" height="12" rx="3" fill="#2a3440"/></g>`;
const potSpoon = (x, y, k) => `<g transform="translate(${f(x)} ${f(y)})"><ellipse cx="0" cy="0" rx="58" ry="20" fill="#9aa0a8" stroke="${OUT}" stroke-width="3"/><rect x="-58" y="-60" width="116" height="60" fill="#b8bec6" stroke="${OUT}" stroke-width="3"/><g transform="translate(40 ${f(-90 + 26 * k)}) rotate(${f(-30 + 40 * k)})"><rect x="-6" y="-70" width="12" height="80" rx="6" fill="#c8a070" stroke="${OUT}" stroke-width="2"/></g></g>`;
const map = `<g><rect x="-260" y="-180" width="520" height="360" fill="#e8dcc0" stroke="#2e221c" stroke-width="6"/><path d="M -260 40 Q -60 0 0 80 T 260 60 L 260 180 L -260 180 Z" fill="#a8c4d8"/>${[-180, -60, 60, 180].map((x) => `<rect x="${x - 20}" y="40" width="40" height="70" fill="#8a6a4a" stroke="#2e221c" stroke-width="3"/>`).join('')}<path d="M 60 40 m -26 -26 l 52 52 m 0 -52 l -52 52" stroke="#d8443a" stroke-width="10"/><text x="-230" y="-120" font-family="DejaVu Sans" font-weight="bold" font-style="oblique" font-size="40" fill="#1e3a8a">FRI 11:58 PM</text><text x="120" y="-40" font-family="DejaVu Sans" font-style="oblique" font-size="34" fill="#1e3a8a">— D.V.</text></g>`;
const patient = (x, y) => `<g><ellipse cx="${x}" cy="${y}" rx="250" ry="34" fill="#a8c8e0" stroke="${OUT}" stroke-width="3"/><circle cx="${x - 260}" cy="${y - 30}" r="42" fill="${M.skin.base}" stroke="${OUT}" stroke-width="3"/><path d="M ${x - 300} ${y - 40} Q ${x - 260} ${y - 90} ${x - 220} ${y - 40}" fill="#5a4030"/></g>`;
const guardsRow = (g, xs, y = 905, s = 0.8, ex = 'neutral', extra = {}) => xs.map((x, i) => figure(x, y, s, { ...live(g, 50 + i), ex, arm3: [{ fwd: 0.4, out: 0.05, elbow: 1.7, inward: 1.3 }, { fwd: 0.4, out: 0.05, elbow: 1.7, inward: 1.3 }], ...extra }, C.GUARDS[i % 6]).svg).join('');

// ---------- I · The Hook ----------
function ch1(g) {
  if (g < L.ring) { const S = W.nursery(g, 0.4);
    const Vf = figure(1120, 905, 0.9, P_('vale', g, 2, { ex: 'smile', arm3: A(g, [[0, [R0, R0]], [L.looks, [{ fwd: 0.95, out: 0.35, elbow: 0.5, inward: 0.2 }, R0], 0.6]]), ...G(g, [[0, [-0.4, 0.6]]], 2), mouth: g < L.neverLost ? (Math.sin(g * 7) > 0 ? 'o' : 'smile') : undefined }), C.VALE);
    const guards = guardsRow(g, [230, 400, 560, 1380, 1540, 1700], 905, 0.82) + guardsRow(g, [120, 1820], 860, 0.7);
    const c = cam([[0, C_(1.0, 1.1, 960, 960, 560, 560)], [L.dangerous, C_(1.8, 2.0, 1120, 1120, 470, 470)], [L.neverLost, C_(1.3, 1.35, 1000, 1000, 560, 560)], [L.looks, C_(1.6, 1.7, 1040, 1040, 690, 690)]], g);
    const notes = g < L.neverLost ? `<text x="${f(Vf.head[0] + 70)}" y="${f(Vf.head[1] - 60 - (g * 30) % 60)}" font-size="40" fill="#f4e8c8" opacity=".8">♪</text>` : '';
    const cues = [{ t: L.c1 + 0.6, d: 2.2, kind: 'counter', side: 'topRight', label: 'MEN IN BLACK: ', n: 12, scale: 0.85 }, { t: L.neverLost, d: 2.6, kind: 'counter', side: 'topLeft', label: 'LOSSES: ', n: 0, scale: 0.85 }, { t: L.neverLost + 1.2, d: 1.6, kind: 'object', side: 'right', svg: W.coinBig, scale: 0.8 }];
    return compose(S, c, guards + Vf.svg + notes + babyS(960, 960, 0.8, g, 'focus', [0.6, -0.4]), { front: S.cribFront }) + tagAt(c, Vf, 'DANTE VALE', 'YOUR FATHER · THE BOSS', g, L.father, L.neverLost) + cueLayer(g, cues) + vig(0.55); }
  if (g < L.ellie) { const S = W.nursery(g, 0.4); const VK = [[0, 1120], [L.ring + 0.3, 460, 1.2]], vx = T(g, VK, sm), vw = walk(g, VK);
    const Vf = figure(vx, 905, 0.9, P_('vale', g, 2, { ex: g > L.oneSentence + 1 ? 'focus' : 'neutral', arm3: A(g, [[0, [R0, R0]], [L.ring + 1.4, [R0, EAR], 0.5]]), ...G(g, [[0, [-0.8, 0]], [L.oneSentence, [0.5, 0.3]]], 2), lift: vw.walk.lift, bob: vw.walk.bob }), C.VALE);
    const up = g > L.ring + 1.6;
    const orr = g > L.oneSentence + 0.6 && g < L.thatsYou ? (() => { const S2 = W.warehouse(g); const Of = figure(960, 905, 0.9, P_('orr', g, 7, { ex: 'smug', arm3: [R0, EAR], look: [0.2, 0] }), C.ORR); return `<defs><clipPath id="rhalf"><rect x="960" y="0" width="960" height="1080"/></clipPath></defs><g clip-path="url(#rhalf)">${compose(S2, camAt(1.9, 707, 470), Of.svg + cellAtEar(Of))}</g><rect x="958" y="0" width="6" height="1080" fill="#1a1416"/>`; })() : '';
    const c = cam([[L.ring, C_(1.3, 1.4, 700, 560, 560, 520)], [L.thatsYou, C_(2.8, 3.0, 960, 960, 840, 840)]], g);
    const base = compose(S, c, guardsRow(g, [1380, 1540, 1700], 905, 0.82) + Vf.svg + (up ? handset(Vf) : '') + babyS(960, 960, 0.8, g, g > L.thatsYou ? 'shock' : 'focus', [-0.6, -0.3]), { front: S.cribFront }) + (g < L.ring + 1.6 ? W.wallPhoneRing(g) : '');
    return base + orr + (orr ? `<g>${nameTag('ORR', 'THE RIVAL', 1500, 260, clamp((g - L.oneSentence - 0.8) / 0.3))}</g>` : '') + (g > L.thatsYou ? big("THAT'S YOU.", g, L.thatsYou + 0.1, 220, 110) : '') + vig(0.55); }
  if (g < L.bean) { const S = W.er(g); // flashback: Ellie, ER nurse, night shift, holding a patient's hand
    const Ef = figure(1080, 905, 0.9, { ...live(g, 7), ex: 'worried', stance: 'sitChair', arm3: [R0, { fwd: 0.95, out: 0.05, elbow: 0.6, inward: 1.1 }], look: [-0.7, 0.4] }, C.ELLIE);
    const c = cam([[L.ellie, C_(1.3, 1.4, 1000, 1000, 600, 600)]], g);
    return compose(S, c, patient(900, 690) + Ef.svg + `<ellipse cx="${f(Ef.hR[0])}" cy="${f(Ef.hR[1])}" rx="18" ry="13" fill="${M.skin.base}" stroke="${OUT}" stroke-width="3"/>`) + sepia + chip('NINE MONTHS AGO') + tagAt(c, Ef, 'ELLIE PARK · 29', 'ER NURSE', g, L.ellie + 0.4, L.bean) + vig(0.6); }
  if (g < L.title) { const S = W.nursery(g, 0.4);
    const piaOn = g > L.nanny - 0.6 && g < L.windows + 1.6, PK = [[0, 1700], [L.nanny - 0.4, 1260, 1.0]];
    const Pf = figure(T(g, PK, sm), 905, 0.86, P_('pia', g, 5, { ex: 'smile', arm3: A(g, [[0, [R0, R0]], [L.nanny + 0.6, [{ fwd: 0.95, out: 0.45, elbow: 0.55, inward: 0.1 }, R0], 0.5]]), look: [-0.8, 0.4], lift: walk(g, PK).walk.lift }), C.PIA);
    const bottle = piaOn && g > L.nanny + 1.0 ? `<g transform="translate(${f(Pf.hL[0] - 10)} ${f(Pf.hL[1] - 6)}) rotate(-60)"><rect x="-14" y="-40" width="28" height="70" rx="10" fill="#f4f8fc" stroke="${OUT}" stroke-width="3"/><rect x="-8" y="-54" width="16" height="16" rx="6" fill="#e8b080"/></g>` : '';
    const c = cam([[L.bean, C_(2.6, 2.8, 960, 960, 840, 840)], [L.cantWalk, C_(1.3, 1.35, 1050, 1100, 600, 600)], [L.nanny, C_(1.6, 1.65, 1120, 1120, 640, 640)], [L.windows + 0.6, C_(1.9, 2.0, 1560, 1560, 300, 300)], [L.lowers, C_(2.6, 2.8, 960, 960, 840, 840)], [L.fiveDays, C_(1.25, 1.3, 960, 960, 560, 560)]], g);
    const cues = [{ t: L.windows + 0.6, d: 1.6, kind: 'card', side: 'right', svg: `<rect x="-120" y="-90" width="240" height="160" fill="#b8cfe0" stroke="#2e221c" stroke-width="8"/><path d="M -70 -40 l 30 30 l -30 30 M 0 -50 l 20 50" stroke="#fff" stroke-width="6" fill="none"/>`, title: 'BULLETPROOF', scale: 0.75 },
      { t: L.someone, d: 3.4, kind: 'phone', side: 'center', title: 'TO: ORR', lines: ['sleeps 9 p.m.', 'eats 7 a.m.', 'held by: ?'], scale: 1.0 }, { t: L.fiveDays + 0.3, d: 1.8, kind: 'calendar', side: 'center', title: '5 DAYS', mark: 'FRI', note: 'MIDNIGHT', scale: 1.4 }];
    return compose(S, c, (piaOn ? Pf.svg + bottle : '') + babyS(960, 960, 0.8, g, g > L.lowers ? 'focus' : 'angry', [0.3, -0.3]), { front: S.cribFront }) + tagAt(c, babyPos(), 'BEAN', '5 DAYS OLD · YOU', g, L.bean + 0.6, L.cantWalk) + (g > L.breakfast - 0.2 ? big('FIND THE LEAK', g, L.breakfast, 230, 100, '#f4d060') : '') + cueLayer(g, cues) + vig(0.55); }
  return titleCard(['WHAT IF YOU WERE', 'REBORN AS A MAFIA', "BOSS'S ONLY WEAKNESS?"], g - L.title); }
const babyPos = () => ({ head: [960, 860] });

// ---------- II · The Coin ----------
function ch2(g) {
  if (g < L.captains) { const S = W.nursery(g, 0.2);
    const VK2 = [[0, 1120], [L.heads1 - 0.2, 1030, 0.7], [L.cook - 0.3, 1120, 0.8]];
    const Vf = figure(T(g, VK2, sm), 905, 0.9, P_('vale', g, 2, { ex: g > L.garden ? 'neutral' : 'smile', arm3: A(g, [[0, [R0, FLIP]], [L.heads1, [R0, R0], 0.5], [L.cook, [R0, FLIP], 0.5]]), lift: walk(g, VK2).walk.lift, ...G(g, [[0, [-0.4, 0.5]], [L.clink1, [0, -0.7]], [L.clink1 + 1.2, [-0.4, 0.6]]], 2), tilt: g > L.heads1 && g < L.cook - 0.3 ? -0.16 : 0 }), C.VALE);
    const kiss = g > L.heads1 + 0.8 && g < L.cook ? `<text x="985" y="${f(840 - 30 * (g - L.heads1 - 0.8))}" font-size="54" fill="#e86a8a" opacity="${f(clamp(1 - (g - L.heads1 - 0.8) / 2.5))}">♥</text>` : '';
    const memory = g > L.garden && g < L.eleven;
    const c = cam([[L.c2, C_(1.2, 1.25, 1040, 1040, 600, 600)], [L.clink1 - 0.2, C_(1.8, 1.9, 1120, 1120, 450, 420)], [L.heads1, C_(1.6, 1.7, 1040, 1040, 620, 620)], [L.eleven, C_(1.5, 1.6, 1080, 1080, 560, 560)], [L.luck, C_(2.3, 2.5, 1120, 1120, 460, 460)]], g);
    if (memory) { const S2 = { sky: `<rect x="-1200" y="-800" width="4400" height="2800" fill="#2a3a2a"/>`, mid: '', back: '', floor: `<rect x="-900" y="700" width="3800" height="900" fill="#3a5a3a"/>` };
      const Vm = figure(1100, 905, 0.9, { ...live(g, 2), ex: 'neutral', arm3: [R0, FLIP], look: [-0.8, 0.3] }, C.VALE), Km = figure(760, 905, 0.86, { ...live(g, 51), ex: 'worried', stance: 'kneel', arm3: [R0, R0], look: [0.8, -0.3] }, C.GUARDS[2]);
      return compose(S2, cam([[L.garden, C_(1.2, 1.3, 940, 940, 560, 560)]], g), Km.svg + Vm.svg + coinToss(Vm, g, L.garden + 1.2)) + sepia + chip('LAST WEEK') + vig(0.7); }
    const flips = [[L.clink1, L.catch1 - L.clink1 + 0.2], [L.eleven + 0.2, 0.9], [L.eleven + 1.3, 0.9]].reduce((s, [t, d]) => s + (g > t - 0.05 && g < t + d + 0.05 ? coinToss(Vf, g, t, { dur: d }) : ''), '');
    const coinAt = flips || (g < L.heads1 || g > L.cook ? W.coin(Vf.hR[0], Vf.hR[1] - 14, 0.8, 0) : '');
    const cues = [{ t: L.c2 + 0.3, d: 1.3, kind: 'clock', side: 'topLeft', h: 6, m: 0, scale: 0.7 }, { t: L.clink1 + 1.0, d: 1.2, kind: 'object', side: 'right', svg: W.coinBig, scale: 0.75 }, { t: L.eleven + 0.4, d: 2.4, kind: 'counter', side: 'topRight', label: 'HEADS: ', n: 11, scale: 0.9 },
      { t: L.cook + 0.1, d: 1.4, kind: 'photo', side: 'left', svg: `<g transform="scale(0.8)">${figure(0, 140, 0.55, { ex: 'worried' }, C.GUARDS[3]).svg}</g>`, stamp: 'THE COOK', tint: 0.1, scale: 0.75 },
      { t: L.lawyers + 0.1, d: 1.6, kind: 'photo', side: 'right', svg: `<g transform="scale(0.8)">${figure(-40, 140, 0.5, { ex: 'worried' }, C.GUARDS[4]).svg}${figure(40, 140, 0.5, { ex: 'worried' }, C.GUARDS[5]).svg}</g>`, stamp: 'HIS LAWYERS', tint: 0.1, scale: 0.75 }];
    return compose(S, c, Vf.svg + coinAt + kiss + babyS(960, 960, 0.8, g, 'focus', [0.6, -0.5]), { front: S.cribFront }) + cueLayer(g, cues) + (g > L.planning ? big('PLANNING.', g, L.planning + 0.2, 220, 110) : '') + vig(0.5); }
  if (g < L.thatNight) { const S = W.meeting(g); // captains file in, sit after Vale sits, wait for the coin
    const xs = [520, 760, 1160, 1400], seated = (i) => g > L.nobodySits + 0.8 + i * 0.15;
    const caps = xs.map((x, i) => { const K = [[0, -300 - i * 200], [L.captains + i * 0.35, x, 1.6]]; return figure(T(g, K, sm), 905, 0.84, { ...live(g, 60 + i), ex: 'neutral', stance: seated(i) ? 'sitChair' : '', arm3: [R0, R0], look: [0.4 * (i < 2 ? 1 : -1), 0], lift: walk(g, K).walk.lift }, i === 0 ? C.RUIZ : C.GUARDS[i]).svg; }).join('');
    const vs = g > L.nobodySits + 0.4, Vf = figure(960, 905, 0.9, P_('vale', g, 2, { ex: 'neutral', stance: vs ? 'sitChair' : '', arm3: A(g, [[0, [R0, R0]], [L.nobodySpeaks, [R0, FLIP], 0.5]]), look: [0, 0.1] }), C.VALE);
    const c = cam([[L.captains, C_(1.0, 1.05, 960, 960, 560, 560)], [L.nobodySits, C_(1.4, 1.45, 960, 960, 580, 580)], [L.nobodySpeaks, C_(1.9, 2.0, 960, 960, 520, 520)]], g);
    return compose(S, c, caps + Vf.svg + (g > L.nobodySpeaks ? coinToss(Vf, g, L.nobodySpeaks + 0.6) : '') + W.table(300, 1620)) + cueLayer(g, [{ t: L.captains + 0.2, d: 1.3, kind: 'clock', side: 'topLeft', h: 9, m: 0, scale: 0.7 }]) + vig(0.55); }
  if (g < L.four) { const S = W.hallway(g); const Vf = figure(800, 905, 0.9, P_('vale', g, 2, { ex: g > L.laughs ? 'smug' : 'neutral', arm3: [R0, EAR], look: [0.3, 0] }), C.VALE);
    const S2 = W.warehouse(g), Of = figure(960, 905, 0.9, P_('orr', g, 7, { ex: 'smug', arm3: [R0, EAR], look: [-0.2, 0] }), C.ORR);
    const c = cam([[L.thatNight, C_(1.4, 1.5, 820, 820, 540, 540)], [L.namePrice + 0.2, C_(1.5, 1.5, 1130, 1130, 540, 540, 0.4)]], g), split = g > L.namePrice + 0.6;
    const left = compose(S, c, Vf.svg + cellAtEar(Vf)), right = split ? `<defs><clipPath id="rhalf"><rect x="960" y="0" width="960" height="1080"/></clipPath></defs><g clip-path="url(#rhalf)">${compose(S2, camAt(1.9, 707, 470), Of.svg + cellAtEar(Of))}</g><rect x="958" y="0" width="6" height="1080" fill="#1a1416"/>` : '';
    return left + right + vig(0.6); }
  // the four suspects, each tagged as the narrator names them
  const S = W.meeting(g, { noTable: true }), xs = [420, 800, 1160, 1520], who = [C.RUIZ, C.PIA, C.SATO, C.LENA], seeds = [60, 5, 9, 3], ts = [L.ruiz2, L.pia2, L.sato2, L.lena2];
  const F4 = xs.map((x, i) => figure(x, 905, 0.86, { ...live(g, seeds[i]), ex: 'neutral', arm3: [R0, R0], look: [0, 0.1] }, who[i]));
  const lit = (i) => g > ts[i] - 0.1;
  const c = cam([[L.four, C_(1.0, 1.05, 960, 960, 560, 560)], [L.plan, C_(2.6, 2.8, 960, 960, 840, 840)]], g);
  if (g > L.nurse2) { const S2 = W.er(g); // flashback: Ellie reads a patient who says it doesn't hurt
    const Ef = figure(1080, 905, 0.9, { ...live(g, 7), ex: 'focus', arm3: [{ fwd: 0.85, out: 0.5, elbow: 0.45, inward: 0.1 }, R0], look: [-0.8, 0.5] }, C.ELLIE);
    const scaleCard = `<g><rect x="-300" y="-70" width="600" height="140" rx="16" fill="#fff" stroke="${OUT}" stroke-width="5"/>${[0, 2, 4, 6, 8, 10].map((n, i) => `<circle cx="${-250 + i * 100}" cy="-8" r="34" fill="${['#7ac46a', '#a8d060', '#e8d050', '#f0a040', '#e8703a', '#d8443a'][i]}" stroke="${OUT}" stroke-width="3"/><text x="${-250 + i * 100}" y="52" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="22" fill="#2e221c">${n}</text>`).join('')}</g>`;
    return compose(S2, cam([[L.nurse2, C_(1.3, 1.45, 1000, 1000, 600, 600)]], g), patient(900, 690) + Ef.svg) + sepia + chip('ELLIE · ER NURSE') + cueLayer(g, [{ t: L.readRoom, d: 3.0, kind: 'object', side: 'right', svg: scaleCard, label: 'WHERE DOES IT HURT?', scale: 0.7 }]) + vig(0.6); }
  if (g > L.plan) { const N = W.nursery(g, 0.2); return compose(N, c, babyS(960, 960, 0.8, g, 'focus', [0.2, -0.2]), { front: N.cribFront }) + big('PLAN: CRY FOR THE GUILTY ONE', g, L.plan + 0.5, 210, 62, '#f4d060')  + vig(0.55); }
  return compose(S, c, F4.map((F, i) => `<g opacity="${lit(i) ? 1 : 0.35}">${F.svg}</g>`).join('')) + ['RUIZ · RIGHT HAND', 'PIA · THE NANNY', 'DOC SATO · PEDIATRICIAN', 'LENA · HIS SISTER'].map((n, i) => { const s = scr(c, F4[i].head), [a, b] = n.split(' · '); return nameTag(a, b, s[0] - 80, s[1] - 150, clamp((g - ts[i]) / 0.3)); }).join('') + big('4 SUSPECTS', g, L.four + 0.4, 140, 80, '#f4d060') + vig(0.45); }

// ---------- III · Pia ----------
// Pia's phone face up on the floor: a photo of her little girl in a hospital bed + the text bubble
const PHONE_GIRL = `<g><rect x="-150" y="-260" width="300" height="520" rx="34" fill="#1e2028" stroke="${OUT}" stroke-width="6"/><rect x="-132" y="-228" width="264" height="456" rx="14" fill="#eef2f6"/>
<text x="0" y="-200" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="24" fill="#2e221c">MAMA ♥</text>
<rect x="-118" y="-182" width="236" height="200" rx="10" fill="#cfe0ec" stroke="#8aa0b0" stroke-width="3"/><rect x="-100" y="-60" width="200" height="56" rx="10" fill="#f8fafc" stroke="#8aa0b0" stroke-width="3"/><rect x="-100" y="-150" width="8" height="140" fill="#9aa4ac"/>
<circle cx="-50" cy="-82" r="30" fill="${M.skin.base}" stroke="${OUT}" stroke-width="3"/><path d="M -82 -90 Q -50 -130 -18 -90 L -18 -100 Q -50 -126 -82 -100 Z" fill="#3a2a22"/><circle cx="-60" cy="-84" r="3.5" fill="${OUT}"/><circle cx="-40" cy="-84" r="3.5" fill="${OUT}"/><path d="M -58 -68 Q -50 -64 -42 -68" stroke="${OUT}" stroke-width="2.5" fill="none"/>
<rect x="-90" y="-40" width="180" height="34" rx="12" fill="#f4c8d8" stroke="#8aa0b0" stroke-width="2"/><path d="M 60 -150 L 60 -110" stroke="#8aa0b0" stroke-width="3"/><rect x="48" y="-170" width="24" height="26" rx="6" fill="#e8f4fc" stroke="#8aa0b0" stroke-width="2"/>
<rect x="-118" y="40" width="210" height="96" rx="22" fill="#d8e4f8"/><text x="-100" y="80" font-family="Liberation Sans" font-size="26" fill="#1e2a40">Mama, when are</text><text x="-100" y="114" font-family="Liberation Sans" font-size="26" fill="#1e2a40">you coming?</text></g>`;
function ch3(g) {
  if (g < L.noon) { const S = W.nursery(g, 0); const Pf = figure(1450, 905, 0.86, P_('pia', g, 5, { ex: 'smile', arm3: [{ fwd: 0.95, out: 0.15, elbow: 0.9, inward: 0.4 + 0.15 * Math.sin(g * 3) }, { fwd: 0.95, out: 0.15, elbow: 0.9, inward: 0.4 - 0.15 * Math.sin(g * 3) }], look: [0, 0.7], mouth: Math.sin(g * 6) > 0 ? 'o' : 'smile' }), C.PIA);
    const blankets = `<g>${[0, 1, 2].map((i) => `<rect x="1360" y="${676 - i * 16}" width="180" height="16" rx="5" fill="${['#e8d8f0', '#d8e8f0', '#f0e8d8'][i]}" stroke="${OUT}" stroke-width="2"/>`).join('')}</g>`;
    return compose(S, cam([[L.c3, C_(1.5, 1.6, 1300, 1350, 600, 600)]], g), Pf.svg + W.table(1260, 1640) + blankets + babyS(960, 960, 0.8, g, 'focus', [0.9, -0.2]), { front: S.cribFront }) + `<text x="1150" y="300" font-size="44" fill="#f4e8c8">♪ ♫</text>` + vig(0.5); }
  const S = W.laundry(g); // Pia carries you (carrier) in the laundry room, whispers into a secret phone
  const call = g > L.whispers - 0.1 && g < L.falls + 0.5, fallen = g > L.falls + 0.5;
  const RK = [[0, 2300], [L.secretPhone + 0.8, 1300, 1.6], [L.bends - 0.8, 1060, 0.7], [L.bends + 1.2, 1010, 0.6]], rx = T(g, RK, sm), rw = walk(g, RK);
  const ruizKneel = g > L.bends && g < L.bends + 1.2;
  const Rf = g > L.secretPhone + 0.6 ? figure(rx, 905, 0.88, P_('ruiz', g, 60, { ex: 'neutral', stance: ruizKneel ? 'kneel' : '', arm3: A(g, [[0, [R0, R0]], [L.bends + 0.1, [{ fwd: 0.9, out: 0.2, elbow: 0.3, inward: 0.1 }, R0], 0.4], [L.bends + 1.1, [OFFER, R0], 0.5], [L.bends + 2.4, [R0, R0], 0.5]]), look: g > L.bends - 0.3 && g < L.bends + 1.1 ? [-0.6, 0.8] : [-0.8, 0.2], lift: ruizKneel ? [0, 0] : rw.walk.lift }), C.RUIZ) : null;
  const Pf = figure(760, 905, 0.86, P_('pia', g, 5, { ex: g > L.falls ? 'shock' : 'worried', arm3: call ? [R0, EAR] : A(g, [[0, [R0, R0]], [L.bends + 1.4, [R0, OFFER], 0.4], [L.bends + 2.6, [R0, R0], 0.5]]), look: g > L.secretPhone ? [0.6, 0] : [-0.3, -0.1] }), C.PIA);
  const scream = g > L.secretPhone + 0.3 && g < L.falls + 0.6;
  const phoneOnFloor = fallen && g < L.bends + 0.7 ? `<g transform="translate(980 900) rotate(-8)"><rect x="-34" y="-12" width="68" height="24" rx="5" fill="#a8d8f8" stroke="${OUT}" stroke-width="3"/></g>` : '';
  const phoneInRuizHand = Rf && g > L.bends + 0.7 && g < L.bends + 2.2 ? cellBack(Rf.hL) : '';
  const phoneFall = g > L.falls && g < L.falls + 0.5 ? cellBack([lerp(Pf.hR[0], 980, (g - L.falls) / 0.5), lerp(Pf.hR[1], 910, Math.pow((g - L.falls) / 0.5, 2))], (g - L.falls) * 700) : '';
  const c = cam([[L.noon, C_(1.3, 1.4, 900, 860, 600, 600)], [L.cant, C_(2.0, 2.1, 760, 760, 520, 520)], [L.secretPhone, C_(1.2, 1.25, 1000, 1000, 600, 600)], [L.faceUp, C_(2.6, 2.8, 980, 980, 860, 860)], [L.notSelling, C_(1.6, 1.7, 760, 760, 560, 560)], [L.bends, C_(1.3, 1.35, 1000, 1000, 620, 620)], [L.gone1, C_(1.2, 1.25, 1000, 1000, 560, 560)], [L.price, C_(1.1, 1.15, 960, 960, 560, 560)]], g);
  const cues = [{ t: L.noon + 0.2, d: 1.3, kind: 'clock', side: 'topRight', h: 12, m: 0, scale: 0.7 }, { t: L.faceUp + 0.4, d: L.notSelling - L.faceUp - 0.3, kind: 'object', side: 'center', svg: PHONE_GIRL, scale: 1.25 },
    { t: L.paying + 0.3, d: 2.6, kind: 'building', side: 'right', label: 'SURGERY', cross: true, scale: 0.75 }, { t: L.price + 0.4, d: 2.0, kind: 'object', side: 'right', svg: W.coinBig, scale: 0.7 }];
  return compose(S, { ...c, sx: c.sx + (scream ? Math.sin(g * 50) * 3 : 0) }, (Rf ? Rf.svg + phoneInRuizHand : '') + Pf.svg + carrier(Pf, g, scream ? 'shock' : 'focus', [0.3, -0.3], scream ? { mouth: 'open' } : {}, '#6a4a6a') + (call ? cellAtEar(Pf) : '') + phoneFall + phoneOnFloor + (g > L.bends + 2.2 && g < L.gone1 + 2 ? cellBack(Pf.hR) : '')) + tagAt(c, Pf, 'PIA', 'THE NANNY', g, L.noon + 0.5, L.cant) + (scream ? big('WAAAH!', g, L.secretPhone + 0.3, 200, 110) : '') + (g > L.gone1 ? big('SUSPECTS: 3', g, L.gone1 + 0.3, 200, 90, '#f4d060') : '') + cueLayer(g, cues) + vig(0.45); }

// ---------- IV · Sato and Lena ----------
function ch4(g) {
  if (g < L.lenaTakes) { const S = W.nursery(g, 0); // right of the crib: the baby on the scale on the table; Sato's bag beside it
    const doorLook = [[0, [0.2, 0.6]], [L.c4 + 1.6, [-0.9, -0.1]], [L.c4 + 2.3, [0.2, 0.6]], [L.c4 + 3.2, [-0.9, -0.1]], [L.c4 + 3.9, [0.2, 0.6]], [L.c4 + 4.8, [-0.9, -0.1]], [L.c4 + 5.5, [0.2, 0.6]]];
    const kneel = g > L.kneels;
    const SK = [[0, 1900], [L.kneels - 0.5, 1590, 0.9]], sx = T(g, SK, sm);
    const HOLD = { fwd: 0.8, out: 0.15, elbow: 1.0, inward: 0.2 };
    const Sf = figure(sx, 905, 0.88, P_('sato', g, 9, { ex: g > L.note ? 'shock' : 'worried', stance: kneel ? 'kneel' : '', arm3: A(g, [[0, [{ fwd: 0.95, out: 0.2, elbow: 0.8, inward: 0.6 }, { fwd: 0.95, out: 0.2, elbow: 0.8, inward: 0.6 }]], [L.note + 1.4, [HOLD, R0], 0.5], [L.kneels + 0.3, [OFFER, R0], 0.6], [L.notAngry + 0.6, [R0, R0], 0.6]]), ...G(g, g > L.kneels - 0.5 ? [[0, [-0.8, -0.2]]] : doorLook, 9), wrist: g > L.shake4 && g < L.kickBag ? [0.09 * Math.sin(g * 40), 0.09 * Math.sin(g * 37)] : [0, 0], lift: walk(g, SK).walk.lift }), C.SATO);
    const vOn = g > L.foundHim + 0.6, VK = [[0, 900], [L.foundHim + 0.6, 1330, 1.4]];
    const Vf = vOn ? figure(T(g, VK, sm), 905, 0.9, P_('vale', g, 2, { ex: 'neutral', arm3: A(g, [[0, [R0, R0]], [L.swear + 1.2, [R0, OFFER], 0.5], [L.notAngry + 0.4, [R0, FLIP], 0.5]]), look: [0.8, 0.3], lift: walk(g, VK).walk.lift }), C.VALE) : null;
    const kk = clamp((g - L.kickBag) / 0.35), open = sm((g - L.kickBag - 0.2) / 0.3);
    const pillsY = lerp(690, 890, Math.pow(clamp((g - L.kickBag - 0.4) / 0.4), 2)), noteY = lerp(690, 880, Math.pow(clamp((g - L.kickBag - 0.55) / 0.6), 2));
    const fallen = g > L.kickBag + 0.3 && g < L.note + 1.4 ? `<g transform="translate(2050 ${f(pillsY)})"><rect x="-14" y="-30" width="28" height="40" rx="5" fill="#e8a040" stroke="${OUT}" stroke-width="2"/><rect x="-16" y="-38" width="32" height="10" rx="3" fill="#fff" stroke="${OUT}" stroke-width="2"/></g><g transform="translate(2110 ${f(noteY)}) rotate(12)"><rect x="-26" y="-34" width="52" height="64" fill="#f4ecd8" stroke="${OUT}" stroke-width="2"/></g>` : '';
    const noteHand = g > L.note + 1.4 && g < L.notAngry + 0.6 ? noteInHand(Sf.hL) : '';
    const c = cam([[L.c4, C_(1.5, 1.6, 1760, 1780, 640, 640)], [L.kickBag, C_(2.2, 2.3, 1880, 1900, 660, 660)], [L.foundHim, C_(1.2, 1.25, 1620, 1620, 600, 600)], [L.kneels, C_(1.45, 1.55, 1470, 1470, 630, 630)], [L.notAngry, C_(1.8, 1.9, 1340, 1340, 520, 520)]], g);
    const cues = [{ t: L.c4 + 0.4, d: 1.4, kind: 'counter', side: 'topRight', label: 'WEIGHT: ', n: 7, scale: 0.75 }, { t: L.c4 + 1.6, d: 3.6, kind: 'counter', side: 'topLeft', label: 'LOOKS AT THE DOOR: ', n: 3, scale: 0.7 },
      { t: L.note + 0.3, d: 3.0, kind: 'card', side: 'center', svg: `<text x="0" y="-40" text-anchor="middle" font-family="DejaVu Sans" font-style="oblique" font-size="30" fill="#2e221c">Your son's debts are paid.</text><text x="0" y="10" text-anchor="middle" font-family="DejaVu Sans" font-style="oblique" font-size="30" fill="#2e221c">Tell me when she sleeps.</text><text x="120" y="60" font-family="DejaVu Sans" font-style="oblique" font-size="30" fill="#2e221c">— O.</text>`, title: 'A NOTE FROM ORR', scale: 1.15 },
      { t: L.dragging + 0.1, d: 2.6, kind: 'photo', side: 'left', svg: `<g transform="scale(0.8)">${figure(-70, 140, 0.45, { ex: 'angry' }, C.GUARDS[0]).svg}${figure(0, 150, 0.45, { ex: 'shock', stance: 'kneel' }, C.SATO).svg}${figure(70, 140, 0.45, { ex: 'angry' }, C.GUARDS[1]).svg}</g>`, stamp: 'IMAGINED', tint: 0.5, scale: 0.8 }];
    const d2 = L.catch2 - L.clink2 + 0.2, flips = Vf && g > L.clink2 - 0.05 && g < L.clink2 + d2 + 0.05 ? coinToss(Vf, g, L.clink2, { dur: d2 }) : Vf && g > L.notAngry + 0.4 ? W.coin(Vf.hR[0], Vf.hR[1] - 14, 0.8, 0) : '';
    return compose(S, c, Sf.svg + W.table(1680, 2160) + scale(1830, 700) + babyS(1830, 662, 0.32, g, g > L.kickBag ? 'angry' : 'focus', [g > L.foundHim ? -0.8 : 0.8, 0.2]) + docBag(2030, 700, open) + (g > L.kickBag - 0.1 && g < L.kickBag + 0.8 ? babyFoot(1860, 650, kk) : '') + fallen + noteHand + (Vf ? Vf.svg + flips : ''), { front: S.cribFront }) + tagAt(c, Sf, 'DOC SATO', 'THE PEDIATRICIAN', g, L.c4 + 0.3, L.c4 + 3) + (g > L.foundHim && g < L.kneels ? big('FOUND HIM?', g, L.foundHim + 0.2, 200, 100, '#e8584a') : '') + (g > L.youLive + 0.8 ? big('SUSPECTS: 2', g, L.youLive + 0.9, 200, 90, '#f4d060') : '') + cueLayer(g, cues) + vig(0.45); }
  const S = W.hallway(g); // night: Lena carries you (coat) toward the back door; Vale steps in front of it
  const LK = [[0, 300], [L.lenaTakes + 0.6, 1100, 2.4]], lx = T(g, LK, sm), lw = walk(g, LK);
  const Lf = figure(lx, 905, 0.86, P_('lena', g, 3, { ex: 'worried', arm3: [R0, R0], look: g > L.blocks ? [0.8, 0] : [0.6, 0], lift: lw.walk.lift, bob: lw.walk.bob }), C.LENA);
  const VK = [[0, 1900], [L.blocks + 0.2, 1430, 1.0]], Vf = g > L.blocks ? figure(T(g, VK, sm), 905, 0.9, P_('vale', g, 2, { ex: 'neutral', arm3: [Q.crossed, Q.crossed], look: [-0.8, 0], lift: walk(g, VK).walk.lift }), C.VALE) : null;
  const c = cam([[L.lenaTakes, C_(1.2, 1.25, 800, 1000, 600, 600)], [L.blocks, C_(1.3, 1.35, 1250, 1250, 600, 600)], [L.letMe, C_(2.0, 2.1, 1100, 1100, 520, 520)], [L.notTonight, C_(2.0, 2.1, 1430, 1430, 500, 500)], [L.whyFriday, C_(2.6, 2.8, 1100, 1100, 640, 640)]], g);
  return compose(S, c, Lf.svg + carrier(Lf, g, 'worried', [0.6, -0.2], {}, '#7a5a44') + (Vf ? Vf.svg : '')) + tagAt(c, Lf, 'LENA', 'HIS SISTER', g, L.lenaTakes + 0.5, L.blocks) + cueLayer(g, [{ t: L.whyFriday + 0.2, d: 2.4, kind: 'calendar', side: 'center', title: 'WHY FRIDAY?', mark: 'FRI', note: '?', scale: 1.3 }]) + (g > L.answer4 ? `<rect width="1920" height="1080" fill="#0a0c14" opacity="${f(0.35 * clamp((g - L.answer4) / 0.6))}"/>` : '') + vig(0.6); }

// ---------- V · Ruiz ----------
function ch5(g) {
  if (g < L.kick5) { const S = W.garage(g); const RK = [[0, 300], [L.c5 + 1.4, 1100, 2.2]];
    const Rf = figure(T(g, RK, sm), 905, 0.88, P_('ruiz', g, 60, { ex: 'neutral', arm3: [R0, R0], look: [0.6, 0], lift: walk(g, RK).walk.lift, bob: walk(g, RK).walk.bob }), C.RUIZ);
    return compose(S, cam([[L.c5, C_(1.2, 1.3, 800, 1000, 600, 600)]], g), W.blackCar(1450) + Rf.svg + carrier(Rf, g, 'worried', [0.6, -0.2])) + cueLayer(g, [{ t: L.c5 + 1.6, d: 1.4, kind: 'clock', side: 'topRight', h: 2, m: 0, scale: 0.7 }]) + big('SUSPECTS: 1', g, L.c5 + 0.2, 200, 80, '#f4d060') + vig(0.6); }
  if (g < L.warehouse) { const S = W.carNight(g); // through the windshield: Ruiz driving, both hands on the wheel; you in the car seat beside him
    const Rf = figure(700, 960, 1.0, P_('ruiz', g, 60, { ex: g > L.sorry ? 'worried' : 'focus', stance: 'sitChair', noChair: true, arm3: [{ fwd: 1.05, out: 0.1, elbow: 0.6, inward: 0.35 }, { fwd: 1.05, out: 0.1, elbow: 0.6, inward: 0.35 }], look: g > L.promise && g < L.sorry + 1 ? [0.7, 0.1] : [0, -0.1] }), C.RUIZ);
    const kick = g > L.kick5 && g < L.kick5 + 2;
    const wx = (Rf.hL[0] + Rf.hR[0]) / 2, wy = (Rf.hL[1] + Rf.hR[1]) / 2;
    const wheel = `<ellipse cx="${f(wx)}" cy="${f(wy + 6)}" rx="120" ry="44" fill="none" stroke="#0e0c10" stroke-width="30"/><ellipse cx="${f(wx)}" cy="${f(wy + 6)}" rx="120" ry="44" fill="none" stroke="#3a3840" stroke-width="20"/>` + [Rf.hL, Rf.hR].map((h) => `<ellipse cx="${f(h[0])}" cy="${f(h[1])}" rx="17" ry="14" fill="${M.skinTan ? M.skinTan.base : M.skin.base}" stroke="${OUT}" stroke-width="3"/>`).join('');
    const seat = `<g transform="translate(1250 740) scale(1.1)">${ICON.carSeat}</g>`;
    const mirror = `<rect x="900" y="110" width="180" height="50" rx="14" fill="#2a2c34" stroke="#0e0c10" stroke-width="5"/><rect x="986" y="70" width="8" height="44" fill="#2a2c34"/>`;
    const c = cam([[L.kick5, C_(1.0, 1.05, 960, 960, 560, 560)], [L.promise, C_(1.7, 1.8, 760, 760, 520, 520)], [L.sorry, C_(2.1, 2.2, 730, 730, 470, 470)], [L.sorry + 2.2, C_(1.05, 1.0, 960, 960, 560, 560)]], g);
    return compose(S, { ...c, sx: c.sx + Math.sin(g * 20) * 1.2 }, Rf.svg + seat + babyS(1250, 700, 0.42, g, kick ? 'angry' : 'worried', [-0.8, 0], kick ? { mouth: 'open' } : {}) + (kick ? babyFoot(1290, 760, Math.abs(Math.sin(g * 8))) : '') + mirror, { front: S.dash + wheel }) + (kick ? big('WAAAH!', g, L.kick5, 200, 100) : '') + vig(0.65); }
  if (g < L.errand) { const S = W.warehouse(g); // Ruiz hands Orr's driver an envelope; you watch from the car window; the envelope opens
    const Rf = figure(T(g, [[0, 820], [L.handsEnv - 0.6, 1040, 0.8]], sm), 905, 0.88, P_('ruiz', g, 60, { ex: 'neutral', arm3: A(g, [[0, [R0, R0]], [L.handsEnv, [R0, OFFER], 0.5], [L.handsEnv + 1.6, [R0, R0], 0.5]]), look: [0.8, 0] }), C.RUIZ);
    const Df = figure(1300, 905, 0.88, { ...live(g, 53), ex: 'neutral', arm3: A(g, [[0, [Q.crossed, Q.crossed]], [L.handsEnv + 0.4, [R0, OFFER], 0.5], [L.handsEnv + 1.6, [R0, Q.chest], 0.5]]), look: [-0.8, 0] }, C.GUARDS[1]);
    const env = g < L.handsEnv + 0.8 ? envInHand(Rf.hR) : g < L.inEnv ? envInHand(Df.hR) : '';
    const carWithBaby = `<g transform="translate(-260 0)">${W.blackCar(620)}</g><g clip-path="url(#carwin)">${babyS(470, 800, 0.3, g, g > L.itsHim + 2.4 ? 'worried' : g > L.handsEnv ? 'shock' : 'focus', [0.9, -0.2])}</g>`;
    const c = cam([[L.warehouse, C_(1.0, 1.05, 960, 960, 600, 600)], [L.driver, C_(1.4, 1.5, 1250, 1250, 600, 600)], [L.handsEnv, C_(1.7, 1.8, 1170, 1170, 600, 600)], [L.itsHim, C_(1.5, 1.6, 760, 800, 680, 680)]], g);
    const cues = [{ t: L.map - 0.2, d: L.errand - L.map + 0.2, kind: 'object', side: 'center', svg: map, scale: 1.3 }];
    return `<defs><clipPath id="carwin"><rect x="360" y="690" width="240" height="110"/></clipPath></defs>` + compose(S, c, carWithBaby + W.blackCar(1650) + Rf.svg + Df.svg + env) + tagAt(c, Df, "ORR'S DRIVER", '', g, L.driver + 0.4, L.handsEnv) + (g > L.itsHim && g < L.inEnv ? big("IT'S HIM?", g, L.itsHim + 0.2, 200, 100, '#e8584a') : '') + cueLayer(g, cues) + vig(0.6); }
  const S = W.meeting(g), Vf = figure(960, 905, 0.9, { ...live(g, 2), ex: 'smug', arm3: [R0, FLIP], look: [0, 0.2] }, C.VALE);
  return compose(S, cam([[L.errand, C_(1.6, 1.8, 960, 960, 500, 480)]], g), Vf.svg + W.coin(Vf.hR[0], Vf.hR[1] - 14, 0.8, 0) + W.table(300, 1620)) + (g > L.signed ? big('VALE SIGNED IT.', g, L.signed + 0.8, 200, 90, '#e8584a') : '') + cueLayer(g, [{ t: L.errand + 0.3, d: 2.2, kind: 'card', side: 'left', svg: ICON.envelope, title: 'RUIZ: ERRAND BOY', col: '#5a6a8a', scale: 0.7 }]) + vig(0.6); }

// ---------- VI · The Docks ----------
function ch6(g) {
  if (g > L.everyMan - 0.9 && g < L.rigged1) { // memory: men kneeling in front of him, the coin in the air
    const S2 = { sky: `<rect x="-1200" y="-800" width="4400" height="2800" fill="#2a3a2a"/>`, mid: '', back: '', floor: `<rect x="-900" y="700" width="3800" height="900" fill="#3a5a3a"/>` };
    const Vm = figure(1100, 905, 0.9, { ...live(g, 2), ex: 'neutral', arm3: [R0, FLIP], look: [-0.8, 0.3] }, C.VALE);
    const kn = [560, 760].map((x, i) => figure(x, 905, 0.86, { ...live(g, 51 + i), ex: 'worried', stance: 'kneel', arm3: [R0, R0], look: [0.8, -0.3] }, C.GUARDS[2 + i * 2]).svg).join('');
    return compose(S2, cam([[L.everyMan - 0.9, C_(1.15, 1.25, 900, 900, 560, 560)]], g), kn + Vm.svg + coinToss(Vm, g, L.everyMan - 0.3, { dur: 1.0 })) + sepia + chip('"HEADS, YOU LIVE."') + vig(0.7); }
  const S = W.docks(g);
  const vMen = guardsRow(g, [110, 235, 360], 850, 0.72, g > L.gasp ? 'shock' : 'neutral'), oMen = guardsRow(g, [1650, 1775, 1900], 850, 0.72);
  const Lf = figure(250, 815, 0.64, { ...live(g, 3), ex: 'worried', arm3: [Q.crossed, Q.crossed], look: [0.6, 0] }, C.LENA);
  const RK6 = [[0, 1090], [L.whoHands + 1.6, 720, 1.2]];
  const Rf = figure(T(g, RK6, sm), 905, 0.86, P_('ruiz', g, 60, { ex: 'worried', arm3: A(g, [[0, [R0, R0]], [L.handsYou - 0.2, [OFFER, OFFER], 0.4], [L.whoHands + 1.2, [R0, R0], 0.4]]), look: g > L.handsYou + 0.9 && g < L.whoHands + 1.4 ? [0.7, 0] : [-0.6, 0], lift: walk(g, RK6).walk.lift }), C.RUIZ);
  const Df = figure(1300, 905, 0.86, { ...live(g, 53), ex: 'neutral', arm3: A(g, [[0, [R0, R0]], [L.whoHands + 0.2, [{ fwd: 0.95, out: 0.15, elbow: 1.0, inward: 0.6 }, { fwd: 0.95, out: 0.15, elbow: 1.0, inward: 0.6 }], 0.4]]), look: [-0.6, 0] }, C.GUARDS[1]);
  const Of = figure(1490, 905, 0.9, P_('orr', g, 7, { ex: g > L.twoHeads ? 'angry' : 'smug', stance: g > L.picks && g < L.picks + 1.2 ? 'kneel' : '', arm3: A(g, [[0, [Q.crossed, Q.crossed]], [L.picks, [R0, { fwd: 0.9, out: 0.15, elbow: 0.3, inward: 0.3 }], 0.4], [L.picks + 1.1, [R0, FLIP], 0.4]]), look: [-0.8, 0] }), C.ORR);
  const VK6 = [[0, 900], [L.oldWay - 1.0, 1130, 1.0]];
  const Vf = figure(T(g, VK6, sm), 905, 0.9, P_('vale', g, 2, { lift: walk(g, VK6).walk.lift, ex: g > L.saysNothing ? 'worried' : 'neutral', arm3: A(g, [[0, [R0, R0]], [L.takeHer, [OFFER, OFFER], 0.5], [L.takeHer + 1.2, [R0, R0], 0.5], [L.oldWay, [R0, FLIP], 0.5]]), look: g > L.handsYou ? [0.6, 0] : [0, 0.5] }), C.VALE);
  // the baby: in Vale's carrier -> held out -> Ruiz's hands -> the driver's arms
  const t1 = L.takeHer + 0.4, t2 = L.handsYou + 0.2, t3 = L.whoHands + 0.2;
  let babyV = '';
  if (g < t1) babyV = carrier(Vf, g, 'focus', [0, -0.5]);
  else if (g < t2) { const k = sm((g - t1) / (t2 - t1)); babyV = heldOut(lerp(Vf.head[0], (Vf.hL[0] + Vf.hR[0]) / 2, k), lerp(Vf.head[1] + 160, (Vf.hL[1] + Vf.hR[1]) / 2 - 20, k), g, 'shock'); }
  else if (g < t3 + 0.7) { const RH = [(Rf.hL[0] + Rf.hR[0]) / 2, (Rf.hL[1] + Rf.hR[1]) / 2 - 20], VH = [(Vf.hL[0] + Vf.hR[0]) / 2, (Vf.hL[1] + Vf.hR[1]) / 2 - 20], DH = [(Df.hL[0] + Df.hR[0]) / 2, (Df.hL[1] + Df.hR[1]) / 2 - 20];
    if (g < t2 + 0.7) { const k = sm((g - t2) / 0.7); babyV = heldOut(lerp(VH[0], RH[0], k), lerp(VH[1], RH[1], k), g, 'shock', 'skinTan'); }
    else if (g < t3) babyV = heldOut(RH[0], RH[1], g, 'worried', 'skinTan', [-0.6, -0.3]);
    else { const k = sm((g - t3) / 0.7); babyV = heldOut(lerp(RH[0], DH[0], k), lerp(RH[1], DH[1], k), g, 'shock', 'skinTan'); } }
  else { const hx = (Df.hL[0] + Df.hR[0]) / 2, hy = (Df.hL[1] + Df.hR[1]) / 2 - 20; babyV = heldOut(hx, hy, g, g > L.kick6 ? 'angry' : 'worried', 'skinDeep', [-0.6, -0.2]); }
  // the coin: Vale flips it; your foot catches it at the top; it spins to Orr's feet; Orr picks it up
  let coinV = '';
  const flipT = L.clink3, top = flipT + 0.45, landX = 1460;
  if (g > L.oldWay && g < flipT) coinV = W.coin(Vf.hR[0], Vf.hR[1] - 14, 0.8, 0);
  else if (g >= flipT && g < top) coinV = coinToss(Vf, g, flipT, { dur: 0.9 });
  else if (g >= top && g < L.picks + 0.6) { const k = clamp((g - L.kick6 - 0.2) / 0.8); const cx = g < L.kick6 + 0.2 ? Vf.hR[0] : lerp(Vf.hR[0], landX, k), cy = g < L.kick6 + 0.2 ? Vf.hR[1] - 130 : lerp(Vf.hR[1] - 130, 895, k) - 120 * Math.sin(Math.PI * k);
    coinV = W.coin(cx, cy, 0.9, g * 18 * (1 - clamp((g - L.kick6 - 1.0) / 0.2))); }
  else if (g >= L.picks + 0.6) coinV = W.coin(Of.hR[0], Of.hR[1] - 14, 0.8, 0);
  const foot = g > L.kick6 && g < L.kick6 + 0.8 ? babyFoot((Df.hL[0] + Df.hR[0]) / 2 - 30, (Df.hL[1] + Df.hR[1]) / 2 - 40, clamp((g - L.kick6) / 0.3), -1) : '';
  const c = cam([[L.c6, C_(1.0, 1.05, 960, 960, 560, 560)], [L.middle, C_(1.6, 1.7, 1040, 1040, 560, 560)], [L.takeHer, C_(1.4, 1.5, 1000, 1000, 600, 600)], [L.gasp, C_(1.7, 1.8, 260, 260, 600, 600)], [L.camera, C_(1.2, 1.25, 700, 760, 580, 580)], [L.understand, C_(2.2, 2.4, 900, 900, 470, 470)], [L.blame, C_(2.0, 2.15, 1490, 1490, 470, 470)], [L.war + 1.2, C_(1.3, 1.35, 1100, 1100, 560, 560)], [L.rigged1, C_(2.2, 2.3, 900, 900, 520, 520)], [L.frowns, C_(2.1, 2.2, 1490, 1490, 470, 470)], [L.tooEasy, C_(2.0, 2.1, 1440, 1440, 480, 480)], [L.oldWay, C_(1.5, 1.6, 1160, 1160, 560, 560)], [L.kick6, C_(1.3, 1.35, 1280, 1300, 600, 640)], [L.picks, C_(1.9, 2.0, 1440, 1440, 600, 600)], [L.saysNothing, C_(2.4, 2.6, 1040, 1040, 460, 460)]], g);
  const cues = [{ t: L.c6 + 0.4, d: 1.6, kind: 'clock', side: 'topRight', h: 11, m: 58, scale: 0.7 }, { t: L.understand + 1.2, d: 2.6, kind: 'card', side: 'left', svg: `<text x="0" y="20" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="60" fill="#2e221c">VALE</text>`, title: 'THE SELLER', scale: 0.8 },
    { t: L.war, d: 2.0, kind: 'burst', side: 'center', svg: `<text x="0" y="40" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="150" fill="#fff" stroke="${OUT}" stroke-width="14" paint-order="stroke">WAR</text>`, scale: 1 },
    { t: L.rigged1, d: 2.0, kind: 'object', side: 'right', svg: W.coinBig, scale: 0.8 }, { t: L.twoHeads, d: 2.8, kind: 'card', side: 'center', svg: `<g transform="translate(-80 0) scale(0.55)">${W.coinBig}</g><g transform="translate(80 0) scale(0.55)">${W.coinBig}</g>`, title: 'TWO HEADS', scale: 1.1 }];
  return compose(S, c, vMen + Lf.svg + oMen + Rf.svg + Df.svg + Of.svg + Vf.svg + babyV + foot + coinV, { front: W.fog(g, 0.15) }) + flash(g, L.camera + 0.2) + tagAt(c, Of, 'ORR', 'THE RIVAL', g, L.lines6 + 0.4, L.middle) + (g > L.understand + 0.4 && g < L.war ? big('SUSPECTS: 0', g, L.understand + 0.5, 200, 90, '#f4d060') : '') + cueLayer(g, cues) + vig(0.55); }

// ---------- VII · Second Life ----------
function ch7(g) {
  if (g < L.testifies) { const S = W.docks(g); const away = sm((g - L.c7) / 4), capsAway = sm((g - L.cantWin) / 3);
    const oMen = guardsRow(g, [1500 + 800 * away, 1640 + 800 * away, 1780 + 800 * away], 905, 0.82) + figure(1440 + 800 * away, 905, 0.9, { ...live(g, 7), ex: 'neutral', arm3: [R0, R0] }, C.ORR).svg;
    const vMen = guardsRow(g, [150 - 700 * capsAway, 290 - 700 * capsAway, 430 - 700 * capsAway], 905, 0.82);
    const LK = [[0, 560], [L.lenaOut, -200, 3.4]], Lf = figure(T(g, LK, sm), 905, 0.86, { ...live(g, 3), ex: 'neutral', arm3: [R0, R0], look: [-0.8, 0], lift: walk(g, LK).walk.lift, bob: walk(g, LK).walk.bob }, C.LENA);
    const Vf = figure(1040, 905, 0.9, { ...live(g, 2), ex: 'worried', arm3: A(g, [[0, [R0, FLIP]], [L.fogSw + 1.4, [R0, { fwd: 0.1, out: 0.12, elbow: 0.5, inward: 0.2 }], 0.6]]), look: [-0.4, 0.2] }, C.VALE);
    const d4 = L.catch4 - L.clink4 + 0.2, flip = g > L.clink4 - 0.05 && g < L.clink4 + d4 + 0.05 ? coinToss(Vf, g, L.clink4, { dur: d4 }) : g < L.fogSw + 1.6 ? W.coin(Vf.hR[0], Vf.hR[1] - 14, 0.8, 0) : '';
    const c = cam([[L.c7, C_(1.0, 1.0, 960, 1100, 560, 560)], [L.lenaOut, C_(1.2, 1.25, 560, 300, 600, 600)], [L.alone, C_(1.6, 1.8, 1040, 1040, 520, 500)], [L.fogSw, C_(1.8, 1.6, 1040, 1040, 500, 500)]], g);
    return compose(S, c, vMen + oMen + Lf.svg + carrier(Lf, g, 'focus', [-0.6, -0.2], {}, '#5a3a4a') + Vf.svg + flip, { front: W.fog(g, 0.22 + 0.35 * clamp((g - L.fogSw) / 2)) }) + vig(0.6); }
  if (g < L.yearLater) { const sub = g < L.surgery ? 0 : g < L.nothing7 ? 1 : 2;
    if (sub === 0) { const S = KW.court(g), Rf = figure(960, 905, 0.9, { ...live(g, 60), ex: 'neutral', arm3: [R0, { fwd: 2.5, out: 0.3, elbow: 0.5 }], look: [0, 0.1] }, C.RUIZ); return compose(S, cam([[L.testifies, C_(1.4, 1.5, 960, 960, 520, 520)]], g), Rf.svg) + vig(0.5); }
    if (sub === 1) { const S = W.er(g), Pf = figure(1100, 905, 0.86, { ...live(g, 5), ex: 'smile', arm3: [R0, R0], look: [-0.6, 0.3] }, C.PIA); return compose(S, cam([[L.surgery, C_(1.3, 1.4, 1000, 1000, 580, 580)]], g), patient(900, 690) + Pf.svg) + cueLayer(g, [{ t: L.surgery + 0.3, d: 2.0, kind: 'building', side: 'right', label: 'SURGERY · PAID', cross: true, scale: 0.75 }]) + vig(0.45); }
    const S = W.hallway(g), Vf = figure(960, 905, 0.9, { ...live(g, 2), ex: 'worried', arm3: [R0, EAR], look: [0.2, 0.2] }, C.VALE);
    return compose(S, cam([[L.nothing7, C_(1.6, 1.8, 960, 960, 520, 500)]], g), Vf.svg + cellAtEar(Vf)) + cueLayer(g, [{ t: L.stopAnswer, d: 2.4, kind: 'counter', side: 'topRight', label: 'ANSWERED: ', n: 0, scale: 0.85 }]) + vig(0.65); }
  const S = W.kitchen(g); // a year later: Bean on Lena's kitchen floor with a pot and a spoon; the coin from the drawer
  const bang = Math.abs(Math.sin(g * 6)) * (g < L.drawer ? 1 : 0), hasCoin = g > L.drawer + 0.6 && g < L.takesIt + 0.6;
  const Bf = figure(760, 905, 0.6, { ...live(g, 61), ex: g > L.youKnow ? 'smile' : 'focus', stance: 'sitFloor', arm3: g < L.drawer ? [R0, { fwd: 1.0, out: 0.3, elbow: 1.2 - 0.6 * bang }] : [R0, FLIP], look: hasCoin ? [0.2, 0.5] : [0.6, -0.2] }, C.BEAN1);
  const LK = [[0, 1500], [L.takesIt - 0.6, 980, 1.0]], kneel = g > L.takesIt;
  const Lf = figure(T(g, LK, sm), 905, 0.86, P_('lena', g, 3, { ex: 'smile', stance: kneel ? 'kneel' : '', arm3: A(g, [[0, [R0, R0]], [L.takesIt + 0.2, [REACHL, R0], 0.5]]), look: [-0.7, 0.4], lift: walk(g, LK).walk.lift }), C.LENA);
  const coinV = hasCoin ? W.coin(Bf.hR[0], Bf.hR[1] - 10, 0.7, g > L.headsAgain - 0.3 && g < L.headsAgain + 0.3 ? (g - L.headsAgain) * 10 : 0) : g > L.takesIt + 0.6 ? W.coin(Lf.hL[0], Lf.hL[1] - 10, 0.7, 0) : '';
  const end = g > L.tellMe;
  const c = cam([[L.yearLater, C_(1.3, 1.4, 860, 860, 680, 680)], [L.drawer, C_(2.2, 2.4, 780, 780, 760, 760)], [L.takesIt, C_(1.5, 1.6, 880, 880, 640, 640)], [L.youKnow, C_(2.4, 2.6, 760, 760, 740, 740)], [L.tellMe, C_(1.2, 1.2, 900, 900, 600, 600)]], g);
  return compose(S, c, Bf.svg + (g < L.drawer + 0.4 ? potSpoon(860, 900, bang) : '') + coinV + Lf.svg) + cueLayer(g, [{ t: L.drawer + 0.8, d: 2.6, kind: 'card', side: 'right', svg: `<g transform="translate(-80 0) scale(0.55)">${W.coinBig}</g><g transform="translate(80 0) scale(0.55)">${W.coinBig}</g>`, title: 'HEADS · HEADS', scale: 0.8 }])
    + (end ? `<rect width="1920" height="1080" fill="#1a1210" opacity="${f(0.55 * sm((g - L.tellMe) / 0.8))}"/>` + big('WOULD YOU HAVE SAVED HIM?', g, L.tellMe + 0.6, 540, 74) : '') + vig(0.45); }

// ---------- router: HUD, chapter cards, captions, dips ----------
const CH = [[0, ch1, 'I · The Hook', { day: 'FRIDAY MIDNIGHT', left: '5 DAYS', known: 4 }], [L.c2, ch2, 'II · The Coin', { day: 'MONDAY', left: '4 DAYS', known: 4 }], [L.c3, ch3, 'III · Pia', { day: 'TUESDAY', left: '3 DAYS', known: 4 }],
  [L.c4, ch4, 'IV · Sato And Lena', { day: 'WEDNESDAY', left: '2 DAYS', known: 3 }], [L.c5, ch5, 'V · Ruiz', { day: 'THURSDAY', left: '1 DAY', known: 1 }], [L.c6, ch6, 'VI · The Docks', { day: 'FRIDAY', left: '11:58 P.M.', known: 1 }], [L.c7, ch7, 'VII · Second Life', { day: 'ONE MONTH LATER', left: '', known: 0 }]];
export const CUTS = Object.values(L).sort((a, b) => a - b);
export function draw(g) { let i = 0; while (i < CH.length - 1 && g >= CH[i + 1][0] - 0.25) i++;
  let v = CH[i][1](g); const t0 = CH[i][0];
  if (i > 0 && g < t0 + 0.2) v += `<rect width="1920" height="1080" fill="#000" opacity="${f(1 - clamp((g - (t0 - 0.25)) / 0.45))}"/>`;
  const inTitle = i === 0 && g > L.title - 0.1, h = { ...CH[i][3] };
  if (i === 2 && g > L.gone1) h.known = 3; if (i === 3 && g > L.youLive + 0.8) h.known = 2; if (i === 5 && g > L.understand + 0.4) h.known = 0; if (i === 6) h.day = g < L.testifies ? 'THAT NIGHT' : g < L.yearLater ? 'AFTERWARDS' : 'A YEAR LATER';
  const pulse = (i > 0 ? Math.max(0, 1 - (g - t0) / 0.5) : 0) + [L.gone1, L.youLive + 0.8, L.understand + 0.4].reduce((p, t) => Math.max(p, Math.max(0, 1 - Math.abs(g - t) / 0.4)), 0);
  if (!inTitle && g > 1.2) v += goalHUD({ ...h, of: 4, label: 'SUSPECTS', showZero: true, goal: i === 6 ? 'THE LEAK WAS VALE' : g > L.breakfast ? 'FIND THE LEAK' : '', pulse });
  if (i > 0 && g > t0 && g < t0 + 2.2) { const tk = sm((g - t0 - 0.15) / 1.0), op = clamp((g - t0) / 0.3) * clamp((t0 + 2.2 - g) / 0.4), title = CH[i][2].split(' · ')[1].toUpperCase();
    v += `<g opacity="${f(op)}"><rect x="0" y="420" width="1920" height="200" fill="#1a1210" opacity=".35"/><text x="960" y="545" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif" font-weight="bold" font-size="76" letter-spacing="${f(28 - 18 * tk)}" fill="#f6eedc" stroke="${OUT}" stroke-width="9" paint-order="stroke">${title}</text></g>`; }
  const s = SPEAK.find((x) => g >= x.start - 0.05 && g < x.end + 0.35); if (s && !inTitle) v += quoteCap(LINES[s.id].replace(/,$/, ''), clamp((g - s.start + 0.05) / 0.2) * clamp((s.end + 0.35 - g) / 0.25));
  if (g < 4.5) v += `<g opacity="${f(clamp((4.5 - g) / 0.6))}"><text x="960" y="1040" text-anchor="middle" font-family="Liberation Sans" font-size="24" fill="#fff" opacity=".8">An original animated story. Narration and voices are AI-generated.</text></g>`;
  return v; }
export const mbAt = (g) => { for (const c of CUTS) if (g - c >= 0 && g - c < 2 / 30) return 1; return [L.kickBag, L.kick6, L.falls].some((t) => Math.abs(g - t) < 0.3) ? 3 : 1; };
