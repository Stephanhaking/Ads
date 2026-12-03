// "What If You Were Reborn as Your Father's Secret Child?" — continuous scenes (fluid engine) + the reference-style
// layer: one visual per phrase (word-synced cues), a persistent goal HUD (day · days left · SECRET KNOWN BY n),
// name tags, lower-third captions of every quoted line, flashbacks, the hook's title card.
import fs from 'fs';
import { figure, baby } from '../../ifsuperpower/src/characters/figure.mjs';
import { M } from '../../ifsuperpower/src/style/palette.mjs';
import { OUT } from '../../ifsuperpower/src/style/lines.mjs';
import { compose, camAt, f, clamp, lerp, blink, breath, spring } from '../../enemy-baby/src/base.mjs';
import { fluidEngine, POSE as Q, R0, sm } from '../../ifsuperpower/src/fluid.mjs';
import { cueLayer, goalHUD, nameTag, quoteCap, titleCard } from '../../ifsuperpower/src/visuals.mjs';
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
m('c1', 'Your dad is whispering'); m('flour', 'flour on his sleeves'); m('begging', 'begging his business partner'); m('nextRoom', 'In the next room'); m('acrossTown', 'Across town');
m('threeDays', 'And you, three days old'); m('nineMonths', 'Because nine months ago'); m('promised', 'who promised to come Friday'); m('neverCame', 'He never came.'); m('knowWhy', 'Now you know why');
m('wokeUp', 'and you woke up inside it'); m('lowers', 'And since nobody lowers'); m('crane1', 'His partner, Silas Crane'); m('pen1', 'and a pen.'); m('satNoon', 'On Saturday at noon'); m('everyBakery', 'every bakery he owns');
m('buried', 'The same mother who already buried'); m('sixDays', 'That gives you six days'); m('rattle1', 'a rattle,'); m('whistle1', 'and a whistle'); m('goal', 'Your goal:'); m('title', 'So, what if you were reborn');
// II · whistle
m('c2', 'Monday, six o\'clock'); m('twoNotes', 'Two notes, low then high'); m('youKnow', 'You know that whistle'); m('porch', 'from the porch'); m('third', 'And you used to answer'); m('kneels', 'Dad kneels beside your crib');
m('hands', 'His hands are huge'); m('hate', 'You hate how good'); m('shelf', "On Camille's shelf"); m('itsYou', "It's you.", L.shelf); m('better', "You don't know if that makes"); m('midnight', 'At midnight you hear them'); m('heart', "Joan's heart nearly stopped"); m('elevenPills', 'eleven pills'); m('maybe', "Maybe that's true");
// III · Crane
m('c3', 'Tuesday at nine'); m('lovely', 'What a lovely baby'); m('sixPhotos', 'He takes six photos'); m('bringPen', 'Saturday, Camille. Tell Walter'); m('yellowBag', 'He leaves the yellow bag'); m('insideRattle', 'Inside is a rattle'); m('calendarRed', 'and a printed calendar');
m('sitsFloor', 'The moment he leaves'); m('waltersIdea', "Walter's idea?"); m('curtain', 'You watch her pull the curtain'); m('scream', 'You scream until');
// IV · bakery
m('c4', 'Camille works nights'); m('y1998', 'opened in 1998'); m('sling', 'she has to take you in a sling'); m('fiveAM', 'At five a.m.'); m('greenCoat', 'A woman in a green coat'); m('itsJoan', "It's Joan."); m('thinner', "She's thinner."); m('scarf', 'your old scarf');
m('eyes', "She has my daughter's eyes"); m('finger', 'You reach for her finger'); m('grab', 'You grab it with both hands'); m('loaves', 'thirty loaves of bread'); m('silly', "I'm being silly"); m('youArent', "You aren't."); m('receipt', 'she leaves a receipt'); m('theo', 'Behind her, Theo'); m('twentyTwo', 'He is twenty-two');
// V · Camille
m('c5', 'On Thursday night, Camille opens'); m('emailFound', 'She finds the email'); m('signedCrane', "It's signed by Crane"); m('chose', 'He chose her.'); m('booked', 'He booked the two'); m('planned', 'He planned us'); m('realSecret', "That's the real secret");
m('trap', 'It was a trap'); m('kick', 'You kick the laptop shut'); m('silence', 'Crane needs silence'); m('fridge', 'On the fridge'); m('noDial', "She doesn't dial");
// VI · choice
m('c6', 'Friday night, Walter comes'); m('contract', 'sets a pen beside the contract'); m('ifSign', 'If I sign'); m('wholeLife', "It's your whole life"); m('owe', "It's what I owe them"); m('youKnew', 'You knew,'); m('phoneHold', "She's holding her phone"); m('iKnew', 'I knew,');
m('twoChoices', 'Two choices.'); m('realize', 'And you realize something'); m('protecting', "He isn't protecting Joan"); m('lap', 'Camille is holding you on her lap'); m('hook', 'You hook the pen'); m('bounces', 'bounces down the stairs'); m('swears', 'Walter swears');
m('ninety', 'For ninety seconds'); m('dials', 'She takes Joan\'s receipt off'); m('call', 'Joan? It\'s Camille'); m('hangsUp', 'She hangs up');
// VII · Saturday
m('c7', 'Saturday, noon, at'); m('doorOpens', 'Then the door opens'); m('calledHer', 'Camille called her last night'); m('walterQ', 'Walter?', L.calledHer); m('stands', 'He stands up so fast'); m('try', 'Try.'); m('folder', 'He slides a folder'); m('doesntOpen', "Joan doesn't open it"); m('photosEmails', 'Photos. Emails. Dates.');
m('husband', "I'd rather hear it"); m('private', 'This is private'); m('headHand', 'She puts her hand on your head'); m('tellHer', 'Walter. Tell her.'); m('strap', 'Joan looks at her husband'); m('nothing', 'Walter opens his mouth'); m('whistles7', 'he whistles.'); m('answer', 'You take a breath, and you answer'); m('learn', 'Where did she learn that'); m('dropsPen', 'Walter drops the pen');
// VIII · second life
m('c8', 'Walter tells her everything'); m('emailTable', "Camille puts Crane's email"); m('votes', 'By Monday the board votes'); m('noForgive', "Joan doesn't forgive Walter"); m('shouldHave', 'You should have told me'); m('movesOut', 'He moves out that same week'); m('theo8', 'Theo says nothing to his father');
m('keeps', 'Joan keeps the house'); m('rented', 'Walter lives in a rented room'); m('nobody', 'Nobody whistles back.'); m('yearLater', 'A year later'); m('sitsBeside', "She sits beside Camille's crib"); m('cries', 'She cries into her hands'); m('takesHand', 'She just takes your small hand'); m('thirdSoft', 'You whistle the third note'); m('helloWren', 'Hello, Wren'); m('tellMe', 'So tell me');
export { L };

// ---------- helpers ----------
const live = (g, seed, extra = {}) => ({ blink: blink(g, seed), breath: breath(g, seed), hands: ['relaxed', 'relaxed'], wrist: [0.05 * Math.sin(g * 1.4 + seed), 0.05 * Math.sin(g * 1.1 + seed)], ...extra });
const P_ = (who, g, seed, o) => { const mo = E.mouth(who, g); return { ...live(g, seed), ...o, mouth: mo || o.mouth, tilt: (o.tilt || 0) + (mo ? 0.012 * Math.sin(g * 5.2) : 0) }; };
const babyS = (x, y, s, g, ex, look = [0, 0], extra = {}) => baby(x, y, s, { ex, look, blink: blink(g, 41), breath: breath(g, 41), ...extra }, C.BABY).svg;
const CR = (g) => [[0.35, -2.2 + 0.03 * Math.sin(g * 1.2)], [0.35, -2.2]];
const vig = (op = 0.5) => `<defs><radialGradient id="cv" cx=".5" cy=".5" r=".75"><stop offset=".58" stop-color="#05080c" stop-opacity="0"/><stop offset="1" stop-color="#05080c" stop-opacity="${op}"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#cv)"/>`;
const sepia = `<rect width="1920" height="1080" fill="#d8b88a" opacity=".38" style="mix-blend-mode:multiply"/><rect width="1920" height="1080" fill="#f4e2c0" opacity=".2"/>`;
const chip = (txt) => `<g><rect x="${f(960 - txt.length * 11 - 30)}" y="40" width="${txt.length * 22 + 60}" height="54" rx="27" fill="#1a1416" opacity=".85"/><text x="960" y="76" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="28" fill="#fff">${txt}</text></g>`;
const big = (txt, g, t0, y = 230, size = 110, col = '#fff') => { if (g < t0) return ''; const k = spring((g - t0) * 1.5); return `<g transform="translate(960 ${y}) scale(${f(0.5 + 0.5 * k)})"><text text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="${size}" fill="${col}" stroke="${OUT}" stroke-width="${size / 10}" paint-order="stroke">${txt}</text></g>`; };
const flashes = (g, t0, n, gap = 0.3) => { let k = 0; for (let i = 0; i < n; i++) { const d = g - (t0 + i * gap); if (d >= 0 && d < 0.12) k = Math.max(k, 1 - d / 0.12); } return k > 0 ? `<rect width="1920" height="1080" fill="#fff" opacity="${f(0.75 * k)}"/>` : ''; };
const C_ = (z0, z1, x0, x1, y0, y1, d) => (u, len) => camAt(lerp(z0, z1, sm(u / (d || len))), lerp(x0, x1 ?? x0, sm(u / (d || len))), lerp(y0, y1 ?? y0, sm(u / (d || len))));
const cam = (setups, g) => E.camera(g, setups);
const scr = (c, p) => [(p[0] - c.cx) * c.z + 960, (p[1] - c.cy) * c.z + 540];          // world -> screen (depth 1)
const tagAt = (c, F, name, sub, g, t0, t1) => g > t0 && g < t1 ? (() => { const s = scr(c, F.head); return nameTag(name, sub, clamp(s[0] + 90, 40, 1500), clamp(s[1] - 60, 120, 900), clamp((g - t0) / 0.35) * clamp((t1 - g) / 0.3)); })() : '';
const crawlArms = (g) => [{ fwd: 1.3 + 0.3 * Math.sin(g * 6), out: 0.1, elbow: 0.2 }, { fwd: 1.3 - 0.3 * Math.sin(g * 6), out: 0.1, elbow: 0.2 }];

// ---------- I · The Hook ----------
function ch1(g) {
  if (g < L.nextRoom) { const S = W.stairs(g); const Wf = figure(1050, 905 - 3 * 70 + 30, 0.86, P_('walter', g, 2, { ex: 'worried', arm3: A(g, [[0, [R0, { fwd: 0.35, out: 0.3, elbow: 2.55, inward: 0.15 }]]]), ...G(g, [[0, [0.3, 0.2]], [L.begging, [-0.2, 0.4]]], 2), tilt: -0.04, crouch: 0.15 }), C.WALTER);
    const c = cam([[0, C_(1.6, 1.8, 1060, 1060, 560, 540)]], g);
    const flour = Array.from({ length: 10 }, (_, i) => `<circle cx="${f(Wf.hR[0] - 40 + (i * 37) % 80)}" cy="${f(Wf.hR[1] + 40 + ((g * 40 + i * 23) % 120))}" r="3" fill="#fff" opacity=".7"/>`).join('');
    return compose(S, c, Wf.svg + `<rect x="${f(Wf.hR[0] - 12)}" y="${f(Wf.hR[1] - 44)}" width="24" height="48" rx="6" fill="#22242c" stroke="${OUT}" stroke-width="3"/>` + flour) + tagAt(c, Wf, 'WALTER', 'YOUR DAD', g, 0.8, L.flour + 1.6) + vig(0.6); }
  if (g < L.acrossTown) { const S = W.flat(g, 1), Cf = figure(1300, 905, 0.86, P_('camille', g, 5, { ex: 'smile', arm3: [{ fwd: 0.45, out: 0.2, elbow: 1.1, inward: 0.5 }, R0], look: [0, 0.6] }), C.CAMILLE);
    const c = cam([[L.nextRoom, C_(1.6, 1.75, 1300, 1300, 520, 500)]], g);
    return compose(S, c, Cf.svg + inCarrier(Cf, g, 'focus', [0, -0.6]), { front: S.cribFront }) + tagAt(c, Cf, 'CAMILLE', 'NIGHT BAKER', g, L.nextRoom + 0.8, L.acrossTown) + vig(0.55); }
  if (g < L.threeDays) { const S = W.dining(g), x = T(g, [[0, 760], [L.acrossTown + 1.2, 1160, 1.6]], sm), w = walk(g, [[0, 760], [L.acrossTown + 1.2, 1160, 1.6]]);
    const Jf = figure(x, 905, 0.86, P_('joan', g, 6, { ex: 'smile', arm3: A(g, [[0, [Q.hold, Q.hold]]]), look: [0, 0.5], lift: w.walk.lift, bob: w.walk.bob }), C.JOAN);
    const c = cam([[L.acrossTown, C_(1.2, 1.3, 960, 980, 600, 600)]], g);
    return compose(S, c, Jf.svg + `<ellipse cx="${f(Jf.hR[0])}" cy="${f(Jf.hR[1] - 6)}" rx="50" ry="14" fill="#fff" stroke="#9a9a9a" stroke-width="3"/>`) + tagAt(c, Jf, 'JOAN', 'YOUR MOM', g, L.acrossTown + 0.6, L.threeDays) + cueLayer(g, [{ t: L.acrossTown + 1.6, d: 1.4, kind: 'counter', side: 'topRight', label: 'TABLE FOR ', n: 3, scale: 0.9 }]) + vig(0.5); }
  if (g < L.nineMonths) { const S = W.flat(g, 0.4); return compose(S, cam([[L.threeDays, C_(2.6, 2.9, 960, 960, 840, 840)]], g), babyS(960, 960, 0.8, g, 'focus', [0.4, -0.3]), { front: S.cribFront }) + big('THE ONLY ONE WHO KNOWS', g, L.threeDays + 1.2, 200, 70) + vig(0.6); }
  if (g < L.knowWhy) { const S = W.hospital(g); // flashback: Nora at 26 sitting up IN A HOSPITAL BED, waiting; the door never opens
    const bed = `<rect x="640" y="770" width="700" height="110" rx="18" fill="#f4f6f8" stroke="${OUT}" stroke-width="4"/><rect x="620" y="640" width="40" height="260" rx="10" fill="#c8ccd2" stroke="${OUT}" stroke-width="3"/><rect x="1320" y="720" width="40" height="180" rx="10" fill="#c8ccd2" stroke="${OUT}" stroke-width="3"/><rect x="680" y="700" width="160" height="80" rx="24" fill="#fff" stroke="${OUT}" stroke-width="3"/>`;
    const Nf = figure(860, 800, 0.9, { ...live(g, 7), ex: g > L.neverCame ? 'worried' : 'focus', stance: 'sitFloor', arm3: [Q.hold, Q.hold], look: [0.9, -0.1] }, C.NORA);
    const blanket = `<path d="M 760 760 Q 1050 700 1330 770 L 1330 880 L 760 880 Z" fill="#a8c8e0" stroke="${OUT}" stroke-width="4"/>`;
    const c = cam([[L.nineMonths, C_(1.3, 1.45, 1000, 1000, 600, 580)], [L.neverCame, C_(1.7, 1.8, 1500, 1520, 480, 480)]], g);
    return compose(S, c, bed + Nf.svg + blanket + `<rect x="1450" y="300" width="200" height="410" fill="#8a6a4e" stroke="${OUT}" stroke-width="4"/><circle cx="1625" cy="520" r="9" fill="#c9a24a"/>`) + sepia + chip('NINE MONTHS AGO') + cueLayer(g, [{ t: L.promised, d: 1.6, kind: 'calendar', side: 'right', title: 'DAD COMING', mark: 'FRI', note: 'PROMISED', scale: 0.95 }]) + vig(0.6); }
  if (g < L.lowers) { const S = W.flat(g, 0.3), Wf = figure(1300, 905, 0.86, P_('walter', g, 2, { ex: 'smile', arm3: [R0, { fwd: 0.45, out: 0.2, elbow: 1.1, inward: 0.5 }], look: [0, 0.6] }), C.WALTER), Cf = figure(1600, 905, 0.86, P_('camille', g, 5, { ex: 'smile', arm3: [R0, R0], look: [-0.7, 0.2] }), C.CAMILLE);
    const c = cam([[L.knowWhy, C_(1.25, 1.35, 1350, 1400, 560, 560)]], g);
    return compose(S, c, Wf.svg + inCarrier(Wf, g, 'angry', [0, -0.5], {}, '#6a5a4a') + Cf.svg, { front: S.cribFront }) + cueLayer(g, [{ t: L.knowWhy + 1.6, d: 1.6, kind: 'counter', side: 'topLeft', label: 'HIDDEN: ', n: 2, scale: 0.9 }]) + big('REBORN', g, L.wokeUp + 0.4, 220, 140, '#f4d060') + vig(0.5); }
  if (g < L.title) { // what you heard: Crane, the folder, the pen, Saturday noon; then the goal
    const S = W.flat(g, 0.5);
    const cues = [{ t: L.crane1 + 0.9, d: 1.4, kind: 'folder', side: 'center', label: 'PHOTOS', scale: 1.1 }, { t: L.pen1, d: 1.2, kind: 'object', side: 'center', svg: W.ICON.rattle.replace(/.*/, '') + `<g transform="scale(1.4)">${(() => '')()}</g>`, scale: 1 },
      { t: L.satNoon, d: 1.6, kind: 'calendar', side: 'center', title: 'THIS WEEK', mark: 'SAT', note: 'NOON', scale: 1.4 }, { t: L.everyBakery, d: 1.6, kind: 'building', side: 'center', label: 'EVERY BAKERY', cross: false, scale: 1.1 },
      { t: L.buried, d: 1.8, kind: 'photo', side: 'center', svg: W.gradPhoto, stamp: 'NORA', caption: '', scale: 1.2 },
      { t: L.sixDays, d: 1.2, kind: 'counter', side: 'center', label: 'DAYS: ', n: 6, scale: 1.4 }, { t: L.rattle1, d: 0.9, kind: 'object', side: 'center', svg: ICON.rattle, scale: 1.1 }, { t: L.whistle1, d: 1.8, kind: 'whistle', side: 'center', notes: 2, scale: 1.2 }];
    cues[1] = { t: L.pen1, d: 1.2, kind: 'pen', side: 'center', scale: 1.3 };
    const c = cam([[L.lowers, C_(2.4, 2.7, 960, 960, 840, 840)]], g);
    return compose(S, c, babyS(960, 960, 0.8, g, g > L.goal ? 'smug' : 'focus', [Math.sin(g * 0.7) * 0.4, -0.2]), { front: S.cribFront }) + (g > L.crane1 - 0.2 && g < L.crane1 + 1.0 ? nameTag('SILAS CRANE', 'THE PARTNER', 700, 400, clamp((g - L.crane1) / 0.3)) : '') + cueLayer(g, cues) + big('MAKE DAD TELL HER FIRST', g, L.goal + 0.3, 210, 66, '#f4d060') + vig(0.55); }
  return titleCard(['WHAT IF YOU WERE', 'REBORN AS YOUR', "FATHER'S SECRET CHILD?"], g - L.title) ; }

// ---------- props held in hands / worn (direction: every object the narrator names is visible on the person) ----------
const handPhone = (p, lit = 1, rot = 0, s = 1) => `<g transform="translate(${f(p[0])} ${f(p[1] - 14 * s)}) rotate(${f(rot)}) scale(${f(s)})"><rect x="-15" y="-28" width="30" height="56" rx="6" fill="#22242c" stroke="${OUT}" stroke-width="3"/><rect x="-11" y="-23" width="22" height="44" rx="2" fill="${lit ? '#a8d8f8' : '#14161c'}"/></g>`;
const phoneBack = (p, rot = 0, s = 1, glow = 0) => `<g transform="translate(${f(p[0])} ${f(p[1] - 16 * s)}) rotate(${f(rot)}) scale(${f(s)})"><rect x="-17" y="-30" width="34" height="60" rx="7" fill="#2a2c34" stroke="${OUT}" stroke-width="3"/><rect x="-11" y="-24" width="14" height="14" rx="4" fill="#1a1a20"/><circle cx="-4" cy="-17" r="4" fill="#5a6a8a"/>${glow ? `<circle cx="8" cy="-18" r="3" fill="#fff8d8"/>` : ''}</g>`;
const handBag = (p, s = 1) => `<g transform="translate(${f(p[0])} ${f(p[1])}) scale(${f(0.42 * s)})"><path d="M -50 -60 Q -50 -120 0 -120 Q 50 -120 50 -60" fill="none" stroke="${OUT}" stroke-width="10"/><path d="M -110 -60 L 110 -60 L 130 140 L -130 140 Z" fill="#f4d040" stroke="${OUT}" stroke-width="8"/></g>`;
const handPen = (p, rot = -30, s = 1) => `<g transform="translate(${f(p[0])} ${f(p[1] - 6)}) rotate(${f(rot)}) scale(${f(0.28 * s)})"><rect x="-150" y="-16" width="250" height="32" rx="16" fill="#1a1a22" stroke="${OUT}" stroke-width="9"/><rect x="40" y="-18" width="24" height="36" fill="#d4b070"/><path d="M 100 -14 L 160 0 L 100 14 Z" fill="#c8c8c8" stroke="${OUT}" stroke-width="6"/></g>`;
const scarfOn = (F) => { const x = F.head[0], y = F.head[1] + F.headR * 1.02, r = F.headR; return `<path d="M ${f(x - r * 0.62)} ${f(y - r * 0.08)} Q ${f(x)} ${f(y + r * 0.32)} ${f(x + r * 0.62)} ${f(y - r * 0.08)} L ${f(x + r * 0.66)} ${f(y + r * 0.2)} Q ${f(x)} ${f(y + r * 0.62)} ${f(x - r * 0.66)} ${f(y + r * 0.2)} Z" fill="#e8843a" stroke="${OUT}" stroke-width="3"/><path d="M ${f(x + r * 0.18)} ${f(y + r * 0.28)} L ${f(x + r * 0.32)} ${f(y + r * 1.25)} L ${f(x + r * 0.62)} ${f(y + r * 1.2)} L ${f(x + r * 0.5)} ${f(y + r * 0.22)} Z" fill="#e8843a" stroke="${OUT}" stroke-width="3"/>` + [0.55, 0.8, 1.05].map((k) => `<path d="M ${f(x + r * (0.2 + k * 0.1))} ${f(y + r * k)} L ${f(x + r * (0.48 + k * 0.1))} ${f(y + r * (k - 0.03))}" stroke="#c8641e" stroke-width="5"/>`).join(''); };
const shoulderBag = (F, side = -1) => { const sx = F.head[0] + side * F.headR * 0.95, sy = F.head[1] + F.headR * 1.35, b = side < 0 ? F.hL : F.hR;
  return `<path d="M ${f(sx)} ${f(sy)} L ${f(b[0] + 6)} ${f(b[1] + 4)}" stroke="#6a3a24" stroke-width="7" stroke-linecap="round"/><rect x="${f(b[0] - 36)}" y="${f(b[1] + 4)}" width="72" height="58" rx="10" fill="#8a4a2e" stroke="${OUT}" stroke-width="3"/><rect x="${f(b[0] - 36)}" y="${f(b[1] + 4)}" width="72" height="18" rx="8" fill="#a85a36"/>`; };
const suitcase = (p) => `<g transform="translate(${f(p[0])} ${f(p[1])})"><rect x="-8" y="0" width="16" height="22" rx="4" fill="none" stroke="${OUT}" stroke-width="5"/><rect x="-60" y="20" width="120" height="130" rx="12" fill="#5a3a2a" stroke="${OUT}" stroke-width="4"/><rect x="-60" y="60" width="120" height="10" fill="#3a2418"/></g>`;
const fallenChair = (x, y, k) => `<g transform="translate(${f(x - 60 * k)} ${f(y - 40 * k)}) rotate(${f(-85 * k)})"><rect x="-80" y="-200" width="160" height="130" rx="12" fill="#3a3e46" stroke="${OUT}" stroke-width="4"/><rect x="-90" y="-80" width="180" height="24" rx="8" fill="#4a4e56" stroke="${OUT}" stroke-width="4"/><rect x="-82" y="-56" width="14" height="56" fill="#2a2e36"/><rect x="68" y="-56" width="14" height="56" fill="#2a2e36"/></g>`;
const sideTable = `<rect x="380" y="760" width="200" height="22" rx="5" fill="#8a6444" stroke="${OUT}" stroke-width="3"/><rect x="396" y="782" width="14" height="122" fill="#7a5434"/><rect x="550" y="782" width="14" height="122" fill="#7a5434"/>`;
const laptopOn = (x, y, shut = 0) => `<g transform="translate(${f(x)} ${f(y)})"><path d="M -90 0 L 90 0 L 102 16 L -102 16 Z" fill="#9aa0a8" stroke="${OUT}" stroke-width="3"/><g transform="scale(1 ${f(1 - shut)})"><rect x="-84" y="-118" width="168" height="118" rx="7" fill="#2a2c34" stroke="${OUT}" stroke-width="3"/><rect x="-74" y="-108" width="148" height="98" fill="#dfeef8"/></g></g>`;
const babyFoot = (x, y, k) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(-20 + 30 * k)})"><rect x="0" y="-12" width="${f(40 + 30 * k)}" height="24" rx="12" fill="#e8d8a8" stroke="${OUT}" stroke-width="3"/><ellipse cx="${f(50 + 30 * k)}" cy="0" rx="20" ry="16" fill="${M.skinBaby.base}" stroke="${OUT}" stroke-width="3"/></g>`;
const babyHands = (p) => `<ellipse cx="${f(p[0] - 14)}" cy="${f(p[1] + 8)}" rx="16" ry="13" fill="${M.skinBaby.base}" stroke="${OUT}" stroke-width="3"/><ellipse cx="${f(p[0] + 14)}" cy="${f(p[1] + 10)}" rx="16" ry="13" fill="${M.skinBaby.base}" stroke="${OUT}" stroke-width="3"/>`;
const INLEFT = { fwd: 0.85, out: 1.05, elbow: 0.35 };   // left arm out over the rail, into the crib on the screen-left
const CRA = { fwd: 0.55, out: 0.2, elbow: 1.2, inward: 0.8 };   // arms holding a baby against the chest
// the baby held in the arms: drawn over the forearms, with the two hands visible supporting it (no crossed arms behind it)
const inArms = (F, who, g, ex, look = [0, -0.5], extra = {}) => { const bx = (F.hL[0] + F.hR[0]) / 2, by = (F.hL[1] + F.hR[1]) / 2 + 43, sk = M[who.skin || 'skin'].base;
  return babyS(bx, by, 0.36, g, ex, look, extra) + `<ellipse cx="${f(bx - 44)}" cy="${f(by - 2)}" rx="15" ry="11" fill="${sk}" stroke="${OUT}" stroke-width="3" transform="rotate(-60 ${f(bx - 44)} ${f(by - 2)})"/><ellipse cx="${f(bx + 34)}" cy="${f(by + 26)}" rx="16" ry="11" fill="${sk}" stroke="${OUT}" stroke-width="3" transform="rotate(-15 ${f(bx + 34)} ${f(by + 26)})"/>`; };
// a front baby carrier (marsupio): straps over both shoulders, a padded pouch holding the baby against the chest;
// the adult's arms stay free (no arms hidden behind the baby)
const inCarrier = (F, g, ex, look = [0, -0.5], extra = {}, col = '#3a6a8a') => { const r = F.headR, hx = F.head[0], hy = F.head[1], by = hy + r * 2.6;
  const shL = [hx - r * 0.95, hy + r * 1.25], shR = [hx + r * 0.95, hy + r * 1.25], pw = r * 0.95, pt = by + r * 0.1, pb = by + r * 1.55;
  const strap = (a, b) => `<path d="M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])}" stroke="${OUT}" stroke-width="${f(r * 0.3)}" stroke-linecap="round"/><path d="M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])}" stroke="${col}" stroke-width="${f(r * 0.22)}" stroke-linecap="round"/>`;
  return strap(shL, [hx - pw * 0.9, pt + r * 0.1]) + strap(shR, [hx + pw * 0.9, pt + r * 0.1]) + babyS(hx, by + r * 0.55, 0.36, g, ex, look, extra)
    + `<path d="M ${f(hx - pw)} ${f(pt)} Q ${f(hx)} ${f(pt + r * 0.35)} ${f(hx + pw)} ${f(pt)} L ${f(hx + pw * 0.92)} ${f(pb - r * 0.25)} Q ${f(hx)} ${f(pb + r * 0.2)} ${f(hx - pw * 0.92)} ${f(pb - r * 0.25)} Z" fill="${col}" stroke="${OUT}" stroke-width="3"/>`
    + `<path d="M ${f(hx - pw * 0.8)} ${f(pt + r * 0.2)} Q ${f(hx)} ${f(pt + r * 0.5)} ${f(hx + pw * 0.8)} ${f(pt + r * 0.2)}" stroke="#ffffff" stroke-width="3" fill="none" opacity=".35"/><rect x="${f(hx - r * 0.18)}" y="${f(pt + r * 0.55)}" width="${f(r * 0.36)}" height="${f(r * 0.22)}" rx="4" fill="#d8b060" stroke="${OUT}" stroke-width="2"/>`; };
const ONLAP = { fwd: 0.6, out: 0.1, elbow: 1.75, inward: 1.0 };   // forearm across the lap, holding the baby
const REACHIN = { fwd: 0.95, out: 0.05, elbow: 0.55, inward: 1.15 }; // right arm over the rail, into the crib on the screen-left
// a partition wall with a doorway (front plane), for "through the wall"
const partition = (x0, x1, top = 260) => `<rect x="${x0 - 260}" y="-400" width="260" height="1600" fill="#c8b48e" stroke="${OUT}" stroke-width="4"/><rect x="${x1}" y="-400" width="1400" height="1600" fill="#c8b48e" stroke="${OUT}" stroke-width="4"/><rect x="${x0 - 260}" y="-400" width="${x1 - x0 + 1700}" height="${top + 400}" fill="#c8b48e" stroke="${OUT}" stroke-width="4"/><rect x="${x0 - 14}" y="${top}" width="14" height="${1200 - top}" fill="${M.trim.base}"/><rect x="${x1}" y="${top}" width="14" height="${1200 - top}" fill="${M.trim.base}"/>`;

// ---------- II · The Whistle ----------
function ch2(g) {
  if (g < L.youKnow) { const S = W.flat(g, 0.35); return compose(S, cam([[L.c2, C_(1.2, 1.3, 760, 700, 560, 560)]], g), babyS(960, 960, 0.8, g, 'shock', [-0.8, -0.2]), { front: S.cribFront }) + cueLayer(g, [{ t: L.c2 + 0.3, d: 1.3, kind: 'clock', side: 'right', h: 6, m: 0, scale: 0.9 }, { t: L.twoNotes - 0.2, d: 2.2, kind: 'whistle', side: 'center', notes: 2, scale: 1.2 }]) + vig(0.55); }
  if (g < L.kneels) { const S = W.porch(g); // memory: the porch, young Nora runs home to the whistle
    const nx = T(g, [[0, 1700], [L.porch + 0.4, 900, 2.4]], sm), nw = walk(g, [[0, 1700], [L.porch + 0.4, 900, 2.4]]);
    const Wf = figure(560, 690, 0.8, { ...live(g, 2), ex: 'smile', arm3: [R0, { fwd: 0.9, out: 0.1, elbow: 2.3, inward: 1.0 }], look: [0.8, 0] }, C.WALTER), Nf = figure(nx, 905, 0.7, { ...live(g, 7), ex: 'grin', arm3: [{ fwd: 0.5 * Math.sin(g * 12), out: 0.1, elbow: 1.1 }, { fwd: -0.5 * Math.sin(g * 12), out: 0.1, elbow: 1.1 }], lift: nw.walk.lift.map((v) => v * 1.4), bob: nw.walk.bob, look: [-0.8, -0.2] }, C.NORA_KID);
    return compose(S, cam([[L.youKnow, C_(1.1, 1.2, 900, 860, 600, 600)]], g), Wf.svg + Nf.svg) + sepia + chip('MEMORY') + cueLayer(g, [{ t: L.third, d: 2.6, kind: 'whistle', side: 'topRight', notes: 3, scale: 0.9 }]) + vig(0.6); }
  if (g < L.midnight) { const S = W.flat(g, 0.2, {});
    // Dad walks in, KNEELS beside the crib, reaches in with both hands
    const WK = [[0, 1560], [L.kneels, 1330, 0.7]], down = g > L.kneels + 0.75, wx = T(g, WK, sm), ww = walk(g, WK);
    const INL = { fwd: 0.85, out: 1.05, elbow: 0.35 }, INR = { fwd: 0.95, out: 0.05, elbow: 0.55, inward: 1.15 };   // both hands over the rail, into the crib (screen-left)
    const Wf = figure(wx, 905, 0.86, { ...P_('walter', g, 2, { ex: 'smile', stance: down ? 'kneel' : '', arm3: A(g, [[0, [R0, R0]], [L.kneels + 0.9, [INL, INR], 0.6]]), ...G(g, [[0, [-0.7, 0.2]], [L.kneels + 0.9, [-0.7, 0.5]]], 2), lift: down ? [0, 0] : ww.walk.lift, bob: down ? 0 : ww.walk.bob, squash: down && g < L.kneels + 1.05 ? 0.05 : 0 }) }, C.WALTER);
    const c = cam([[L.kneels, C_(1.2, 1.25, 1120, 1120, 640, 640)], [L.hands, C_(2.0, 2.1, 1120, 1120, 700, 700)], [L.hate, C_(2.5, 2.7, 960, 960, 840, 840)], [L.shelf, C_(2.6, 2.8, 960, 960, 840, 840)]], g);
    return compose(S, c, Wf.svg + babyS(960, 960, 0.8, g, g > L.hate ? 'angry' : 'worried', [0.6, -0.3]), { front: S.cribFront }) + cueLayer(g, [{ t: L.hate + 1.2, d: 2.0, kind: 'photo', side: 'right', svg: `<g transform="translate(0 10) scale(0.8)">${figure(0, 140, 0.55, { ex: 'worried', crouch: 0.4 }, C.NORA).svg}</g>`, stamp: 'NOT HERE', tint: 0.4, scale: 0.85 }, { t: L.shelf + 0.3, d: L.itsYou - L.shelf + 1.6, kind: 'photo', side: 'center', svg: W.gradPhoto, stamp: 'NORA', scale: 1.2 }]) + vig(0.5); }
  // midnight: you, in the crib, hear them THROUGH THE WALL: they sit at the kitchen table beyond a doorway
  const S = W.flat(g, 1);
  const Wf = figure(1420, 905, 0.86, { ...P_('walter', g, 2, { ex: 'worried', stance: 'sitChair', arm3: A(g, [[0, [Q.hold, Q.hold]], [L.heart, [Q.face, Q.hold], 0.6], [L.elevenPills + 1.5, [Q.hold, Q.hold], 0.6]]), look: [0.7, 0] }) }, C.WALTER);
  const Cf = figure(1640, 905, 0.86, { ...P_('camille', g, 5, { ex: 'worried', stance: 'sitChair', arm3: [Q.hold, Q.hold], look: [-0.7, 0] }) }, C.CAMILLE);
  const c = cam([[L.midnight, C_(1.15, 1.2, 1180, 1200, 600, 600)], [L.heart, C_(1.6, 1.7, 1530, 1530, 580, 580)], [L.maybe, C_(2.5, 2.7, 960, 960, 840, 840)]], g);
  return compose(S, c, Wf.svg + Cf.svg + `` + W.table(1240, 1700) + babyS(960, 960, 0.8, g, g > L.maybe ? 'focus' : 'worried', [0.8, -0.2]), { front: S.cribFront + partition(1290, 1790) }) + cueLayer(g, [{ t: L.midnight + 0.1, d: 1.2, kind: 'clock', side: 'topLeft', h: 12, m: 0, scale: 0.7 }, { t: L.heart + 0.3, d: 1.6, kind: 'object', side: 'topLeft', svg: ICON.heartbeat, scale: 0.8 }, { t: L.elevenPills, d: 1.8, kind: 'card', side: 'center', svg: ICON.pills, title: '11 PILLS A DAY', scale: 1.1 }]) + vig(0.6); }

// ---------- III · Crane ----------
function ch3(g) { const S = W.flat(g, g > L.curtain ? 0.6 : 0, { curtain: sm((g - L.curtain - 0.6) / 1.2) });
  // the door (x 0-200) opens on the knock; Crane steps in holding a YELLOW BAG and a PHONE (seen from the back),
  // walks BEHIND the crib and photographs the baby over the rail, then puts the bag on the table and leaves
  const CK = [[0, 100], [L.c3 + 0.7, 330, 1.0], [L.sixPhotos - 0.7, 880, 0.9], [L.yellowBag - 0.3, 1450, 1.2], [L.calendarRed + 1.0, 100, 2.2]];
  const inside = g > L.c3 + 0.6 && g < L.calendarRed + 3.2, crx = T(g, CK, sm), crw = walk(g, CK);
  const PHOTO = { fwd: 0.75, out: 0.02, elbow: 0.55, inward: 0.75 }, PLACE = { fwd: 0.85, out: 0.08, elbow: 0.2 };
  const Crf = figure(crx, 905, 0.88, P_('crane', g, 9, { ex: 'smug', arm3: A(g, [[0, [Q.hold, Q.hold]], [L.sixPhotos - 0.2, [Q.hold, PHOTO], 0.4], [L.bringPen - 0.1, [Q.hold, Q.beat], 0.4], [L.bringPen + 1.6, [Q.hold, Q.hold], 0.4], [L.yellowBag + 0.2, [PLACE, Q.hold], 0.5], [L.yellowBag + 1.2, [R0, Q.hold], 0.5]]), ...G(g, [[0, [0.8, 0.1]], [L.sixPhotos - 0.3, [-0.1, 0.7]], [L.bringPen, [-0.7, 0]]], 9), lift: crw.walk.lift, bob: crw.walk.bob }), C.CRANE);
  const bagOnTable = g > L.yellowBag + 0.65, shooting = g > L.sixPhotos - 0.1 && g < L.bringPen - 0.1;
  const props = (bagOnTable ? '' : handBag([Crf.hL[0], Crf.hL[1] + 6], 1)) + phoneBack(shooting ? [Crf.hR[0] - 6, Crf.hR[1] + 10] : Crf.hR, shooting ? 75 : 0, shooting ? 1.15 : 1, shooting);
  const sit = g > L.sitsFloor + 0.3, cmx = T(g, [[0, 520], [L.sitsFloor - 0.2, 470, 0.5], [L.curtain + 0.1, 1560, 1.8]], sm), cmw = walk(g, [[0, 640], [L.curtain + 0.1, 1560, 1.8]]);
  const standUp = g > L.curtain;
  const Cf = figure(cmx, 905, 0.86, { ...P_('camille', g, 5, { ex: sit ? 'worried' : 'shock', stance: sit && !standUp ? 'sitFloor' : '', arm3: standUp ? A(g, [[0, [R0, R0]], [L.curtain + 1.6, [Q.reachUp, Q.reachUp], 0.4]]) : sit ? A(g, [[0, [Q.hold, Q.hold]], [L.waltersIdea, [Q.face, Q.hold], 0.6]]) : [R0, R0], look: sit && !standUp ? [0.2, 0.4] : standUp ? [0.2, -0.6] : [-0.8, 0], lift: standUp ? cmw.walk.lift : [0, 0], bob: standUp ? cmw.walk.bob : 0 }) }, C.CAMILLE);
  const doorOpen = g > L.c3 + 0.3 && g < L.sitsFloor + 0.2 ? `<rect x="0" y="280" width="200" height="430" fill="#3a2e28"/><path d="M 200 280 L 250 300 L 250 690 L 200 710 Z" fill="#8a6a4e" stroke="${OUT}" stroke-width="3"/>` : '';
  const c = cam([[L.c3, C_(1.25, 1.3, 420, 450, 560, 560)], [L.lovely, C_(1.8, 1.9, 420, 440, 480, 480)], [L.sixPhotos - 0.7, C_(1.35, 1.4, 820, 860, 560, 560)], [L.yellowBag - 0.3, C_(1.25, 1.3, 1200, 1260, 580, 580)], [L.sitsFloor, C_(1.7, 1.8, 560, 560, 700, 700)], [L.waltersIdea, C_(2.5, 2.7, 960, 960, 840, 840)], [L.curtain, C_(1.1, 1.15, 1250, 1350, 540, 540)], [L.scream, C_(2.4, 2.6, 960, 960, 840, 840)]], g);
  const scream = g > L.scream + 0.3 && g < L.scream + 3;
  const cues = [{ t: L.c3 + 0.2, d: 1.2, kind: 'clock', side: 'topRight', h: 9, m: 0, scale: 0.7 }, { t: L.sixPhotos + 0.3, d: 1.9, kind: 'counter', side: 'topRight', label: 'PHOTOS: ', n: 6, scale: 0.9 },
    { t: L.insideRattle, d: 0.9, kind: 'object', side: 'center', svg: ICON.rattle, scale: 1.1 }, { t: L.calendarRed, d: 2.0, kind: 'calendar', side: 'center', title: 'SATURDAY', mark: 'SAT', note: 'SIGN', scale: 1.4 },
    { t: L.waltersIdea + 1.2, d: 2.2, kind: 'counter', side: 'topRight', label: 'PHOTOS OF YOU: ', n: 6, scale: 0.8 }, { t: L.scream + 2.4, d: 1.6, kind: 'phone', side: 'right', title: 'WALTER', call: true, scale: 0.8 }];
  return compose(S, { ...c, sx: c.sx + (scream ? Math.sin(g * 50) * 3 : 0) }, doorOpen + (inside || g < L.c3 + 0.6 && g > L.c3 + 0.3 ? Crf.svg + props : '') + (bagOnTable ? handBag([1480, 682], 1) : '') + Cf.svg + babyS(960, 960, 0.8, g, scream ? 'shock' : 'angry', [-0.7, -0.2]), { front: S.cribFront }) + flashes(g, L.sixPhotos + 0.2, 6, 0.28) + tagAt(c, Crf, 'CRANE', 'THE PARTNER', g, L.lovely - 0.4, L.sixPhotos) + (scream ? big('WAAAH!', g, L.scream + 0.3, 200, 110) : '') + cueLayer(g, cues) + vig(0.5); }

// ---------- IV · The Bakery ----------
function ch4(g) { const S = W.bakery(g);
  const Cf = figure(T(g, [[0, 760]]), 905, 0.86, P_('camille', g, 5, { ex: g > L.finger ? 'shock' : 'focus', arm3: [R0, R0], ...G(g, [[0, [0.4, 0.5]], [L.greenCoat, [0.9, 0]]], 5) }), C.CAMILLE);
  // Joan walks in, comes CLOSE when the baby reaches for her finger, then leaves (receipt on the counter)
  const JK = [[0, 2100], [L.greenCoat, 1220, 1.8], [L.eyes + 0.6, 1010, 1.2], [L.silly + 0.6, 2200, 2.4]];
  const jx = T(g, JK, sm), jw = walk(g, JK);
  const FINGER = { fwd: 1.05, out: 0.42, elbow: 0.3 };
  const Jf = figure(jx, 905, 0.86, P_('joan', g, 6, { ex: g > L.silly ? 'smile' : g > L.eyes ? 'worried' : 'neutral', arm3: A(g, [[0, [R0, R0]], [L.finger - 0.2, [FINGER, R0], 0.6], [L.silly - 0.2, [R0, R0], 0.6], [L.receipt, [R0, Q.reach], 0.4], [L.receipt + 1.2, [R0, R0], 0.4]]), ...G(g, [[0, [-0.8, 0.2]], [L.eyes, [-0.7, 0.4]]], 6), lift: jw.walk.lift, bob: jw.walk.bob }), C.JOAN);
  const tx = T(g, [[0, 2200], [L.theo, 1500, 1.6]], sm), Tf = g > L.theo - 0.2 ? figure(tx, 905, 0.88, P_('theo', g, 8, { ex: 'neutral', arm3: [Q.hold, Q.hold], look: [-0.9, 0.1], lift: walk(g, [[0, 2200], [L.theo, 1500, 1.6]]).walk.lift }), C.THEO) : null;
  const grip = g > L.grab - 0.2 && g < L.silly - 0.2 ? babyHands(Jf.hL) : '';
  const receiptOnCounter = g > L.receipt + 0.8 ? `<g transform="translate(1150 548) rotate(-6)"><rect x="-26" y="-36" width="52" height="72" fill="#fbf8f0" stroke="${OUT}" stroke-width="2"/><text x="0" y="12" text-anchor="middle" font-family="DejaVu Sans" font-style="oblique" font-size="11" fill="#1e3a8a">555-0142</text></g>` : '';
  const c = cam([[L.c4, C_(1.1, 1.15, 960, 960, 560, 560)], [L.sling, C_(1.7, 1.8, 760, 780, 520, 520)], [L.greenCoat, C_(1.2, 1.25, 1000, 1050, 560, 560)], [L.scarf, C_(2.6, 2.8, 1220, 1220, 440, 440)], [L.eyes, C_(1.9, 2.0, 1020, 960, 500, 500)], [L.finger, C_(2.5, 2.7, 860, 860, 560, 560)], [L.loaves, C_(1.15, 1.2, 960, 960, 600, 600)], [L.receipt, C_(1.5, 1.6, 1150, 1150, 560, 560)], [L.theo, C_(1.4, 1.5, 1300, 1400, 540, 540)]], g);
  const cues = [{ t: L.y1998, d: 1.6, kind: 'building', side: 'right', label: 'Nº7 · SINCE 1998', cross: false, scale: 0.8 }, { t: L.fiveAM, d: 1.2, kind: 'clock', side: 'topRight', h: 5, m: 0, scale: 0.75 }, { t: L.itsJoan + 0.2, d: 1.4, kind: 'object', side: 'topLeft', svg: ICON.heartbeat, scale: 0.7 },
    { t: L.loaves, d: 1.8, kind: 'counter', side: 'topRight', label: 'LOAVES: ', n: 30, scale: 0.9 }, { t: L.receipt + 0.4, d: 2.2, kind: 'receipt', side: 'right', number: '555-0142', note: 'anything. — J.', scale: 0.85 }];
  return compose(S, c, Cf.svg + inCarrier(Cf, g, g > L.itsJoan ? 'shock' : 'focus', [0.9, -0.2]) + Jf.svg + scarfOn(Jf) + grip + receiptOnCounter + (Tf ? Tf.svg + W.ICON.bread.replace('<g>', `<g transform="translate(${f(Tf.hL[0] + 30)} ${f(Tf.hL[1] - 10)}) scale(0.25)">`) : '')) + tagAt(c, Jf, 'JOAN', 'YOUR MOTHER', g, L.itsJoan, L.thinner + 1) + (Tf ? tagAt(c, Tf, 'THEO · 22', 'YOUR BROTHER', g, L.theo + 0.8, L.theo + 4) : '') + cueLayer(g, cues) + vig(0.45); }

// ---------- V · The Truth About Camille ----------
function ch5(g) { const S = W.flat(g, 1, { receipt: 1, noTable: 1 });
  // Camille sits AT the table, using the laptop in front of her (we see the lid's back); you sit on the table beside it,
  // her arm around you; your foot kicks the lid shut
  const HUG = { fwd: 0.75, out: 0.55, elbow: 1.25 }, TYPE = { fwd: 0.95, out: 0.05, elbow: 1.0, inward: 0.25 };
  const Cf = figure(1470, 905, 0.86, { ...P_('camille', g, 5, { ex: g > L.planned ? 'angry' : 'focus', stance: 'sitChair', arm3: A(g, [[0, [HUG, TYPE]], [L.planned + 2, [HUG, Q.face], 0.6], [L.realSecret, [HUG, TYPE], 0.6], [L.kick + 0.6, [HUG, R0], 0.5]]), look: g > L.fridge ? [0.9, -0.2] : g > L.kick ? [-0.6, 0.3] : [0.1, 0.75] }) }, C.CAMILLE);
  const kick = clamp((g - L.kick) / 0.3), shut = sm((g - L.kick - 0.1) / 0.3);
  // the laptop: base on the table, lid rising toward us (its back, with a logo); shutting = the lid folds down
  const lh = 92 * (1 - shut), lap = `<g transform="translate(1520 700)"><rect x="-110" y="-10" width="220" height="12" rx="3" fill="#9aa0a8" stroke="${OUT}" stroke-width="3"/>${lh > 4 ? `<path d="M -104 -6 L 104 -6 L 98 ${f(-6 - lh)} L -98 ${f(-6 - lh)} Z" fill="#b8bcc4" stroke="${OUT}" stroke-width="3"/><circle cx="0" cy="${f(-6 - lh / 2)}" r="${f(10 * (1 - shut))}" fill="#e8ecf0"/>` : ''}<rect x="-104" y="${f(-6 - lh)}" width="208" height="${f(lh)}" fill="#a8d8f8" opacity="${f(0.12 * (1 - shut))}"/></g>`;
  const glow = shut < 0.9 ? `<ellipse cx="1470" cy="${f(Cf.head[1] + 20)}" rx="90" ry="70" fill="#a8d8f8" opacity="${f(0.16 * (1 - shut))}"/>` : '';
  const B = babyS(1330, 690, 0.36, g, g > L.kick ? 'angry' : 'focus', [0.7, 0.2]) + (g > L.kick - 0.1 && g < L.kick + 0.9 ? babyFoot(1350, 676, kick) : '');
  const c = cam([[L.c5, C_(1.5, 1.6, 1420, 1440, 600, 600)], [L.emailFound, C_(2.0, 2.1, 1470, 1470, 590, 590)], [L.trap, C_(1.8, 1.9, 1420, 1420, 600, 600)], [L.kick, C_(2.4, 2.5, 1430, 1430, 640, 640)], [L.fridge, C_(2.6, 3.0, 1810, 1810, 440, 440)], [L.noDial, C_(1.8, 1.9, 1480, 1480, 560, 560)]], g);
  const cues = [{ t: L.emailFound + 0.3, d: 2.4, kind: 'email', side: 'center', from: 'S. Crane', subject: 'Your new job — night shift', body: ['Start Monday, Vance Bakery Nº7.', 'Nights, with Walter.', '— S. Crane'], scale: 1.25 }, { t: L.booked, d: 2.0, kind: 'calendar', side: 'center', title: 'NIGHT SHIFTS · 2 YEARS', mark: '', rows: 3, strike: 0, scale: 1.2 },
    { t: L.trap + 0.2, d: 1.8, kind: 'burst', side: 'center', svg: `<text x="0" y="40" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="150" fill="#fff" stroke="${OUT}" stroke-width="14" paint-order="stroke">A TRAP</text>`, scale: 1 },
    { t: L.silence, d: 1.6, kind: 'card', side: 'center', svg: ICON.camera, title: 'NOT PHOTOS · SILENCE', scale: 1.1 }];
  return compose(S, c, Cf.svg + glow + W.table(1240, 1700) + lap + B, { front: S.cribFront }) + cueLayer(g, cues) + vig(0.55); }

// ---------- VI · The Choice ----------
function ch6(g) {
  if (g > L.bounces - 0.3 && g < L.ninety) { const S = W.stairs(g), k = clamp((g - L.bounces + 0.3) / 2.2), step = Math.floor(k * 8);
    const px = 1500 - k * 1250, py = 905 - (8 - step) * 70 + 20 - 40 * Math.abs(Math.sin(k * 8 * Math.PI));
    const Wf = g > L.swears ? figure(lerp(1600, 700, sm((g - L.swears) / 1.6)), 905 - 140, 0.86, { ...live(g, 2), ex: 'angry', arm3: [{ fwd: 0.5 * Math.sin(g * 12), out: 0.1, elbow: 1 }, { fwd: -0.5 * Math.sin(g * 12), out: 0.1, elbow: 1 }], lift: [0.3 * Math.max(0, Math.sin(g * 12)), 0.3 * Math.max(0, -Math.sin(g * 12))] }, C.WALTER_SUIT) : null;
    return compose(S, cam([[L.bounces - 0.3, C_(1.2, 1.3, 900, 700, 600, 700)]], g), handPen([px, py], k * 900, 1.3) + (Wf ? Wf.svg : '')) + vig(0.6); }
  const S = W.flat(g, 1, { receipt: g < L.dials + 0.4 ? 1 : 0, noTable: 1 });
  // Walter WALKS IN (suit pressed), SITS at the table, SETS THE PEN beside the contract; Camille sits with you on her lap, PHONE in hand
  const away = g > L.swears - 0.4 && g < L.hangsUp + 0.4;
  const WK = [[0, 120], [L.c6 + 0.4, 1380, 2.6], [L.hangsUp + 0.4, 160, 0.01], [L.hangsUp + 0.5, 1380, 1.6]], wx = T(g, WK, sm), ww = walk(g, WK);
  const seated = (g > L.c6 + 3.2 && g < L.swears - 0.4) || g > L.hangsUp + 2.2;
  const SETPEN = { fwd: 1.0, out: 0.1, elbow: 0.35, inward: 0.15 };
  const Wf = figure(wx, 905, 0.86, { ...P_('walter', g, 2, { ex: g > L.iKnew ? 'worried' : 'neutral', stance: seated ? 'sitChair' : '', arm3: A(g, [[0, [R0, R0]], [L.contract, [R0, SETPEN], 0.5], [L.contract + 1.2, [Q.hold, Q.hold], 0.5], [L.ifSign + 0.6, [Q.hold, Q.beat], 0.4], [L.iKnew, [Q.face, Q.hold], 0.8], [L.twoChoices, [Q.hold, Q.hold], 0.6], [L.swears - 0.6, [R0, R0], 0.3], [L.hangsUp + 2.2, [Q.hold, Q.hold], 0.5]]), look: [0.8, 0], lift: seated ? [0, 0] : ww.walk.lift, bob: seated ? 0 : ww.walk.bob }) }, C.WALTER_SUIT);
  const stood = g > L.ninety, cmx = stood ? T(g, [[0, 1620], [L.ninety + 0.3, 1800, 0.9]], sm) : 1620;
  const Cf = figure(cmx, 905, 0.86, { ...P_('camille', g, 5, { ex: g > L.youKnew ? 'angry' : 'worried', stance: stood ? '' : 'sitChair', arm3: stood ? A(g, [[0, [R0, R0]], [L.dials - 0.2, [R0, Q.reachUp], 0.4], [L.call - 0.4, [R0, Q.phone], 0.4]]) : A(g, [[0, [ONLAP, ONLAP]], [L.phoneHold - 0.2, [ONLAP, Q.phone], 0.5]]), look: stood ? [0.7, -0.2] : [-0.8, 0] }) }, C.CAMILLE);
  const lapBaby = !stood ? babyS(Cf.hL[0] + 20, Cf.hL[1] + 10, 0.36, g, g > L.hook ? 'smug' : 'focus', [-0.7, -0.2]) : babyS(960, 960, 0.8, g, 'focus', [0.9, -0.3]);
  const camPhone = (stood && g > L.call - 0.3) || (!stood && g > L.phoneHold - 0.1) ? handPhone(Cf.hR, 1, 0, 1.1) : '';
  // the pen: in Walter's hand -> on the table -> kicked off the edge -> gone (back in his hand when he returns)
  const penX = g < L.contract + 0.5 ? null : g < L.hook ? 1440 : lerp(1440, 1680, clamp((g - L.hook - 0.4) / 0.5)), penY = g < L.hook + 0.9 ? 692 : 692 + 400 * Math.pow(clamp((g - L.hook - 0.9) / 0.5), 2);
  const pen = g < L.contract + 0.5 && g > L.c6 + 1 ? handPen(Wf.hR) : penX !== null && g < L.bounces ? handPen([penX, penY], -8 + (g > L.hook + 0.4 ? (g - L.hook) * 600 : 0)) : g > L.hangsUp + 0.5 ? (seated ? handPen([1440, 692], -8) : handPen(Wf.hR)) : '';
  const foot = g > L.hook && g < L.hook + 1.0 ? babyFoot(Cf.hL[0] - 40, Cf.hL[1] + 10, clamp((g - L.hook) / 0.4)) : '';
  const table = W.table(1240, 1700) + `<rect x="1300" y="676" width="120" height="24" fill="#f4ecd8" stroke="${OUT}" stroke-width="2"/>`;
  const c = cam([[L.c6, C_(1.2, 1.25, 900, 1300, 600, 600)], [L.contract, C_(1.7, 1.8, 1420, 1420, 640, 640)], [L.ifSign, C_(2.2, 2.3, 1380, 1380, 520, 520)], [L.wholeLife, C_(2.2, 2.3, 1620, 1620, 540, 540)], [L.phoneHold, C_(2.4, 2.5, 1680, 1680, 620, 620)], [L.iKnew, C_(2.3, 2.5, 1380, 1380, 520, 520)], [L.twoChoices, C_(1.3, 1.35, 1500, 1500, 600, 600)], [L.realize, C_(2.4, 2.6, 1380, 1380, 520, 520)], [L.lap, C_(2.2, 2.3, 1560, 1560, 680, 680)], [L.hook, C_(2.6, 2.7, 1560, 1580, 720, 720)], [L.ninety, C_(1.35, 1.4, 1550, 1700, 560, 520)], [L.hangsUp, C_(1.1, 1.15, 900, 1200, 580, 580)]], g);
  const cues = [{ t: L.contract + 0.6, d: 1.6, kind: 'doc', side: 'topRight', title: 'TRANSFER OF SHARES', sig: false, scale: 0.6 }, { t: L.twoChoices + 0.4, d: 3.2, kind: 'card', side: 'left', svg: `<text x="0" y="20" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="70" fill="#2e221c">SIGN</text>`, title: 'SECRET FOREVER', col: '#5a6a8a', scale: 0.8 },
    { t: L.twoChoices + 1.6, d: 2.2, kind: 'card', side: 'right', svg: `<text x="0" y="20" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="70" fill="#2e221c">TELL</text>`, title: "MOM'S HEART", scale: 0.8 },
    { t: L.ninety + 0.2, d: 1.8, kind: 'counter', side: 'topLeft', label: 'SECONDS: ', n: 90, scale: 0.9 }, { t: L.call - 0.2, d: 2.6, kind: 'phone', side: 'left', title: 'JOAN', call: true, scale: 0.8 }];
  return compose(S, c, (away ? '' : Wf.svg) + table + Cf.svg + lapBaby + foot + camPhone + pen, { front: S.cribFront }) + (g > L.protecting && g < L.lap ? big('HE\'S PROTECTING HIMSELF', g, L.protecting + 0.6, 200, 60) : '') + cueLayer(g, cues) + vig(0.5); }

// ---------- VII · Saturday ----------
function ch7(g) { const S = W.office(g);
  const enter = g > L.doorOpens;
  // Walter and Crane SIT at the long table; Walter holds the PEN; he STANDS so fast the chair falls; he DROPS the pen
  const up = g > L.stands, kChair = sm((g - L.stands) / 0.35);
  const Wf = figure(900, 905, 0.88, { ...P_('walter', g, 2, { ex: g > L.dropsPen ? 'shock' : up ? 'worried' : 'neutral', stance: up ? '' : 'sitChair', arm3: A(g, [[0, [Q.hold, { fwd: 0.85, out: 0.1, elbow: 0.7, inward: 0.25 }]], [L.whistles7 - 0.3, [Q.hold, { fwd: 0.6, out: 0.05, elbow: 2.3, inward: 1.1 }], 0.5], [L.dropsPen, [Q.open, Q.open], 0.4]]), ...G(g, [[0, [0.6, 0.3]], [L.doorOpens + 0.4, [0.9, 0]], [L.answer + 0.2, [0.9, 0.1]]], 2) }), squash: up && g < L.stands + 0.3 ? -0.05 : 0 }, C.WALTER_SUIT);
  const Crf = figure(640, 905, 0.88, { ...P_('crane', g, 9, { ex: g > L.doorOpens + 1 ? 'angry' : 'smug', stance: 'sitChair', arm3: A(g, [[0, [Q.hold, Q.hold]], [L.folder, [Q.hold, { fwd: 1.2, out: -0.1, elbow: 0.3, inward: 0.3 }], 0.5], [L.folder + 1.2, [Q.hold, Q.hold], 0.5], [L.private, [Q.hold, Q.beat], 0.4]]), look: [0.8, 0] }) }, C.CRANE);
  const cx = T(g, [[0, 2300], [L.doorOpens, 1400, 1.4]], sm), jx = T(g, [[0, 2500], [L.doorOpens + 0.6, 1660, 1.6]], sm);
  const HEAD = { fwd: 0.95, out: 0.05, elbow: 1.9, inward: 1.0 };
  const Cf = enter ? figure(cx, 905, 0.86, P_('camille', g, 5, { ex: 'focus', arm3: A(g, [[0, [R0, R0]], [L.headHand, [R0, HEAD], 0.5], [L.tellHer + 1.4, [R0, R0], 0.6]]), look: [-0.8, 0] }), C.CAMILLE) : null;
  const STRAP = { fwd: 0.15, out: 0.08, elbow: 1.0, inward: 0.3 };
  const Jf = enter ? figure(jx, 905, 0.86, P_('joan', g, 6, { ex: g > L.learn ? 'shock' : 'worried', arm3: A(g, [[0, [STRAP, Q.hold]], [L.strap, [{ fwd: 0.3, out: 0.06, elbow: 1.9, inward: 0.9 }, Q.hold], 0.4], [L.nothing, [STRAP, Q.hold], 0.5]]), look: [-0.9, 0], wrist: [g > L.strap && g < L.whistles7 ? 0.09 * Math.sin(g * 40) : 0, 0] }), C.JOAN) : null;
  // the folder slides across the table to Joan's end; the pen is in Walter's hand, then falls
  const folderX = g < L.folder ? null : lerp(700, 1450, sm((g - L.folder - 0.3) / 0.8));
  const folderSvg = folderX ? `<g transform="translate(${f(folderX)} 672)"><rect x="-70" y="-14" width="140" height="22" rx="4" fill="#d8b878" stroke="${OUT}" stroke-width="3"/><path d="M -70 -14 L -70 -22 L -20 -22 L -12 -14 Z" fill="#c8a868" stroke="${OUT}" stroke-width="3"/></g>` : '';
  const penSvg = g < L.dropsPen ? handPen(Wf.hR) : handPen([Wf.hR[0] + 20, Math.min(900, Wf.hR[1] + 900 * Math.pow(clamp((g - L.dropsPen) / 0.45), 2))], (g - L.dropsPen) * 500);
  const head = Cf ? inCarrier(Cf, g, g > L.answer ? 'smug' : 'focus', [-0.8, -0.2], g > L.answer && g < L.answer + 1 ? { mouth: 'o' } : {}) : '';
  const c = cam([[L.c7, C_(1.2, 1.25, 760, 800, 600, 600)], [L.doorOpens, C_(1.0, 1.05, 1150, 1200, 560, 560)], [L.walterQ, C_(2.3, 2.4, 1660, 1660, 470, 470)], [L.stands, C_(1.6, 1.7, 900, 900, 560, 560)], [L.folder, C_(1.4, 1.5, 1050, 1150, 600, 600)],
    [L.doesntOpen, C_(1.8, 1.9, 1520, 1560, 560, 560)], [L.husband, C_(2.3, 2.4, 1660, 1660, 470, 470)], [L.private, C_(2.1, 2.2, 640, 640, 560, 560)], [L.headHand, C_(2.4, 2.5, 1400, 1400, 520, 520)], [L.strap, C_(2.2, 2.3, 1640, 1640, 560, 560)], [L.nothing, C_(2.4, 2.6, 900, 900, 470, 470)], [L.answer, C_(2.8, 3.0, cx + 4, cx + 4, 530, 530)], [L.learn, C_(2.3, 2.4, 1660, 1660, 470, 470)], [L.dropsPen, C_(1.8, 1.9, 920, 920, 600, 600)]], g);
  const cues = [{ t: L.c7 + 0.2, d: 1.4, kind: 'clock', side: 'topRight', h: 12, m: 0, scale: 0.75 }, { t: L.photosEmails, d: 2.2, kind: 'folder', side: 'center', label: 'PHOTOS · EMAILS · DATES', scale: 1.15 },
    { t: L.whistles7 - 0.2, d: 2.0, kind: 'whistle', side: 'center', notes: 2, scale: 1.2 }, { t: L.answer + 0.3, d: 2.4, kind: 'whistle', side: 'center', notes: 3, scale: 1.2 }];
  return compose(S, c, (up ? fallenChair(900, 905, kChair) : '') + Crf.svg + Wf.svg + `<rect x="300" y="690" width="1320" height="30" rx="8" fill="#2a2e36" stroke="#1a1416" stroke-width="3"/><rect x="330" y="720" width="18" height="185" fill="#1a1e24"/><rect x="1572" y="720" width="18" height="185" fill="#1a1e24"/>` + folderSvg + penSvg + (Cf ? Cf.svg + head : '') + (Jf ? Jf.svg + shoulderBag(Jf, -1) : '')) + (enter ? tagAt(c, Jf, 'JOAN', 'SECRET KNOWN BY 4', g, L.doorOpens + 1.6, L.walterQ) : '') + cueLayer(g, cues) + vig(0.45); }

// ---------- VIII · Second Life ----------
function ch8(g) {
  if (g < L.movesOut) { const S = W.office(g);
    const Wf = figure(900, 905, 0.88, P_('walter', g, 2, { ex: 'worried', arm3: [Q.open, Q.open], look: [0.8, 0.2] }), C.WALTER_SUIT);
    const crx = T(g, [[0, 600], [L.votes + 1, -300, 2.6]], sm), Crf = figure(crx, 905, 0.88, { ...live(g, 9), ex: 'angry', arm3: [R0, Q.phone], look: [-0.8, 0], lift: walk(g, [[0, 600], [L.votes + 1, -300, 2.6]]).walk.lift }, C.CRANE);
    const Cf = figure(1400, 905, 0.86, P_('camille', g, 5, { ex: 'angry', arm3: A(g, [[0, [R0, R0]], [L.emailTable, [R0, { fwd: 1.1, out: -0.1, elbow: 0.4, inward: 0.3 }], 0.5], [L.emailTable + 2, [R0, R0], 0.6]]), look: [-0.9, 0] }), C.CAMILLE), Jf = figure(1660, 905, 0.86, P_('joan', g, 6, { ex: 'worried', arm3: [R0, R0], look: [-0.9, 0] }), C.JOAN);
    const email = g > L.emailTable + 0.5 ? `<g transform="translate(1200 674) rotate(-4)"><rect x="-60" y="-12" width="120" height="16" fill="#f4f6f8" stroke="${OUT}" stroke-width="2"/></g>` : '';
    const c = cam([[L.c8, C_(1.1, 1.15, 1000, 1050, 560, 560)], [L.emailTable, C_(1.6, 1.7, 1200, 1200, 560, 560)], [L.votes, C_(1.2, 1.2, 600, 300, 560, 560)], [L.noForgive, C_(2.3, 2.5, 1660, 1660, 470, 470)]], g);
    const cues = [{ t: L.emailTable + 0.4, d: 2.0, kind: 'email', side: 'topLeft', from: 'S. Crane', subject: 'Night shifts — W. Vance + C.', body: ['Book them together.', 'Two years. — S.C.'], scale: 0.75 }, { t: L.votes, d: 1.6, kind: 'calendar', side: 'right', title: 'BOARD VOTE', mark: 'MON', note: 'OUT', scale: 0.9 }];
    return compose(S, c, Crf.svg + Wf.svg + `<rect x="300" y="690" width="1320" height="30" rx="8" fill="#2a2e36" stroke="#1a1416" stroke-width="3"/><rect x="330" y="720" width="18" height="185" fill="#1a1e24"/><rect x="1572" y="720" width="18" height="185" fill="#1a1e24"/>` + email + Cf.svg + inCarrier(Cf, g, 'focus', [-0.8, -0.1]) + Jf.svg) + cueLayer(g, cues) + vig(0.45); }
  if (g < L.theo8) { // he MOVES OUT: Walter walks out of the house with a suitcase, Joan in the doorway behind
    const S = W.dining(g), wx = T(g, [[0, 900], [L.movesOut + 0.3, -300, 2.6]], sm), ww = walk(g, [[0, 900], [L.movesOut + 0.3, -300, 2.6]]);
    const Wf = figure(wx, 905, 0.86, { ...live(g, 2), ex: 'worried', arm3: [R0, { fwd: 0.1, out: 0.15, elbow: 0.1 }], look: [-0.8, 0.2], lift: ww.walk.lift, bob: ww.walk.bob }, C.WALTER_OLD);
    const Jf = figure(1350, 905, 0.86, { ...live(g, 6), ex: 'worried', arm3: [Q.crossed, Q.crossed], look: [-0.8, 0] }, C.JOAN);
    return compose(S, cam([[L.movesOut, C_(1.1, 1.15, 900, 700, 560, 560)]], g), Jf.svg + Wf.svg + suitcase([Wf.hR[0], Wf.hR[1] - 6])) + vig(0.5); }
  if (g < L.rented) { const S = W.flat(g, 0); const Tf = figure(1330, 905, 0.88, { ...live(g, 8), ex: 'smile', stance: 'kneel', arm3: A(g, [[0, [R0, R0]], [L.theo8 + 1.6, [INLEFT, R0], 0.6]]), look: [-0.7, 0.5] }, C.THEO);
    const c = cam([[L.theo8, C_(1.4, 1.5, 1150, 1150, 660, 660)]], g);
    return compose(S, c, Tf.svg + babyS(960, 960, 0.8, g, 'smile', [0.8, -0.2]) + (g > L.theo8 + 2.4 ? babyHands([Tf.hL[0] + 10, Tf.hL[1]]) : ''), { front: S.cribFront }) + cueLayer(g, [{ t: L.keeps, d: 1.6, kind: 'card', side: 'left', svg: `<path d="M -120 40 L 0 -60 L 120 40 L 120 140 L -120 140 Z" fill="#e8d8b8" stroke="#2e221c" stroke-width="6"/>`, title: 'JOAN: HOUSE + SHARES', scale: 0.8 }, { t: L.keeps + 2, d: 1.6, kind: 'card', side: 'right', svg: `<text x="0" y="20" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="48" fill="#2e221c">VANCE</text>`, title: 'WALTER: HIS NAME', col: '#5a6a8a', scale: 0.8 }]) + vig(0.45); }
  if (g < L.yearLater) { const S = W.steps(g); const Wf = figure(950, 760, 0.8, { ...live(g, 2), ex: 'worried', arm3: [R0, { fwd: 0.9, out: 0.1, elbow: 2.3, inward: 1.0 }], look: [0.3, -0.3] }, C.WALTER_OLD);
    return compose(S, cam([[L.rented, C_(1.1, 1.3, 960, 960, 560, 520)]], g), Wf.svg) + cueLayer(g, [{ t: L.rented + 2.6, d: 2.2, kind: 'whistle', side: 'topRight', notes: 2, scale: 0.9 }]) + (g > L.nobody ? big('…', g, L.nobody + 0.3, 170, 140) : '') + vig(0.7); }
  // a year later: Joan comes in and SITS beside the crib; cries into her hands; takes your hand
  const S = W.flat(g, 0.2); const end = g > L.tellMe, jsit = g > L.sitsBeside + 0.6;
  const JK = [[0, 120], [L.yearLater + 0.4, 1330, 2.2]], jx = T(g, JK, sm), jw = walk(g, JK);
  const Jf = figure(jx, 905, 0.86, { ...P_('joan', g, 6, { ex: g > L.takesHand - 0.4 ? 'smile' : 'worried', stance: jsit ? 'sitChair' : '', arm3: A(g, [[0, [R0, R0]], [L.cries, [Q.face, Q.face], 0.6], [L.takesHand - 0.4, [INLEFT, R0], 0.6]]), look: [-0.7, 0.4], lift: jsit ? [0, 0] : jw.walk.lift, bob: jsit ? 0 : jw.walk.bob }) }, C.JOAN);
  const c = cam([[L.yearLater, C_(1.2, 1.25, 800, 1000, 600, 600)], [L.sitsBeside, C_(1.4, 1.5, 1150, 1150, 640, 640)], [L.thirdSoft, C_(2.4, 2.6, 960, 960, 840, 840)], [L.cries, C_(2.0, 2.1, 1340, 1340, 560, 560)], [L.takesHand - 0.4, C_(1.8, 1.9, 1150, 1150, 680, 680)], [L.tellMe, C_(1.2, 1.2, 1100, 1100, 600, 600)]], g);
  return compose(S, c, Jf.svg + babyS(960, 960, 0.8, g, 'smile', [0.8, -0.2], g > L.thirdSoft + 0.4 && g < L.thirdSoft + 1.2 ? { mouth: 'o' } : {}) + (g > L.takesHand + 0.4 ? babyHands([Jf.hL[0] + 10, Jf.hL[1]]) : ''), { front: S.cribFront }) + cueLayer(g, [{ t: L.thirdSoft + 0.4, d: 1.8, kind: 'whistle', side: 'topRight', notes: 3, scale: 0.9 }]) + (end ? `<rect width="1920" height="1080" fill="#1a1210" opacity="${f(0.55 * sm((g - L.tellMe) / 0.8))}"/>` + big('WOULD YOU HAVE TOLD HER FIRST?', g, L.tellMe + 0.6, 540, 70) : '') + vig(0.45); }

// ---------- router: HUD, chapter cards, captions, dips ----------
const CH = [[0, ch1, 'I · The Hook', { day: 'SATURDAY', left: '6 DAYS', known: 2 }], [L.c2, ch2, 'II · The Whistle', { day: 'MONDAY', left: '5 DAYS', known: 2 }], [L.c3, ch3, 'III · Crane', { day: 'TUESDAY', left: '4 DAYS', known: 3 }],
  [L.c4, ch4, 'IV · The Bakery', { day: 'WEDNESDAY', left: '3 DAYS', known: 3 }], [L.c5, ch5, 'V · The Truth About Camille', { day: 'THURSDAY', left: '2 DAYS', known: 3 }], [L.c6, ch6, 'VI · The Choice', { day: 'FRIDAY', left: '1 DAY', known: 3 }],
  [L.c7, ch7, 'VII · Saturday', { day: 'SATURDAY', left: 'NOON', known: 3 }], [L.c8, ch8, 'VIII · Second Life', { day: 'ONE MONTH LATER', left: '', known: 4 }]];
export const CUTS = Object.values(L).sort((a, b) => a - b);
export function draw(g) { let i = 0; while (i < CH.length - 1 && g >= CH[i + 1][0] - 0.25) i++;
  let v = CH[i][1](g); const t0 = CH[i][0];
  if (i > 0 && g < t0 + 0.2) v += `<rect width="1920" height="1080" fill="#000" opacity="${f(1 - clamp((g - (t0 - 0.25)) / 0.45))}"/>`;
  // HUD (hidden on the title card); the secret count goes to 4 when Joan walks in on Saturday
  const inTitle = i === 0 && g > L.title - 0.1; const h = { ...CH[i][3] }; if (i === 6 && g > L.doorOpens + 1.6) h.known = 4;
  if (i === 7 && g > L.yearLater) { h.day = 'A YEAR LATER'; }
  const pulse = (i === 6 ? Math.max(0, 1 - Math.abs(g - L.doorOpens - 1.8) / 0.4) : 0) + (i > 0 ? Math.max(0, 1 - (g - t0) / 0.5) : 0);
  if (!inTitle && g > 1.2) v += goalHUD({ ...h, of: 4, goal: g > L.c8 ? 'DAD TOLD HER · DONE' : g > L.goal ? 'DAD TELLS MOM FIRST' : '', pulse });
  // chapter card
  if (i > 0 && g > t0 && g < t0 + 2.2) { const tk = sm((g - t0 - 0.15) / 1.0), op = clamp((g - t0) / 0.3) * clamp((t0 + 2.2 - g) / 0.4), title = CH[i][2].split(' · ')[1].toUpperCase();
    v += `<g opacity="${f(op)}"><rect x="0" y="420" width="1920" height="200" fill="#1a1210" opacity=".35"/><text x="960" y="545" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif" font-weight="bold" font-size="76" letter-spacing="${f(28 - 18 * tk)}" fill="#f6eedc" stroke="${OUT}" stroke-width="9" paint-order="stroke">${title}</text></g>`; }
  // lower-third caption of whoever is speaking (their exact line)
  const s = SPEAK.find((x) => g >= x.start - 0.05 && g < x.end + 0.35); if (s && !inTitle) v += quoteCap(LINES[s.id].replace(/,$/, ''), clamp((g - s.start + 0.05) / 0.2) * clamp((s.end + 0.35 - g) / 0.25));
  if (g < 4.5) v += `<g opacity="${f(clamp((4.5 - g) / 0.6))}"><text x="960" y="1040" text-anchor="middle" font-family="Liberation Sans" font-size="24" fill="#fff" opacity=".8">An original animated story. Narration and voices are AI-generated.</text></g>`;
  return v; }
export const mbAt = (g) => { for (const c of CUTS) if (g - c >= 0 && g - c < 2 / 30) return 1; return [L.hook, L.kick, L.stands, L.dropsPen].some((t) => Math.abs(g - t) < 0.3) ? 3 : 1; };
