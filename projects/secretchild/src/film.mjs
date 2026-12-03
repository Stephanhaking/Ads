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
m('hate', 'You hate how good'); m('shelf', "On Camille's shelf"); m('itsYou', "It's you.", L.shelf); m('better', "You don't know if that makes"); m('midnight', 'At midnight you hear them'); m('heart', "Joan's heart nearly stopped"); m('elevenPills', 'eleven pills'); m('maybe', "Maybe that's true");
// III · Crane
m('c3', 'Tuesday at nine'); m('lovely', 'What a lovely baby'); m('sixPhotos', 'He takes six photos'); m('bringPen', 'Saturday, Camille. Tell Walter'); m('yellowBag', 'He leaves the yellow bag'); m('insideRattle', 'Inside is a rattle'); m('calendarRed', 'and a printed calendar');
m('sitsFloor', 'The moment he leaves'); m('waltersIdea', "Walter's idea?"); m('curtain', 'You watch her pull the curtain'); m('scream', 'You scream until');
// IV · bakery
m('c4', 'Camille works nights'); m('y1998', 'opened in 1998'); m('sling', 'she has to take you in a sling'); m('fiveAM', 'At five a.m.'); m('greenCoat', 'A woman in a green coat'); m('itsJoan', "It's Joan."); m('thinner', "She's thinner."); m('scarf', 'your old scarf');
m('eyes', "She has my daughter's eyes"); m('finger', 'You reach for her finger'); m('loaves', 'thirty loaves of bread'); m('silly', "I'm being silly"); m('youArent', "You aren't."); m('receipt', 'she leaves a receipt'); m('theo', 'Behind her, Theo'); m('twentyTwo', 'He is twenty-two');
// V · Camille
m('c5', 'On Thursday night, Camille opens'); m('emailFound', 'She finds the email'); m('signedCrane', "It's signed by Crane"); m('chose', 'He chose her.'); m('booked', 'He booked the two'); m('planned', 'He planned us'); m('realSecret', "That's the real secret");
m('trap', 'It was a trap'); m('kick', 'You kick the laptop shut'); m('silence', 'Crane needs silence'); m('fridge', 'On the fridge'); m('noDial', "She doesn't dial");
// VI · choice
m('c6', 'Friday night, Walter comes'); m('contract', 'sets a pen beside the contract'); m('ifSign', 'If I sign'); m('wholeLife', "It's your whole life"); m('owe', "It's what I owe them"); m('youKnew', 'You knew,'); m('iKnew', 'I knew,');
m('twoChoices', 'Two choices.'); m('realize', 'And you realize something'); m('protecting', "He isn't protecting Joan"); m('lap', 'Camille is holding you on her lap'); m('hook', 'You hook the pen'); m('bounces', 'bounces down the stairs'); m('swears', 'Walter swears');
m('ninety', 'For ninety seconds'); m('dials', 'She takes Joan\'s receipt off'); m('call', 'Joan? It\'s Camille'); m('hangsUp', 'She hangs up');
// VII · Saturday
m('c7', 'Saturday, noon, at'); m('doorOpens', 'Then the door opens'); m('calledHer', 'Camille called her last night'); m('walterQ', 'Walter?', L.calledHer); m('stands', 'He stands up so fast'); m('try', 'Try.'); m('folder', 'He slides a folder'); m('photosEmails', 'Photos. Emails. Dates.');
m('husband', "I'd rather hear it"); m('private', 'This is private'); m('tellHer', 'Walter. Tell her.'); m('strap', 'Joan looks at her husband'); m('nothing', 'Walter opens his mouth'); m('whistles7', 'he whistles.'); m('answer', 'You take a breath, and you answer'); m('learn', 'Where did she learn that'); m('dropsPen', 'Walter drops the pen');
// VIII · second life
m('c8', 'Walter tells her everything'); m('emailTable', "Camille puts Crane's email"); m('votes', 'By Monday the board votes'); m('noForgive', "Joan doesn't forgive Walter"); m('shouldHave', 'You should have told me'); m('movesOut', 'He moves out that same week');
m('keeps', 'Joan keeps the house'); m('rented', 'Walter lives in a rented room'); m('nobody', 'Nobody whistles back.'); m('yearLater', 'A year later'); m('thirdSoft', 'You whistle the third note'); m('helloWren', 'Hello, Wren'); m('tellMe', 'So tell me');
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
  if (g < L.nextRoom) { const S = W.stairs(g); const Wf = figure(1050, 905 - 3 * 70 + 30, 0.86, P_('walter', g, 2, { ex: 'worried', arm3: A(g, [[0, [R0, Q.phone]]]), ...G(g, [[0, [0.3, 0.2]], [L.begging, [-0.2, 0.4]]], 2), tilt: -0.04, crouch: 0.15 }), C.WALTER);
    const c = cam([[0, C_(1.6, 1.8, 1060, 1060, 560, 540)]], g);
    const flour = Array.from({ length: 10 }, (_, i) => `<circle cx="${f(Wf.hR[0] - 40 + (i * 37) % 80)}" cy="${f(Wf.hR[1] + 40 + ((g * 40 + i * 23) % 120))}" r="3" fill="#fff" opacity=".7"/>`).join('');
    return compose(S, c, Wf.svg + `<rect x="${f(Wf.hR[0] - 14)}" y="${f(Wf.hR[1] - 40)}" width="28" height="52" rx="6" fill="#22242c" stroke="${OUT}" stroke-width="3"/>` + flour) + tagAt(c, Wf, 'WALTER', 'YOUR DAD', g, 0.8, L.flour + 1.6) + vig(0.6); }
  if (g < L.acrossTown) { const S = W.flat(g, 1), Cf = figure(1300, 905, 0.86, P_('camille', g, 5, { ex: 'smile', arm3: null, arms: CR(g), look: [0, 0.6] }), C.CAMILLE);
    const c = cam([[L.nextRoom, C_(1.6, 1.75, 1300, 1300, 520, 500)]], g);
    return compose(S, c, Cf.svg + babyS(1304, Cf.hL[1] + 34, 0.36, g, 'focus', [0, -0.6]), { front: S.cribFront }) + tagAt(c, Cf, 'CAMILLE', 'NIGHT BAKER', g, L.nextRoom + 0.8, L.acrossTown) + vig(0.55); }
  if (g < L.threeDays) { const S = W.dining(g), x = T(g, [[0, 760], [L.acrossTown + 1.2, 1160, 1.6]], sm), w = walk(g, [[0, 760], [L.acrossTown + 1.2, 1160, 1.6]]);
    const Jf = figure(x, 905, 0.86, P_('joan', g, 6, { ex: 'smile', arm3: A(g, [[0, [Q.hold, Q.hold]]]), look: [0, 0.5], lift: w.walk.lift, bob: w.walk.bob }), C.JOAN);
    const c = cam([[L.acrossTown, C_(1.2, 1.3, 960, 980, 600, 600)]], g);
    return compose(S, c, Jf.svg + `<ellipse cx="${f(Jf.hR[0])}" cy="${f(Jf.hR[1] - 6)}" rx="50" ry="14" fill="#fff" stroke="#9a9a9a" stroke-width="3"/>`) + tagAt(c, Jf, 'JOAN', 'YOUR MOM', g, L.acrossTown + 0.6, L.threeDays) + cueLayer(g, [{ t: L.acrossTown + 1.6, d: 1.4, kind: 'counter', side: 'topRight', label: 'TABLE FOR ', n: 3, scale: 0.9 }]) + vig(0.5); }
  if (g < L.nineMonths) { const S = W.flat(g, 0.4); return compose(S, cam([[L.threeDays, C_(2.6, 2.9, 960, 960, 840, 840)]], g), babyS(960, 960, 0.8, g, 'focus', [0.4, -0.3]), { front: S.cribFront }) + big('THE ONLY ONE WHO KNOWS', g, L.threeDays + 1.2, 200, 70) + vig(0.6); }
  if (g < L.knowWhy) { const S = W.hospital(g); // flashback: Nora at 26, waiting; the door never opens
    const Nf = figure(980, 905, 0.9, { ...live(g, 7), ex: g > L.neverCame ? 'worried' : 'focus', arm3: [R0, R0], look: [0.8, -0.1], crouch: 0.4 }, C.NORA);
    const c = cam([[L.nineMonths, C_(1.3, 1.45, 1000, 1000, 560, 540)], [L.neverCame, C_(1.7, 1.8, 1500, 1520, 480, 480)]], g);
    return compose(S, c, Nf.svg + `<rect x="1450" y="300" width="200" height="410" fill="#8a6a4e" stroke="${OUT}" stroke-width="4"/><circle cx="1625" cy="520" r="9" fill="#c9a24a"/>`) + sepia + chip('NINE MONTHS AGO') + cueLayer(g, [{ t: L.promised, d: 1.6, kind: 'calendar', side: 'right', title: 'DAD COMING', mark: 'FRI', note: 'PROMISED', scale: 0.95 }]) + vig(0.6); }
  if (g < L.lowers) { const S = W.flat(g, 0.3), Wf = figure(1300, 905, 0.86, P_('walter', g, 2, { ex: 'smile', arm3: null, arms: CR(g), look: [0, 0.6] }), C.WALTER), Cf = figure(1600, 905, 0.86, P_('camille', g, 5, { ex: 'smile', arm3: [R0, R0], look: [-0.7, 0.2] }), C.CAMILLE);
    const c = cam([[L.knowWhy, C_(1.25, 1.35, 1350, 1400, 560, 560)]], g);
    return compose(S, c, Wf.svg + babyS(1304, Wf.hL[1] + 34, 0.36, g, 'angry', [0, -0.5]) + Cf.svg, { front: S.cribFront }) + cueLayer(g, [{ t: L.knowWhy + 1.6, d: 1.6, kind: 'counter', side: 'topLeft', label: 'HIDDEN: ', n: 2, scale: 0.9 }]) + big('REBORN', g, L.wokeUp + 0.4, 220, 140, '#f4d060') + vig(0.5); }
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

// ---------- II · The Whistle ----------
function ch2(g) {
  if (g < L.youKnow) { const S = W.flat(g, 0.35); return compose(S, cam([[L.c2, C_(1.2, 1.3, 760, 700, 560, 560)]], g), babyS(960, 960, 0.8, g, 'shock', [-0.8, -0.2]), { front: S.cribFront }) + cueLayer(g, [{ t: L.c2 + 0.3, d: 1.3, kind: 'clock', side: 'right', h: 6, m: 0, scale: 0.9 }, { t: L.twoNotes - 0.2, d: 2.2, kind: 'whistle', side: 'center', notes: 2, scale: 1.2 }]) + vig(0.55); }
  if (g < L.kneels) { const S = W.porch(g); // memory: the porch, young Nora runs home to the whistle
    const nx = T(g, [[0, 1700], [L.porch + 0.4, 900, 2.4]], sm), nw = walk(g, [[0, 1700], [L.porch + 0.4, 900, 2.4]]);
    const Wf = figure(560, 690, 0.8, { ...live(g, 2), ex: 'smile', arm3: [R0, { fwd: 0.9, out: 0.1, elbow: 2.3, inward: 1.0 }], look: [0.8, 0] }, C.WALTER), Nf = figure(nx, 905, 0.7, { ...live(g, 7), ex: 'grin', arm3: [{ fwd: 0.5 * Math.sin(g * 12), out: 0.1, elbow: 1.1 }, { fwd: -0.5 * Math.sin(g * 12), out: 0.1, elbow: 1.1 }], lift: nw.walk.lift.map((v) => v * 1.4), bob: nw.walk.bob, look: [-0.8, -0.2] }, C.NORA_KID);
    return compose(S, cam([[L.youKnow, C_(1.1, 1.2, 900, 860, 600, 600)]], g), Wf.svg + Nf.svg) + sepia + chip('MEMORY') + cueLayer(g, [{ t: L.third, d: 2.6, kind: 'whistle', side: 'topRight', notes: 3, scale: 0.9 }]) + vig(0.6); }
  if (g < L.midnight) { const S = W.flat(g, 0.2, {});
    const Wf = figure(1250, 905, 0.86, { ...P_('walter', g, 2, { ex: 'smile', arm3: A(g, [[0, [R0, R0]], [L.kneels + 0.4, [Q.reach, Q.reach], 0.6]]), ...G(g, [[0, [-0.7, 0.4]]], 2) }), crouch: 0.6 }, C.WALTER);
    const c = cam([[L.kneels, C_(1.4, 1.5, 1080, 1080, 600, 600)], [L.hate, C_(2.5, 2.7, 960, 960, 840, 840)], [L.shelf, C_(2.6, 2.8, 960, 960, 840, 840)]], g);
    return compose(S, c, Wf.svg + babyS(960, 960, 0.8, g, g > L.hate ? 'angry' : 'worried', [0.6, -0.3]), { front: S.cribFront }) + cueLayer(g, [{ t: L.hate + 1.2, d: 2.0, kind: 'photo', side: 'right', svg: `<g transform="translate(0 10) scale(0.8)">${figure(0, 140, 0.55, { ex: 'worried', crouch: 0.4 }, C.NORA).svg}</g>`, stamp: 'NOT HERE', tint: 0.4, scale: 0.85 }, { t: L.shelf + 0.3, d: L.itsYou - L.shelf + 1.6, kind: 'photo', side: 'center', svg: W.gradPhoto, stamp: 'NORA', scale: 1.2 }]) + vig(0.5); }
  const S = W.flat(g, 1); // midnight, through the wall
  const Wf = figure(1320, 960, 0.86, { ...P_('walter', g, 2, { ex: 'worried', arm3: A(g, [[0, [Q.hold, Q.hold]], [L.heart, [Q.face, Q.hold], 0.6], [L.elevenPills + 1.5, [Q.hold, Q.hold], 0.6]]), look: [0.7, 0] }), crouch: 0.75 }, C.WALTER);
  const Cf = figure(1600, 960, 0.86, { ...P_('camille', g, 5, { ex: 'worried', arm3: [Q.hold, Q.hold], look: [-0.7, 0] }), crouch: 0.75 }, C.CAMILLE);
  const c = cam([[L.midnight, C_(1.5, 1.6, 1450, 1460, 600, 600)], [L.maybe, C_(2.5, 2.7, 960, 960, 840, 840)]], g);
  return compose(S, c, Wf.svg + Cf.svg + babyS(960, 960, 0.8, g, g > L.maybe ? 'focus' : 'worried', [0.8, -0.2]), { front: S.cribFront }) + cueLayer(g, [{ t: L.midnight + 0.1, d: 1.2, kind: 'clock', side: 'topLeft', h: 12, m: 0, scale: 0.7 }, { t: L.heart + 0.3, d: 1.6, kind: 'object', side: 'topLeft', svg: ICON.heartbeat, scale: 0.8 }, { t: L.elevenPills, d: 1.8, kind: 'card', side: 'center', svg: ICON.pills, title: '11 PILLS A DAY', scale: 1.1 }]) + vig(0.6); }

// ---------- III · Crane ----------
function ch3(g) { const S = W.flat(g, g > L.curtain ? 0.6 : 0, { curtain: sm((g - L.curtain - 0.5) / 1.2) });
  const crOn = g < L.sitsFloor + 0.4, cx = T(g, [[0, 120], [L.c3 + 1.2, 300, 0.8], [L.sitsFloor - 0.3, -200, 0.8]], sm);
  const Crf = figure(cx, 905, 0.88, P_('crane', g, 9, { ex: 'smug', arm3: A(g, [[0, [Q.hold, Q.phone]], [L.sixPhotos, [Q.hold, { fwd: 1.3, out: 0.2, elbow: 0.9, inward: 0.3 }], 0.3], [L.bringPen, [Q.hold, Q.beat], 0.4], [L.yellowBag, [Q.reach, R0], 0.5]]), look: [0.8, 0.1] }), C.CRANE);
  const floor = g > L.sitsFloor;
  const Cf = figure(T(g, [[0, 600], [L.sitsFloor, 760, 0.6]], sm), floor ? 960 : 905, 0.86, { ...P_('camille', g, 5, { ex: floor ? 'worried' : 'shock', arm3: floor ? A(g, [[0, [Q.hold, Q.hold]], [L.waltersIdea, [Q.face, Q.hold], 0.6]]) : [R0, R0], look: floor ? [0, 0.5] : [-0.8, 0] }), crouch: floor ? 1 : 0 }, C.CAMILLE);
  const c = cam([[L.c3, C_(1.25, 1.3, 600, 650, 560, 560)], [L.lovely, C_(1.9, 2.0, 360, 380, 470, 470)], [L.sitsFloor, C_(1.6, 1.7, 820, 820, 600, 600)], [L.waltersIdea, C_(2.5, 2.7, 960, 960, 840, 840)], [L.curtain, C_(1.1, 1.15, 1200, 1300, 520, 520)], [L.scream, C_(2.4, 2.6, 960, 960, 840, 840)]], g);
  const scream = g > L.scream + 0.3 && g < L.scream + 3;
  const cues = [{ t: L.c3 + 0.2, d: 1.2, kind: 'clock', side: 'topRight', h: 9, m: 0, scale: 0.7 }, { t: L.sixPhotos + 0.3, d: 1.9, kind: 'counter', side: 'topRight', label: 'PHOTOS: ', n: 6, scale: 0.9 },
    { t: L.bringPen + 0.6, d: 1.3, kind: 'pen', side: 'topRight', scale: 0.8 }, { t: L.yellowBag + 0.4, d: 1.1, kind: 'object', side: 'center', svg: ICON.bag, scale: 1.1 }, { t: L.insideRattle, d: 0.9, kind: 'object', side: 'center', svg: ICON.rattle, scale: 1.1 },
    { t: L.calendarRed, d: 2.0, kind: 'calendar', side: 'center', title: 'SATURDAY', mark: 'SAT', note: 'SIGN', scale: 1.4 }, { t: L.waltersIdea + 1.2, d: 2.2, kind: 'counter', side: 'topRight', label: 'PHOTOS OF YOU: ', n: 6, scale: 0.8 },
    { t: L.scream + 2.4, d: 1.6, kind: 'phone', side: 'right', title: 'WALTER', call: true, scale: 0.8 }];
  return compose(S, { ...c, sx: c.sx + (scream ? Math.sin(g * 50) * 3 : 0) }, (crOn ? Crf.svg : '') + Cf.svg + babyS(960, 960, 0.8, g, scream ? 'shock' : 'angry', [-0.7, -0.2]), { front: S.cribFront }) + flashes(g, L.sixPhotos + 0.2, 6, 0.28) + tagAt(c, Crf, 'CRANE', 'THE PARTNER', g, L.lovely - 0.4, L.sixPhotos) + (scream ? big('WAAAH!', g, L.scream + 0.3, 200, 110) : '') + cueLayer(g, cues) + vig(0.5); }

// ---------- IV · The Bakery ----------
function ch4(g) { const S = W.bakery(g);
  const Cf = figure(T(g, [[0, 760]]), 905, 0.86, P_('camille', g, 5, { ex: g > L.finger ? 'shock' : 'focus', arm3: null, arms: CR(g), ...G(g, [[0, [0.4, 0.5]], [L.greenCoat, [0.9, 0]]], 5) }), C.CAMILLE);
  const jx = T(g, [[0, 2100], [L.greenCoat, 1220, 1.8], [L.silly + 0.6, 2200, 2.2]], sm), jw = walk(g, [[0, 2100], [L.greenCoat, 1220, 1.8], [L.silly + 0.6, 2200, 2.2]]);
  const Jf = figure(jx, 905, 0.86, P_('joan', g, 6, { ex: g > L.silly ? 'smile' : g > L.eyes ? 'worried' : 'neutral', arm3: A(g, [[0, [R0, R0]], [L.finger, [R0, { fwd: 1.2, out: -0.1, elbow: 0.6, inward: 0.5 }], 0.6], [L.silly, [R0, R0], 0.6], [L.receipt, [R0, Q.reach], 0.4], [L.receipt + 1.2, [R0, R0], 0.4]]), ...G(g, [[0, [-0.8, 0.2]]], 6), lift: jw.walk.lift, bob: jw.walk.bob }), C.JOAN);
  const tx = T(g, [[0, 2200], [L.theo, 1500, 1.6]], sm), Tf = g > L.theo - 0.2 ? figure(tx, 905, 0.88, P_('theo', g, 8, { ex: 'neutral', arm3: [Q.hold, Q.hold], look: [-0.9, 0.1], lift: walk(g, [[0, 2200], [L.theo, 1500, 1.6]]).walk.lift }), C.THEO) : null;
  const hold = g > L.finger + 0.5 && g < L.silly ? `<ellipse cx="${f(Cf.hL[0] + 60)}" cy="${f(Cf.hL[1] - 10)}" rx="22" ry="16" fill="${M.skinBaby.base}" stroke="${OUT}" stroke-width="3"/>` : '';
  const c = cam([[L.c4, C_(1.1, 1.15, 960, 960, 560, 560)], [L.sling, C_(1.7, 1.8, 760, 780, 520, 520)], [L.greenCoat, C_(1.2, 1.25, 1000, 1050, 560, 560)], [L.eyes, C_(2.2, 2.4, 1220, 1220, 470, 470)], [L.finger, C_(2.4, 2.6, 980, 1000, 600, 600)], [L.loaves, C_(1.15, 1.2, 960, 960, 600, 600)], [L.theo, C_(1.4, 1.5, 1300, 1400, 540, 540)]], g);
  const cues = [{ t: L.y1998, d: 1.6, kind: 'building', side: 'right', label: 'Nº7 · SINCE 1998', cross: false, scale: 0.8 }, { t: L.fiveAM, d: 1.2, kind: 'clock', side: 'topRight', h: 5, m: 0, scale: 0.75 }, { t: L.itsJoan + 0.2, d: 1.4, kind: 'object', side: 'topLeft', svg: ICON.heartbeat, scale: 0.7 },
    { t: L.scarf, d: 1.6, kind: 'card', side: 'left', svg: ICON.scarf, title: 'YOUR OLD SCARF', scale: 0.85 }, { t: L.loaves, d: 1.8, kind: 'counter', side: 'topRight', label: 'LOAVES: ', n: 30, scale: 0.9 }, { t: L.receipt + 0.4, d: 2.2, kind: 'receipt', side: 'center', number: '555-0142', note: 'anything. — J.', scale: 1.15 }];
  return compose(S, c, Cf.svg + babyS(Cf.hL[0] + 4, Cf.hL[1] + 34, 0.36, g, g > L.itsJoan ? 'shock' : 'focus', [0.9, -0.2]) + hold + Jf.svg + (Tf ? Tf.svg + W.ICON.bread.replace('<g>', `<g transform="translate(${f(Tf.hL[0] + 30)} ${f(Tf.hL[1] - 10)}) scale(0.25)">`) : '')) + tagAt(c, Jf, 'JOAN', 'YOUR MOTHER', g, L.itsJoan, L.thinner + 1) + (Tf ? tagAt(c, Tf, 'THEO · 22', 'YOUR BROTHER', g, L.theo + 0.8, L.theo + 4) : '') + cueLayer(g, cues) + vig(0.45); }

// ---------- V · The Truth About Camille ----------
function ch5(g) { const S = W.flat(g, 1, { receipt: 1 });
  const Cf = figure(1450, 960, 0.86, { ...P_('camille', g, 5, { ex: g > L.planned ? 'angry' : 'focus', arm3: A(g, [[0, [Q.hold, Q.hold]], [L.planned + 2, [Q.face, Q.hold], 0.6], [L.realSecret, [Q.hold, Q.hold], 0.6], [L.fridge, [R0, R0], 0.5]]), look: g > L.fridge ? [0.9, -0.2] : [0, 0.6] }), crouch: 0.75 }, C.CAMILLE);
  const shut = sm((g - L.kick - 0.3) / 0.3), lap = `<g transform="translate(1450 760)"><path d="M -120 0 L 120 0 L 136 20 L -136 20 Z" fill="#9aa0a8" stroke="${OUT}" stroke-width="3"/><g transform="scale(1 ${f(1 - shut)})"><rect x="-112" y="-150" width="224" height="150" rx="8" fill="#2a2c34" stroke="${OUT}" stroke-width="3"/><rect x="-100" y="-140" width="200" height="128" fill="#dfeef8"/></g></g>`;
  const c = cam([[L.c5, C_(1.4, 1.5, 1300, 1350, 600, 600)], [L.trap, C_(2.4, 2.6, 960, 960, 840, 840)], [L.fridge, C_(2.6, 3.0, 1810, 1810, 440, 440)], [L.noDial, C_(1.8, 1.9, 1600, 1600, 560, 560)]], g);
  const cues = [{ t: L.emailFound + 0.3, d: 2.4, kind: 'email', side: 'center', from: 'S. Crane', subject: 'Your new job — night shift', body: ['Start Monday, Vance Bakery Nº7.', 'Nights, with Walter.', '— S. Crane'], scale: 1.25 }, { t: L.booked, d: 2.0, kind: 'calendar', side: 'center', title: 'NIGHT SHIFTS · 2 YEARS', mark: '', rows: 3, strike: 0, scale: 1.2 },
    { t: L.trap + 0.2, d: 1.8, kind: 'burst', side: 'center', svg: `<text x="0" y="40" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="150" fill="#fff" stroke="${OUT}" stroke-width="14" paint-order="stroke">A TRAP</text>`, scale: 1 },
    { t: L.silence, d: 1.6, kind: 'card', side: 'center', svg: ICON.camera, title: 'NOT PHOTOS · SILENCE', scale: 1.1 }, { t: L.fridge + 1.2, d: 2.0, kind: 'receipt', side: 'left', number: '555-0142', scale: 0.85 }];
  return compose(S, c, Cf.svg + lap + babyS(960, 960, 0.8, g, g > L.kick ? 'angry' : 'focus', [0.9, -0.1], {}) + (g > L.kick && g < L.kick + 0.6 ? `<ellipse cx="1060" cy="${f(880 - 30 * Math.sin((g - L.kick) * 10))}" rx="24" ry="18" fill="${M.skinBaby.base}" stroke="${OUT}" stroke-width="3"/>` : ''), { front: S.cribFront }) + cueLayer(g, cues) + vig(0.55); }

// ---------- VI · The Choice ----------
function ch6(g) {
  if (g > L.bounces - 0.3 && g < L.ninety) { const S = W.stairs(g), k = clamp((g - L.bounces + 0.3) / 2.2), step = Math.floor(k * 8);
    const px = 1500 - k * 1250, py = 905 - (8 - step) * 70 + 20 - 40 * Math.abs(Math.sin(k * 8 * Math.PI));
    const Wf = g > L.swears ? figure(lerp(1600, 700, sm((g - L.swears) / 1.6)), 905 - 140, 0.86, { ...live(g, 2), ex: 'angry', arm3: [{ fwd: 0.5 * Math.sin(g * 12), out: 0.1, elbow: 1 }, { fwd: -0.5 * Math.sin(g * 12), out: 0.1, elbow: 1 }], lift: [0.3 * Math.max(0, Math.sin(g * 12)), 0.3 * Math.max(0, -Math.sin(g * 12))] }, C.WALTER_SUIT) : null;
    return compose(S, cam([[L.bounces - 0.3, C_(1.2, 1.3, 900, 700, 600, 700)]], g), `<g transform="translate(${f(px)} ${f(py)}) rotate(${f(k * 900)}) scale(0.35)"><rect x="-150" y="-16" width="250" height="32" rx="16" fill="#1a1a22" stroke="${OUT}" stroke-width="8"/><path d="M 100 -14 L 160 0 L 100 14 Z" fill="#c8c8c8"/></g>` + (Wf ? Wf.svg : '')) + vig(0.6); }
  const S = W.flat(g, 1, { receipt: g < L.dials + 0.4 ? 1 : 0 });
  const wOn = g < L.ninety || g > L.hangsUp + 0.5;
  const Wf = figure(g > L.hangsUp ? lerp(200, 1320, sm((g - L.hangsUp - 0.5) / 1.4)) : 1320, 960, 0.86, { ...P_('walter', g, 2, { ex: g > L.iKnew ? 'worried' : 'neutral', arm3: A(g, [[0, [Q.hold, Q.hold]], [L.ifSign + 0.6, [Q.hold, Q.beat], 0.4], [L.iKnew, [Q.face, Q.hold], 0.8], [L.twoChoices, [Q.hold, Q.hold], 0.6]]), look: [0.8, 0] }), crouch: g > L.hangsUp && g < L.hangsUp + 1.9 ? 0 : 0.75 }, C.WALTER_SUIT);
  const cx = g > L.ninety ? T(g, [[0, 1600], [L.dials, 1820, 0.8]], sm) : 1620;
  const Cf = figure(cx, g > L.ninety ? 905 : 960, 0.86, { ...P_('camille', g, 5, { ex: g > L.youKnew ? 'angry' : 'worried', arm3: g > L.call ? [R0, Q.phone] : g > L.ninety ? A(g, [[0, [R0, R0]], [L.dials, [R0, Q.reachUp], 0.4]]) : null, arms: g > L.ninety ? undefined : CR(g), look: g > L.ninety ? [0.6, 0] : [-0.8, 0] }), crouch: g > L.ninety ? 0 : 0.75 }, C.CAMILLE);
  const lapBaby = g < L.ninety ? babyS(1624, Cf.hL[1] + 34, 0.36, g, g > L.hook ? 'smug' : 'focus', [-0.7, -0.2]) : babyS(960, 960, 0.8, g, 'focus', [0.9, -0.3]);
  const table = `<rect x="1240" y="740" width="420" height="24" rx="6" fill="#8a6444" stroke="${OUT}" stroke-width="3"/>` + (g < L.hook + 0.4 ? `<g transform="translate(1450 730) rotate(-8) scale(0.3)"><rect x="-150" y="-16" width="250" height="32" rx="16" fill="#1a1a22" stroke="${OUT}" stroke-width="8"/></g>` : '') + `<rect x="1300" y="716" width="120" height="20" fill="#f4ecd8" stroke="${OUT}" stroke-width="2"/>`;
  const c = cam([[L.c6, C_(1.3, 1.4, 1450, 1470, 600, 600)], [L.ifSign, C_(2.2, 2.3, 1320, 1320, 500, 500)], [L.wholeLife, C_(2.2, 2.3, 1620, 1620, 500, 500)], [L.iKnew, C_(2.3, 2.5, 1320, 1320, 500, 500)], [L.twoChoices, C_(1.3, 1.35, 1450, 1450, 600, 600)], [L.realize, C_(2.4, 2.6, 1320, 1320, 500, 500)], [L.lap, C_(2.0, 2.1, 1560, 1560, 640, 640)], [L.ninety, C_(1.35, 1.4, 1500, 1650, 560, 520)], [L.hangsUp, C_(1.2, 1.25, 1100, 1200, 580, 580)]], g);
  const cues = [{ t: L.contract + 0.3, d: 1.6, kind: 'doc', side: 'right', title: 'TRANSFER OF SHARES', sig: false, scale: 0.85 }, { t: L.twoChoices + 0.4, d: 3.2, kind: 'card', side: 'left', svg: `<text x="0" y="20" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="70" fill="#2e221c">SIGN</text>`, title: 'SECRET FOREVER', col: '#5a6a8a', scale: 0.8 },
    { t: L.twoChoices + 1.6, d: 2.2, kind: 'card', side: 'right', svg: `<text x="0" y="20" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="70" fill="#2e221c">TELL</text>`, title: "MOM'S HEART", scale: 0.8 },
    { t: L.ninety + 0.2, d: 1.8, kind: 'counter', side: 'topRight', label: 'SECONDS: ', n: 90, scale: 0.9 }, { t: L.call - 0.2, d: 2.6, kind: 'phone', side: 'left', title: 'JOAN', call: true, scale: 0.8 }];
  return compose(S, c, (wOn ? Wf.svg : '') + table + Cf.svg + lapBaby, { front: S.cribFront }) + (g > L.protecting && g < L.lap ? big('HE\'S PROTECTING HIMSELF', g, L.protecting + 0.6, 200, 60) : '') + (g > L.protecting + 2.6 ? '' : '') + cueLayer(g, cues) + vig(0.5); }

// ---------- VII · Saturday ----------
function ch7(g) { const S = W.office(g);
  const enter = g > L.doorOpens;
  const Wf = figure(900, 960, 0.88, { ...P_('walter', g, 2, { ex: g > L.dropsPen ? 'shock' : g > L.stands ? 'worried' : 'neutral', arm3: A(g, [[0, [Q.hold, Q.hold]], [L.whistles7 - 0.3, [Q.hold, { fwd: 0.6, out: 0.05, elbow: 2.3, inward: 1.1 }], 0.5], [L.dropsPen, [Q.open, Q.open], 0.4]]), ...G(g, [[0, [0.6, 0.3]], [L.doorOpens + 0.4, [0.9, 0]], [L.answer + 0.2, [0.9, 0.1]]], 2) }), crouch: g > L.stands && g < L.stands + 0.1 ? 0.3 : g > L.stands ? 0 : 0.75 }, C.WALTER_SUIT);
  const Crf = figure(T(g, [[0, 600]]), 960, 0.88, { ...P_('crane', g, 9, { ex: g > L.doorOpens ? 'angry' : 'smug', arm3: A(g, [[0, [Q.hold, Q.hold]], [L.folder, [Q.hold, Q.reach], 0.5], [L.private, [Q.hold, Q.beat], 0.4]]), look: [0.8, 0] }), crouch: 0.75 }, C.CRANE);
  const cx = T(g, [[0, 2300], [L.doorOpens, 1400, 1.4]], sm), jx = T(g, [[0, 2500], [L.doorOpens + 0.6, 1660, 1.6]], sm);
  const Cf = enter ? figure(cx, 905, 0.86, P_('camille', g, 5, { ex: 'focus', arm3: null, arms: CR(g), look: [-0.8, 0] }), C.CAMILLE) : null;
  const Jf = enter ? figure(jx, 905, 0.86, P_('joan', g, 6, { ex: g > L.learn ? 'shock' : 'worried', arm3: A(g, [[0, [R0, Q.hold]], [L.strap, [R0, { fwd: 0.4, out: 0.1, elbow: 1.6, inward: 0.3 }], 0.4]]), look: [-0.9, 0], wrist: [0, g > L.strap && g < L.whistles7 ? 0.08 * Math.sin(g * 40) : 0] }), C.JOAN) : null;
  const c = cam([[L.c7, C_(1.2, 1.25, 760, 800, 600, 600)], [L.doorOpens, C_(1.0, 1.05, 1150, 1200, 560, 560)], [L.walterQ, C_(2.3, 2.4, 1660, 1660, 470, 470)], [L.stands, C_(2.0, 2.1, 900, 900, 470, 470)], [L.folder, C_(1.6, 1.7, 700, 720, 560, 560)],
    [L.husband, C_(2.3, 2.4, 1660, 1660, 470, 470)], [L.private, C_(2.1, 2.2, 600, 600, 520, 520)], [L.tellHer, C_(2.2, 2.3, 1400, 1400, 470, 470)], [L.nothing, C_(2.4, 2.6, 900, 900, 470, 470)], [L.answer, C_(2.8, 3.0, cx + 4, cx + 4, 530, 530)], [L.learn, C_(2.3, 2.4, 1660, 1660, 470, 470)], [L.dropsPen, C_(2.2, 2.4, 900, 900, 470, 470)]], g);
  const cues = [{ t: L.c7 + 0.2, d: 1.4, kind: 'clock', side: 'topRight', h: 12, m: 0, scale: 0.75 }, { t: L.photosEmails, d: 2.2, kind: 'folder', side: 'center', label: 'PHOTOS · EMAILS · DATES', scale: 1.15 },
    { t: L.whistles7 - 0.2, d: 2.0, kind: 'whistle', side: 'center', notes: 2, scale: 1.2 }, { t: L.answer + 0.3, d: 2.4, kind: 'whistle', side: 'center', notes: 3, scale: 1.2 }];
  return compose(S, c, `<rect x="300" y="760" width="1320" height="34" rx="8" fill="#2a2e36"/>` + Crf.svg + Wf.svg + (Cf ? Cf.svg + babyS(cx + 4, Cf.hL[1] + 34, 0.36, g, g > L.answer ? 'smug' : 'focus', [-0.8, -0.2], g > L.answer && g < L.answer + 1 ? { mouth: 'o' } : {}) : '') + (Jf ? Jf.svg : '')) + (enter ? tagAt(c, Jf, 'JOAN', 'SECRET KNOWN BY 4', g, L.doorOpens + 1.6, L.walterQ) : '') + cueLayer(g, cues) + vig(0.45); }

// ---------- VIII · Second Life ----------
function ch8(g) {
  if (g < L.movesOut) { const S = W.office(g);
    const Wf = figure(900, 905, 0.88, P_('walter', g, 2, { ex: 'worried', arm3: [Q.open, Q.open], look: [0.8, 0.2] }), C.WALTER_SUIT);
    const crx = T(g, [[0, 600], [L.votes + 1, -300, 2.6]], sm), Crf = figure(crx, 905, 0.88, { ...live(g, 9), ex: 'angry', arm3: [R0, Q.phone], look: [-0.8, 0], lift: walk(g, [[0, 600], [L.votes + 1, -300, 2.6]]).walk.lift }, C.CRANE);
    const Cf = figure(1400, 905, 0.86, P_('camille', g, 5, { ex: 'angry', arm3: A(g, [[0, [R0, R0]], [L.emailTable, [R0, Q.reach], 0.5], [L.emailTable + 2, [R0, R0], 0.6]]), look: [-0.9, 0] }), C.CAMILLE), Jf = figure(1660, 905, 0.86, P_('joan', g, 6, { ex: 'worried', arm3: [R0, R0], look: [-0.9, 0] }), C.JOAN);
    const c = cam([[L.c8, C_(1.1, 1.15, 1000, 1050, 560, 560)], [L.emailTable, C_(1.6, 1.7, 1100, 1100, 540, 540)], [L.votes, C_(1.2, 1.2, 600, 300, 560, 560)], [L.noForgive, C_(2.3, 2.5, 1660, 1660, 470, 470)]], g);
    const cues = [{ t: L.emailTable + 0.4, d: 2.0, kind: 'email', side: 'center', from: 'S. Crane', subject: 'Night shifts — W. Vance + C.', body: ['Book them together.', 'Two years. — S.C.'], scale: 1.2 }, { t: L.votes, d: 1.6, kind: 'calendar', side: 'right', title: 'BOARD VOTE', mark: 'MON', note: 'OUT', scale: 0.9 }];
    return compose(S, c, `<rect x="300" y="760" width="1320" height="34" rx="8" fill="#2a2e36"/>` + Crf.svg + Wf.svg + Cf.svg + babyS(1404, Cf.hL[1] + 34, 0.36, g, 'focus', [-0.8, -0.1]) + Jf.svg) + cueLayer(g, cues) + vig(0.45); }
  if (g < L.rented) { const S = W.flat(g, 0); const Tf = figure(1250, 960, 0.88, { ...live(g, 8), ex: 'smile', arm3: [R0, { fwd: 1.1, out: 0.1, elbow: 0.5, inward: 0.5 }], look: [-0.7, 0.4], crouch: 0.7 }, C.THEO);
    const c = cam([[L.movesOut, C_(1.4, 1.5, 1100, 1100, 620, 620)]], g);
    return compose(S, c, Tf.svg + babyS(960, 960, 0.8, g, 'smile', [0.8, -0.2]), { front: S.cribFront }) + cueLayer(g, [{ t: L.keeps, d: 1.6, kind: 'card', side: 'left', svg: `<path d="M -120 40 L 0 -60 L 120 40 L 120 140 L -120 140 Z" fill="#e8d8b8" stroke="#2e221c" stroke-width="6"/>`, title: 'JOAN: HOUSE + SHARES', scale: 0.8 }, { t: L.keeps + 2, d: 1.6, kind: 'card', side: 'right', svg: `<text x="0" y="20" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="48" fill="#2e221c">VANCE</text>`, title: 'WALTER: HIS NAME', col: '#5a6a8a', scale: 0.8 }]) + vig(0.45); }
  if (g < L.yearLater) { const S = W.steps(g); const Wf = figure(950, 760, 0.8, { ...live(g, 2), ex: 'worried', arm3: [R0, { fwd: 0.9, out: 0.1, elbow: 2.3, inward: 1.0 }], look: [0.3, -0.3] }, C.WALTER_OLD);
    return compose(S, cam([[L.rented, C_(1.1, 1.3, 960, 960, 560, 520)]], g), Wf.svg) + cueLayer(g, [{ t: L.rented + 2.6, d: 2.2, kind: 'whistle', side: 'topRight', notes: 2, scale: 0.9 }]) + (g > L.nobody ? big('…', g, L.nobody + 0.3, 170, 140) : '') + vig(0.7); }
  const S = W.flat(g, 0.2); const end = g > L.tellMe;
  const Jf = figure(1250, 960, 0.86, { ...P_('joan', g, 6, { ex: g > L.helloWren - 1 ? 'smile' : 'worried', arm3: A(g, [[0, [R0, R0]], [L.thirdSoft + 1.4, [Q.face, Q.face], 0.8], [L.helloWren - 0.6, [R0, Q.reach], 0.6]]), look: [-0.7, 0.4] }), crouch: 0.7 }, C.JOAN);
  const c = cam([[L.yearLater, C_(1.3, 1.4, 1100, 1100, 620, 620)], [L.thirdSoft, C_(2.4, 2.6, 960, 960, 840, 840)], [L.helloWren - 1, C_(1.8, 1.9, 1120, 1120, 600, 600)], [L.tellMe, C_(1.2, 1.2, 1100, 1100, 600, 600)]], g);
  return compose(S, c, Jf.svg + babyS(960, 960, 0.8, g, 'smile', [0.8, -0.2], g > L.thirdSoft + 0.4 && g < L.thirdSoft + 1.2 ? { mouth: 'o' } : {}), { front: S.cribFront }) + cueLayer(g, [{ t: L.thirdSoft + 0.4, d: 1.8, kind: 'whistle', side: 'topRight', notes: 3, scale: 0.9 }]) + (end ? `<rect width="1920" height="1080" fill="#1a1210" opacity="${f(0.55 * sm((g - L.tellMe) / 0.8))}"/>` + big('WOULD YOU HAVE TOLD HER FIRST?', g, L.tellMe + 0.6, 540, 70) : '') + vig(0.45); }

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
