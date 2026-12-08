// "What If You Were Reborn as the Prince Who Was Never Meant to Rule?" — continuous scenes (fluid engine) + the
// reference-style layer: one visual per phrase (word-synced cues), a goal HUD (day · days to the coronation · HEIRS
// AHEAD OF YOU n), name tags, lower-third captions of every quoted line, flashbacks, the hook's title card.
// Signature: the castle bell (one toll per death) and the silver teething spoon that turns black near poison.
// Direction rules: every action the narrator names is performed on screen; furniture at real heights; the baby is
// held in a cradle hold with both hands visible, or crawls (kneel + reaching arms); no explicit violence — poison is
// shown only by its signs (the spoon blackening, smoke on the marble, a dog that lies down).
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
m('c1', 'The bell rings once'); m('heads', 'and every head in the cathedral'); m('thatsYou', "That's you."); m('oneToll', 'one toll means one death'); m('third', 'this is the third funeral'); m('noCry', 'Nobody is crying anymore'); m('counting', 'They are counting');
m('tomas', 'Last year you were Tomas Hale'); m('deadAt', 'dead at thirty-four'); m('almondT', 'a bitter almond taste'); m('sixWeeks', 'Now you are six weeks old'); m('sameKing', 'the youngest son of the same king'); m('fourth', 'and fourth in line');
m('three', 'Three heirs stand between you'); m('kael1', 'Kael, nine years old'); m('dorrit1', 'Your cousin Dorrit'); m('iseult1', 'Your aunt Iseult'); m('sixDays', 'In six days the king'); m('somebody', 'And somebody in this castle');
m('eleven', 'You spent eleven years'); m('cantWalk', "You can't walk"); m('poisonSmells', 'what poison smells like'); m('spoonFist', 'and so does the spoon'); m('title', 'So what if you were reborn');
// II · the spoon
m('c2', 'In your crib lies a small silver spoon'); m('gift', "the queen's gift"); m('chewing', "You've been chewing on it"); m('monday', 'until Monday');
m('supper', 'At supper, your cousin Dorrit'); m('black1', 'Your teething spoon turns black'); m('scream1', 'You scream.'); m('geese', 'like a hundred geese'); m('nurseDrops', 'The nurse drops you'); m('bowlDrop', 'Dorrit drops the bowl'); m('splash1', 'and soup splashes'); m('dog', 'A hunting dog laps it up'); m('dogDown', "and doesn't get up again");
m('mercy', 'whispers the queen'); m('aldric1', 'King Aldric is not alarmed'); m('kaelNight', 'That night, Kael slips into the nursery'); m('nine', 'He is nine'); m('youLook', 'You look at him'); m('noBell', 'The bell does not ring', L.youLook); m('savedHer', 'You saved her'); m('noOne', 'And no one in the room');
// III · Fenn
m('c3', 'Three people have access to the kitchen'); m('cook', 'The cook, who has served'); m('fenn1', "Lord Fenn, the queen's brother"); m('brask1', 'And Chancellor Brask'); m('almonds', 'honeyed almonds for your nurse'); m('almost', 'They smell almost right');
m('tuesday', 'On Tuesday, the guards find a vial'); m('drag', 'They drag him down the hall'); m('confession', 'It looks like a confession'); m('setup', 'It smells like a setup'); m('notBlack', "Your spoon doesn't turn black"); m('realPoison', 'real poison leaves a mark');
m('cantSpeak', "You can't speak."); m('bite', 'you bite his finger'); m('noFlinch', "and he doesn't flinch"); m('licks', 'and licks away');
// IV · Iseult
m('c4', 'On Wednesday morning, Aunt Iseult'); m('sawIt', 'You saw it coming'); m('dawn', 'At dawn your spoon turned black'); m('purple', 'and you screamed until'); m('lifted', 'The nurse only lifted you away');
m('toll2', 'The bell rings once.', L.lifted); m('single', 'A single note'); m('rolls', 'It rolls through the castle'); m('fever', 'Fever,', L.rolls); m('bowHeads', 'You watch the court bow'); m('theKing', 'The king. The king'); m('folds', 'He folds a letter'); m('mutters', 'he mutters to no one');
m('twoLeft', 'Two heirs left ahead of you'); m('couldnt', "You couldn't save her"); m('small', "You've never felt so small");
// V · the pattern
m('c5', 'Thursday night, the nursery is quiet'); m('notch', 'one notch a day'); m('dAlmost', 'Dorrit, almost.'); m('iDead', 'Iseult, dead.'); m('duke', 'The duke, dead.'); m('pattern', 'And then you see the pattern'); m('closer', 'Every victim stood closer'); m('cup', 'Not one person has come near');
m('notAfraid', "The killer isn't afraid of you"); m('guarding', 'The killer is guarding you'); m('sixWeekKing', 'Because a six-week-old king'); m('regent', 'A regent rules'); m('whoever', 'Whoever stands behind a baby');
m('wantsLast', "Brask doesn't want you dead"); m('last', 'He wants you last'); m('safe', 'You wanted to be safe'); m('kaelDies', 'But safe means Kael dies'); m('plan', 'So you make a plan'); m('sleepDay', 'You will sleep all day'); m('eyes', 'and your eyes on every cup');
// VI · the offer
m('c6', 'On Friday, Brask asks the king'); m('door', 'and you hear it through the door'); m('pen', 'Then he picks up a pen'); m('notSign', "He doesn't sign");
m('crawl', "you crawl to the queen's chamber"); m('sewing', 'She is awake, sewing by the fire'); m('dropSpoon', 'you drop the spoon into her lap'); m('crawlBack', 'Then you crawl back to the nursery'); m('grab', 'grab one honeyed almond'); m('carry', 'and carry it to her'); m('black3', 'The spoon turns black.', L.carry);
m('stares', 'Queen Mer stares at it'); m('foldsK', 'She folds the handkerchief'); m('hawk', 'she watches Brask like a hawk'); m('oneNight', 'You have one night'); m('wakeKing', "you'll wake up king"); m('breakIt', 'If you break it'); m('noThanks', 'and nobody will thank you');
m('hesitate', "You don't hesitate for long"); m('neverWanted', "You've never wanted a crown"); m('wantedSpoon', 'You wanted a spoon');
// VII · the feast
m('c7', 'Saturday, the great hall'); m('guests', 'Three hundred guests'); m('kneels', 'Kael kneels at the throne'); m('carries', 'The queen carries you at the front'); m('tray', 'and a tray of goblets');
m('raises', 'Brask raises a golden cup'); m('handsKael', 'and hands it to Kael'); m('bothHands', 'The boy takes it with both hands'); m('rim', 'He looks at you over the rim'); m('shake', 'and you shake your head'); m('black4', 'Your spoon turns black.', L.shake);
m('throw', 'You throw yourself forward'); m('hitCup', 'and hit the cup'); m('spins', 'It spins through the air'); m('marble', 'hits the marble'); m('boots', "and splashes across the king's boots"); m('smoke', 'Smoke curls up'); m('see', 'Three hundred people see it');
m('poison', 'the queen says', L.see); m('rings', 'Her voice rings'); m('run', 'Brask turns to run'); m('handDoor', "And the queen's hand is on the door"); m('behind', 'Behind it stand the guards'); m('listened', 'the queen says', L.behind);
m('gates', 'Brask is taken in chains'); m('noCeremony', 'There is no ceremony'); m('order', 'Brask says at the gates'); m('backs', 'The crowd turns its back');
// VIII · second life
m('c8', "King Aldric isn't punished"); m('keeps', 'He keeps his throne'); m('rang3', 'the bell rang three times'); m('noWine', 'unable to look at a cup'); m('freed', 'Lord Fenn is freed'); m('regency', 'Queen Mer takes the regency'); m('opens', 'and she opens every dish'); m('silent', 'The bell goes silent');
m('crowned', 'Kael is crowned that night'); m('tucks', 'Dorrit tucks it into place'); m('smiles', 'He smiles at you'); m('yearLater', 'A year later'); m('kaelSits', 'Kael sits on the grass'); m('gurgle', 'You gurgle'); m('tellMe', 'So tell me');
export { L };

// ---------- helpers ----------
const live = (g, seed, extra = {}) => ({ blink: blink(g, seed), breath: breath(g, seed), hands: ['relaxed', 'relaxed'], wrist: [0.05 * Math.sin(g * 1.4 + seed), 0.05 * Math.sin(g * 1.1 + seed)], ...extra });
const P_ = (who, g, seed, o) => { const mo = E.mouth(who, g); return { ...live(g, seed), ...o, mouth: mo || o.mouth, tilt: (o.tilt || 0) + (mo ? 0.012 * Math.sin(g * 5.2) : 0) }; };
const babyS = (x, y, s, g, ex, look = [0, 0], extra = {}) => baby(x, y, s, { ex, look, blink: blink(g, 41), breath: breath(g, 41), ...extra }, C.BABY).svg;
const vig = (op = 0.5) => `<defs><radialGradient id="mv" cx=".5" cy=".5" r=".75"><stop offset=".58" stop-color="#05080c" stop-opacity="0"/><stop offset="1" stop-color="#05080c" stop-opacity="${op}"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#mv)"/>`;
const sepia = `<rect width="1920" height="1080" fill="#d8b88a" opacity=".38" style="mix-blend-mode:multiply"/><rect width="1920" height="1080" fill="#f4e2c0" opacity=".2"/>`;
const chip = (txt) => `<g><rect x="${f(960 - txt.length * 11 - 30)}" y="40" width="${txt.length * 22 + 60}" height="54" rx="27" fill="#1a1416" opacity=".85"/><text x="960" y="76" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="28" fill="#fff">${txt}</text></g>`;
const big = (txt, g, t0, y = 230, size = 110, col = '#fff') => { if (g < t0) return ''; const k = spring((g - t0) * 1.5); return `<g transform="translate(960 ${y}) scale(${f(0.5 + 0.5 * k)})"><text text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="${size}" fill="${col}" stroke="${OUT}" stroke-width="${size / 10}" paint-order="stroke">${txt}</text></g>`; };
const bigOn = (txt, g, t0, t1, y, size, col) => g > t0 && g < t1 ? big(txt, g, t0, y, size, col) : '';
const flash = (g, t0, d = 0.15) => g > t0 && g < t0 + d ? `<rect width="1920" height="1080" fill="#fff" opacity="${f(0.8 * (1 - (g - t0) / d))}"/>` : '';
const C_ = (z0, z1, x0, x1, y0, y1, d) => (u, len) => camAt(lerp(z0, z1, sm(u / (d || len))), lerp(x0, x1 ?? x0, sm(u / (d || len))), lerp(y0, y1 ?? y0, sm(u / (d || len))));
const cam = (setups, g) => E.camera(g, setups);
const scr = (c, p) => [(p[0] - c.cx) * c.z + 960, (p[1] - c.cy) * c.z + 540];
const tagAt = (c, F, name, sub, g, t0, t1) => g > t0 && g < t1 ? (() => { const s = scr(c, F.head); return nameTag(name, sub, clamp(s[0] + 90, 40, 1500), clamp(s[1] - 60, 120, 900), clamp((g - t0) / 0.35) * clamp((t1 - g) / 0.3)); })() : '';
const crownOn = (F, k = 1.1, dy = 0) => W.crown(F.head[0], F.head[1] - F.headR * 0.82 + dy, F.headR * k);
const CRADLE = { fwd: 0.5, out: 0.12, elbow: 1.15, inward: 0.9 }, OFFER = { fwd: 1.1, out: 0.15, elbow: 0.45, inward: 0.3 }, CUP = { fwd: 0.9, out: 0.1, elbow: 1.5, inward: 0.9 }, RAISE = { fwd: 2.2, out: 0.3, elbow: 0.5 };
const HOLDF = { fwd: 0.75, out: 0.15, elbow: 1.2, inward: 0.5 };
// baby held in a cradle hold: swaddled bundle between the two hands, hands drawn over it
const held = (F, g, ex, look = [0, -0.4], extra = {}, skin = 'skin') => { const x = (F.hL[0] + F.hR[0]) / 2, y = (F.hL[1] + F.hR[1]) / 2 - 14;
  return babyS(x, y, 0.36, g, ex, look, extra) + [F.hL, F.hR].map((h) => `<ellipse cx="${f(h[0])}" cy="${f(h[1])}" rx="15" ry="12" fill="${M[skin].base}" stroke="${OUT}" stroke-width="3"/>`).join(''); };
const heldPos = (F) => [(F.hL[0] + F.hR[0]) / 2, (F.hL[1] + F.hR[1]) / 2 - 14];
// the spoon in the baby's fist (beside the bundle's face); k = blackening
const fistSpoon = (x, y, s, k = 0, rot = 25) => W.spoon(x + 70 * s / 0.36 * 0.36 * 2.4, y + 10 * s / 0.36, rot, k, s / 0.36 * 0.55);
// the crawling baby (front-ish view): kneeling toddler, arms reaching alternately to the floor
const crawlArms = (g) => [{ fwd: 1.25 + 0.3 * Math.sin(g * 7), out: 0.12, elbow: 0.2 }, { fwd: 1.25 - 0.3 * Math.sin(g * 7), out: 0.12, elbow: 0.2 }];
const pip = (x, y, s, g, o = {}) => figure(x, y, s, { ...live(g, 61), ex: 'focus', stance: 'kneel', arm3: crawlArms(g), bob: Math.abs(Math.sin(g * 7)) * 4, ...o }, C.PIP);
const blackK = (g, t0, d = 0.8) => clamp((g - t0) / d);
const courtRow = (g, xs, y = 860, s = 0.72, o = {}, off = 0) => xs.map((x, i) => figure(x, y, s, { ...live(g, 80 + i + off), ex: 'neutral', arm3: [R0, R0], ...(typeof o === 'function' ? o(i) : o) }, C.COURT[(i + off) % 6]).svg).join('');
const guard = (x, g, i, o = {}) => figure(x, 905, 0.86, { ...live(g, 50 + i), ex: 'neutral', arm3: [R0, R0], ...o }, C.GUARDS[i % 6]);
const toll = (g, t0) => { const u = g - t0; return u < 0 || u > 3.2 ? 0 : Math.sin(u * 5) * Math.exp(-u * 0.9); };
const tollRings = (g, t0) => { const u = g - t0; if (u < 0 || u > 2.4) return ''; return [0, 0.6, 1.2].map((d) => { const k = (u - d) / 1.2; return k > 0 && k < 1 ? `<circle cx="960" cy="420" r="${f(200 + 700 * k)}" fill="none" stroke="#f4e8c8" stroke-width="${f(10 * (1 - k))}" opacity="${f(0.6 * (1 - k))}"/>` : ''; }).join(''); };
const belfryShot = (g, t0, z = 1.0) => compose(W.belfry(g, toll(g, t0)), camAt(z, 960, 480), '') + tollRings(g, t0 + 0.1);
const photoOf = (Cc, ex = 'neutral', extra = '') => `<g transform="scale(0.8)">${figure(0, 140, 0.5, { ex }, Cc).svg}${extra}</g>`;

// ---------- I · The Hook ----------
function ch1(g) {
  if (g < L.heads + 0.8) return belfryShot(g, L.c1 + 0.2, 1.0 + 0.1 * clamp(g / 3)) + vig(0.5);
  if (g < L.tomas) { const S = W.cathedral(g, { coffin: g > L.third - 0.3 });
    const Mf = figure(960, 905, 0.9, { ...live(g, 4), ex: 'worried', arm3: [CRADLE, CRADLE], look: [0, 0.6] }, C.MER);
    const turn = clamp((g - L.heads) / 0.6), court = courtRow(g, [180, 340, 1580, 1740], 860, 0.74, (i) => ({ look: [lerp(0, i < 2 ? 0.9 : -0.9, turn), 0.2], ex: g > L.noCry ? 'neutral' : 'worried' }));
    const Af = figure(1260, 905, 0.9, { ...live(g, 2), ex: 'neutral', arm3: [R0, R0], look: [-0.6, 0.1] }, C.ALDRIC);
    const counting = g > L.counting ? Array.from({ length: 4 }, (_, i) => `<text x="${[180, 340, 1580, 1740][i] + 50}" y="${f(420 - ((g - L.counting) * 40 + i * 20) % 80)}" font-family="Liberation Sans" font-weight="bold" font-size="40" fill="#f4e8c8" opacity=".8">${3 - (i % 3)}</text>`).join('') : '';
    const c = cam([[L.heads, C_(1.0, 1.05, 960, 960, 560, 560)], [L.thatsYou, C_(2.6, 2.8, 960, 960, 640, 640)], [L.oneToll, C_(1.2, 1.25, 960, 960, 520, 520)], [L.third, C_(1.6, 1.7, 960, 960, 560, 560)], [L.noCry, C_(1.15, 1.2, 960, 960, 560, 560)]], g);
    const cues = [{ t: L.oneToll + 0.2, d: 2.4, kind: 'object', side: 'right', svg: ICON.bell, label: '1 TOLL = 1 DEATH', scale: 0.7 }, { t: L.third + 0.4, d: 2.2, kind: 'counter', side: 'topLeft', label: 'FUNERALS THIS MONTH: ', n: 3, scale: 0.75 }];
    return compose(S, c, court + Af.svg + crownOn(Af) + Mf.svg + crownOn(Mf, 0.95) + held(Mf, g, g > L.thatsYou ? 'focus' : 'neutral', [0, -0.3], {}, 'skinTan') + counting) + tagAt(c, Mf, 'QUEEN MER', 'YOUR MOTHER', g, L.heads + 1.0, L.thatsYou) + bigOn("THAT'S YOU.", g, L.thatsYou + 0.1, L.oneToll, 200, 110) + bigOn('THEY ARE COUNTING.', g, L.counting + 0.1, 1e9, 200, 90, '#f4d060') + cueLayer(g, cues) + vig(0.55); }
  if (g < L.sixWeeks) { const S = W.hall(g, { table: [500, 1500] }); // flashback: Tomas the royal food taster tastes, the spoon falls from his hand
    const down = g > L.deadAt + 0.6;
    const Tf = figure(960, 905, 0.9, { ...live(g, 7), ex: down ? 'shock' : 'focus', stance: 'sitChair', arm3: A(g, [[0, [R0, { fwd: 0.9, out: 0.1, elbow: 1.9, inward: 0.9 }]], [L.deadAt + 0.6, [R0, { fwd: 0.6, out: 0.2, elbow: 0.4 }], 0.5]]), look: [0, down ? -0.2 : 0.5], tilt: down ? 0.12 : 0 }, C.TOMAS);
    const sp = !down ? W.spoon(Tf.hR[0] + 6, Tf.hR[1] - 30, -10, 0) : W.spoon(lerp(Tf.hR[0], 1080, clamp((g - L.deadAt - 0.6) / 0.4)), lerp(Tf.hR[1], 690, Math.pow(clamp((g - L.deadAt - 0.6) / 0.4), 2)), 80, 0);
    const c = cam([[L.tomas, C_(1.3, 1.4, 960, 960, 560, 560)], [L.deadAt, C_(1.8, 1.9, 980, 980, 560, 560)]], g);
    return compose(S, c, Tf.svg + W.bowl(1050, 700) + sp + W.table(500, 1500)) + sepia + chip('LAST YEAR') + tagAt(c, Tf, 'TOMAS HALE', 'ROYAL FOOD TASTER', g, L.tomas + 0.4, L.deadAt + 0.4) + cueLayer(g, [{ t: L.almondT, d: 1.8, kind: 'object', side: 'right', svg: `<g transform="scale(4)">${W.almond(0, 0)}</g>`, label: 'BITTER ALMOND', scale: 0.7 }]) + (down ? `<rect width="1920" height="1080" fill="#000" opacity="${f(0.6 * clamp((g - L.deadAt - 1) / 1.2))}"/>` : '') + vig(0.7); }
  if (g < L.three) { const S = W.nursery(g, 0);
    const c = cam([[L.sixWeeks, C_(2.4, 2.6, 960, 960, 690, 690)], [L.sameKing, C_(1.3, 1.35, 1060, 1060, 560, 560)], [L.fourth, C_(2.0, 2.2, 960, 960, 670, 670)]], g);
    const Af = g > L.sameKing - 0.2 ? figure(T(g, [[0, 1800], [L.sameKing - 0.2, 1340, 1.2]], sm), 905, 0.9, { ...live(g, 2), ex: 'neutral', arm3: [R0, R0], look: [-0.8, 0.3], lift: walk(g, [[0, 1800], [L.sameKing - 0.2, 1340, 1.2]]).walk.lift }, C.ALDRIC) : null;
    return compose(S, c, (Af ? Af.svg + crownOn(Af) : '') + babyS(960, 680, 0.5, g, 'focus', [0.2, -0.2]), { front: S.cribFront }) + tagAt(c, { head: [960, 640] }, 'PIP', '6 WEEKS OLD · YOU', g, L.sixWeeks + 0.4, L.sameKing) + (Af ? tagAt(c, Af, 'KING ALDRIC', 'YOUR FATHER', g, L.sameKing + 0.6, L.fourth) : '') + bigOn('4TH IN LINE', g, L.fourth + 0.4, 1e9, 200, 100, '#f4d060') + vig(0.5); }
  if (g < L.eleven) { const S = W.hall(g, { throne: true }); // the line of succession: Kael, Dorrit, Iseult — each lit as named
    const xs = [600, 880, 1160], who = [C.KAEL, C.DORRIT, C.ISEULT], ts = [L.kael1, L.dorrit1, L.iseult1], sc = [0.66, 0.66, 0.88];
    const F3 = xs.map((x, i) => figure(x, 905, sc[i], { ...live(g, 10 + i), ex: i === 0 && g > L.sixDays ? 'worried' : 'neutral', arm3: [R0, R0], look: [0, 0.2] }, who[i]));
    const Bf = figure(1560, 905, 0.9, { ...live(g, 9), ex: 'smug', arm3: [Q.crossed, Q.crossed], look: [-0.6, 0.1] }, C.BRASK);
    const c = cam([[L.three, C_(1.0, 1.05, 960, 960, 560, 560)], [L.sixDays, C_(1.7, 1.8, 640, 640, 600, 600)], [L.somebody, C_(1.2, 1.25, 1100, 1260, 560, 560)]], g);
    const dark = g > L.somebody ? `<rect width="1920" height="1080" fill="#0a0c14" opacity="${f(0.35 * clamp((g - L.somebody) / 1))}"/>` : '';
    return compose(S, c, F3.map((F, i) => `<g opacity="${g > ts[i] - 0.1 ? 1 : 0.35}">${F.svg}</g>`).join('') + (g > L.somebody ? `<g opacity="${f(clamp((g - L.somebody) / 0.6))}">${Bf.svg}</g>` : '')) + dark
      + ['KAEL · 9 · HEIR #1', 'DORRIT · COUSIN · #2', 'ISEULT · AUNT · #3'].map((n, i) => { const s = scr(c, F3[i].head), [a, ...b] = n.split(' · '); return g < L.sixDays ? nameTag(a, b.join(' · '), s[0] - 90, s[1] - 150, clamp((g - ts[i]) / 0.3)) : ''; }).join('')
      + cueLayer(g, [{ t: L.sixDays + 0.3, d: 2.6, kind: 'calendar', side: 'right', title: 'CORONATION', mark: 'SAT', note: '6 DAYS', scale: 1.0 }]) + bigOn('3 HEIRS AHEAD OF YOU', g, L.three + 0.3, L.kael1, 160, 80, '#f4d060') + vig(0.5); }
  if (g < L.title) { const flash1 = g < L.cantWalk; // Tomas sniffs soup (flashback) -> the baby, the spoon in the fist
    if (flash1) { const S = W.kitchen(g), Tf = figure(1200, 905, 0.9, { ...live(g, 7), ex: 'focus', arm3: [R0, HOLDF], look: [0, 0.6], tilt: 0.1 }, C.TOMAS);
      return compose(S, cam([[L.eleven, C_(1.5, 1.6, 1200, 1200, 560, 560)]], g), Tf.svg + W.bowl(Tf.hR[0], Tf.hR[1] - 4, 0.9) + `<path d="M ${f(Tf.hR[0])} ${f(Tf.hR[1] - 30)} q 10 -30 -6 -60" stroke="#c8c8c8" stroke-width="6" fill="none" opacity=".6"/>`) + sepia + chip('11 YEARS AS A FOOD TASTER') + cueLayer(g, [{ t: L.eleven + 1.2, d: 2.2, kind: 'counter', side: 'topRight', label: 'LIES IN SOUP: ', n: 37, scale: 0.75 }]) + vig(0.6); }
    const S = W.nursery(g, 0);
    const c = cam([[L.cantWalk, C_(2.2, 2.3, 960, 960, 690, 690)], [L.spoonFist, C_(3.0, 3.2, 1010, 1010, 700, 700)]], g);
    return compose(S, c, babyS(960, 680, 0.5, g, 'focus', [0.3, -0.1]) + fistSpoon(960, 680, 0.5), { front: S.cribFront }) + cueLayer(g, [{ t: L.poisonSmells, d: 1.6, kind: 'object', side: 'left', svg: ICON.vial, label: 'POISON', scale: 0.6 }, { t: L.spoonFist + 0.5, d: 2.2, kind: 'object', side: 'right', svg: W.spoonBig(0), label: 'THE SILVER SPOON', scale: 0.7 }]) + vig(0.5); }
  return titleCard(['WHAT IF YOU WERE', 'REBORN AS THE PRINCE', 'NEVER MEANT TO RULE?'], g - L.title); }

// ---------- II · The Spoon ----------
function ch2(g) {
  if (g < L.supper) { const S = W.nursery(g, 0); // the baby chews the spoon
    const chew = Math.sin(g * 6) * 4;
    const c = cam([[L.c2, C_(2.6, 2.8, 990, 990, 680, 680)], [L.gift, C_(1.4, 1.45, 1000, 1000, 560, 560)], [L.chewing, C_(2.8, 3.0, 975, 975, 680, 680)]], g);
    const Mf = g > L.gift - 0.4 && g < L.chewing ? figure(1300, 905, 0.9, { ...live(g, 4), ex: 'smile', arm3: [R0, OFFER], look: [-0.8, 0.4] }, C.MER) : null;
    return compose(S, c, (Mf ? Mf.svg + crownOn(Mf, 0.95) : '') + babyS(960, 680, 0.5, g, g > L.chewing ? 'focus' : 'smile', [0.4, 0], g > L.chewing ? { mouth: 'o' } : {}) + W.spoon(g > L.chewing ? 975 : 1050, (g > L.chewing ? 680 : 700) + chew * (g > L.chewing ? 1 : 0), g > L.chewing ? -40 : 25, 0, 0.9), { front: S.cribFront })
      + cueLayer(g, [{ t: L.gift + 0.3, d: 2.0, kind: 'card', side: 'right', svg: W.spoonBig(0), title: "THE QUEEN'S GIFT", col: '#5a3478', scale: 0.7 }, { t: L.monday, d: 1.6, kind: 'calendar', side: 'topLeft', title: 'MONDAY', mark: 'MON', scale: 0.7 }]) + vig(0.5); }
  if (g < L.kaelNight) { const S = W.hall(g, { table: [300, 1640] }); // supper: Dorrit, the queen, the king seated; the nurse stands holding you
    const Df = figure(760, 905, 0.66, P_('dorrit', g, 11, { ex: g > L.scream1 ? 'shock' : 'neutral', stance: 'sitChair', arm3: A(g, [[0, [R0, { fwd: 0.6, out: 0.1, elbow: 0.8, inward: 0.4 }]], [L.supper + 0.4, [R0, { fwd: 0.7, out: 0.1, elbow: 2.2, inward: 0.9 }], 0.8], [L.bowlDrop, [R0, { fwd: 1.0, out: 0.4, elbow: 0.3 }], 0.25]]), look: g > L.scream1 ? [0.7, 0] : [0, 0.5] }), C.DORRIT);
    const Mf = figure(1100, 905, 0.9, P_('mer', g, 4, { ex: g > L.dogDown ? 'shock' : g > L.scream1 ? 'worried' : 'neutral', stance: 'sitChair', arm3: [R0, R0], look: g > L.dogDown ? [-0.6, 0.7] : [-0.5, 0.1] }), C.MER);
    const Af = figure(1360, 905, 0.9, P_('aldric', g, 2, { ex: 'neutral', stance: 'sitChair', arm3: A(g, [[0, [R0, R0]], [L.aldric1 + 0.8, [R0, { fwd: 0.9, out: 0.6, elbow: 0.4 }], 0.4], [L.aldric1 + 2.5, [R0, R0], 0.5]]), look: [-0.6, 0.3] }), C.ALDRIC);
    const dropK = g > L.nurseDrops && g < L.nurseDrops + 0.9 ? Math.sin(clamp((g - L.nurseDrops) / 0.9) * Math.PI) : 0;
    const Nf = figure(520, 905, 0.86, { ...live(g, 13), ex: g > L.scream1 ? 'shock' : 'neutral', arm3: [{ ...CRADLE, elbow: CRADLE.elbow - 0.9 * dropK }, { ...CRADLE, elbow: CRADLE.elbow - 0.9 * dropK }], look: [0.6, 0.2] }, C.NURSE);
    const scream = g > L.scream1 && g < L.nurseDrops + 0.4, bp = heldPos(Nf);
    const spoonInSoup = g < L.bowlDrop ? (() => { const h = Df.hR; return W.spoon(h[0] + 4, h[1] - 26, -20, 0, 0.7); })() : '';
    const bowlFall = g < L.bowlDrop ? W.bowl(800, 700, 0.8) : g < L.bowlDrop + 0.45 ? W.bowl(lerp(800, 860, (g - L.bowlDrop) / 0.45), lerp(700, 900, Math.pow((g - L.bowlDrop) / 0.45, 2)), 0.8) : `<g transform="translate(870 900) rotate(150)">${W.bowl(0, 0, 0.8, 'none')}</g>`;
    const soup = g > L.bowlDrop + 0.45 ? W.splash(900, 905, clamp((g - L.bowlDrop - 0.45) / 0.3) * (g > L.dog + 1.5 ? 1 - clamp((g - L.dog - 1.5) / 1.2) * 0.6 : 1), '#c8a050', 180) : '';
    const DK = [[0, 2300], [L.dog - 0.6, 1040, 1.3]], dx = T(g, DK, sm), lap = g > L.dog + 0.7 && g < L.dogDown ? Math.abs(Math.sin(g * 9)) : 0;
    const dogV = g > L.dog - 0.6 ? W.dog(dx, 905, g > L.dogDown + 0.6 ? 1 : 0, lap) : '';
    const c = cam([[L.supper, C_(1.4, 1.5, 700, 700, 560, 560)], [L.black1, C_(2.8, 3.0, bp[0] + 30, bp[0] + 30, bp[1], bp[1])], [L.scream1, C_(1.3, 1.35, 760, 760, 600, 600)], [L.bowlDrop, C_(1.6, 1.7, 820, 820, 680, 680)], [L.dog, C_(1.5, 1.6, 960, 960, 680, 680)], [L.mercy, C_(2.0, 2.1, 1100, 1100, 500, 500)], [L.aldric1, C_(1.9, 2.0, 1360, 1360, 520, 520)]], g);
    const shake = scream ? Math.sin(g * 50) * 4 : 0;
    const cues = [{ t: L.black1 + 0.3, d: 2.0, kind: 'object', side: 'right', svg: W.spoonBig(1), label: 'POISON', scale: 0.7 }, { t: L.dogDown + 0.8, d: 1.4, kind: 'counter', side: 'topRight', label: 'DORRIT: ', n: 0, scale: 0.01 }];
    return compose(S, { ...c, sx: (c.sx || 0) + shake }, Nf.svg + held(Nf, g, scream ? 'angry' : 'focus', [0.8, 0], scream ? { mouth: 'open' } : {}, 'skinTan') + fistSpoon(bp[0], bp[1], 0.36, blackK(g, L.black1, 0.6)) + Df.svg + spoonInSoup + Mf.svg + crownOn(Mf, 0.95) + Af.svg + crownOn(Af) + W.table(300, 1640) + bowlFall + [1100, 1360].map((x) => W.bowl(x, 700, 0.8)).join('') + soup + dogV)
      + tagAt(c, Df, 'DORRIT', 'COUSIN · HEIR #2', g, L.supper + 0.3, L.black1) + (scream ? big('WAAAH!', g, L.scream1, 200, 120) : '') + bigOn('HONK! HONK!', g, L.geese, L.nurseDrops, 330, 60, '#f4d060') + cueLayer(g, cues.slice(0, 1)) + vig(0.5); }
  if (g < L.noBell) { const S = W.nursery(g, 1); // night: Kael in his nightshirt with a candle
    const KK = [[0, -200], [L.kaelNight + 0.4, 500, 2.4]], kx = T(g, KK, sm), kw = walk(g, KK);
    const Kf = figure(kx, 905, 0.66, P_('kael', g, 10, { ex: 'worried', arm3: [R0, { fwd: 0.75, out: 0.1, elbow: 1.6, inward: 0.7 }], look: [0.8, 0.2], lift: kw.walk.lift, wrist: g > L.nine ? [0.08 * Math.sin(g * 38), 0.08 * Math.sin(g * 41)] : [0, 0] }), C.KAELN);
    const c = cam([[L.kaelNight, C_(1.2, 1.3, 700, 760, 600, 600)], [L.nine, C_(1.9, 2.0, 640, 640, 560, 560)], [L.youLook, C_(1.8, 1.9, 760, 760, 640, 640)]], g);
    return compose(S, c, Kf.svg + W.candle(Kf.hR[0], Kf.hR[1] + 6, g, 0.8) + babyS(960, 680, 0.5, g, 'focus', [-0.7, -0.1]) + fistSpoon(960, 680, 0.5), { front: S.cribFront }) + tagAt(c, Kf, 'KAEL', '9 · HEIR #1', g, L.kaelNight + 1.2, L.nine + 1.2) + vig(0.6); }
  if (g < L.noOne) return belfryShot(g, 1e9, 1.05) + big('THE BELL DOES NOT RING', g, L.noBell + 0.2, 880, 72, '#f4d060') + (g > L.savedHer ? big('DORRIT LIVES', g, L.savedHer + 0.1, 200, 90, '#7ac46a') : '') + vig(0.5);
  const S = W.hall(g, { table: [300, 1640] }); // nobody wants to know why: the family look away
  const xs = [760, 1100, 1360], who = [C.DORRIT, C.MER, C.ALDRIC];
  return compose(S, cam([[L.noOne, C_(1.2, 1.3, 960, 960, 560, 560)]], g), xs.map((x, i) => figure(x, 905, i ? 0.9 : 0.66, { ...live(g, 11 + i), ex: 'neutral', stance: 'sitChair', arm3: [R0, R0], look: [lerp(0, i === 1 ? -0.9 : 0.9, clamp((g - L.noOne - 0.4) / 0.6)), 0.3] }, who[i]).svg).join('') + W.table(300, 1640) + (() => { const Nf = figure(520, 905, 0.86, { ...live(g, 13), ex: 'neutral', arm3: [CRADLE, CRADLE], look: [0.6, 0.2] }, C.NURSE), bp = heldPos(Nf); return Nf.svg + held(Nf, g, 'focus', [0.8, 0], {}, 'skinTan') + fistSpoon(bp[0], bp[1], 0.36); })()) + vig(0.55); }

// ---------- III · Fenn ----------
function ch3(g) {
  if (g < L.tuesday) { // kitchen line-up -> Brask in the nursery at six
    if (g < L.brask1 + 1.2) { const S = W.kitchen(g); const xs = [520, 960, 1400], who = [C.COOK, C.FENN, C.BRASK], ts = [L.cook, L.fenn1, L.brask1];
      const F3 = xs.map((x, i) => figure(x, 905, 0.88, { ...live(g, 20 + i), ex: i === 2 ? 'smug' : 'neutral', arm3: i === 0 ? [R0, { fwd: 0.8, out: 0.2, elbow: 1.3, inward: 0.5 }] : i === 2 ? [Q.crossed, Q.crossed] : [R0, R0], look: [0, 0.2] }, who[i]));
      const c = cam([[L.c3, C_(1.0, 1.05, 960, 960, 560, 560)]], g);
      return compose(S, c, F3.map((F, i) => `<g opacity="${g > ts[i] - 0.1 ? 1 : 0.35}">${F.svg}</g>`).join('') + W.table(1000, 1700)) + ['THE COOK · 30 YEARS', "LORD FENN · QUEEN'S BROTHER · IN DEBT", 'CHANCELLOR BRASK'].map((n, i) => { const s = scr(c, F3[i].head), [a, ...b] = n.split(' · '); return nameTag(a, b.join(' · '), s[0] - 120, s[1] - 170, clamp((g - ts[i]) / 0.3)); }).join('') + bigOn('3 PEOPLE · 1 KITCHEN', g, L.c3 + 0.3, L.cook, 160, 80, '#f4d060') + vig(0.5); }
    const S = W.nursery(g, 0); // six a.m.: Brask bows, hands the nurse a kerchief of almonds
    const BK = [[0, 1900], [L.brask1 + 1.2, 1420, 1.2]], bow = g > L.brask1 + 2.4 && g < L.brask1 + 3.6 ? Math.sin((g - L.brask1 - 2.4) / 1.2 * Math.PI) : 0;
    const Bf = figure(T(g, BK, sm), 905, 0.9, { ...live(g, 9), ex: 'smile', arm3: A(g, [[0, [R0, R0]], [L.almonds - 0.2, [R0, OFFER], 0.5]]), look: [-0.8, 0.2], tilt: 0.25 * bow, lift: walk(g, BK).walk.lift }, C.BRASK);
    const Nf = figure(1680, 905, 0.86, { ...live(g, 13), ex: 'smile', arm3: A(g, [[0, [R0, R0]], [L.almonds + 0.4, [OFFER, R0], 0.5]]), look: [-0.8, 0.1] }, C.NURSE);
    const kerch = g < L.almonds + 0.8 ? (g > L.almonds - 0.2 ? W.kerchief(Bf.hR[0], Bf.hR[1] - 6, 0.8) : '') : W.kerchief(Nf.hL[0], Nf.hL[1] - 6, 0.8);
    const c = cam([[L.brask1 + 1.2, C_(1.2, 1.25, 1300, 1300, 580, 580)], [L.almonds, C_(1.8, 1.9, 1540, 1540, 560, 560)], [L.almost, C_(2.6, 2.8, 960, 960, 680, 680)]], g);
    return compose(S, c, Bf.svg + Nf.svg + kerch + babyS(960, 680, 0.5, g, g > L.almost ? 'angry' : 'focus', [0.8, 0]) + fistSpoon(960, 680, 0.5), { front: S.cribFront })
      + cueLayer(g, [{ t: L.brask1 + 1.3, d: 1.4, kind: 'clock', side: 'topLeft', h: 6, m: 0, scale: 0.7 }, { t: L.almost + 0.2, d: 2.4, kind: 'object', side: 'right', svg: ICON.almonds, label: 'ALMOST RIGHT', scale: 0.7 }]) + vig(0.5); }
  if (g < L.drag) { const S = W.bedroom(g); // a guard kneels and pulls a vial from under Fenn's mattress
    const Gf = guard(1000, g, 0, { stance: 'kneel', arm3: A(g, [[0, [R0, R0]], [L.tuesday + 0.8, [R0, { fwd: 1.2, out: 0.2, elbow: 0.2 }], 0.5], [L.tuesday + 2.0, [R0, RAISE], 0.5]]), look: [0, 0.4] });
    const G2 = guard(1640, g, 1, { arm3: [R0, R0], look: [-0.8, 0] });
    const vp = g < L.tuesday + 2.0 ? [lerp(1060, Gf.hR[0], clamp((g - L.tuesday - 1.2) / 0.6)), 760] : [Gf.hR[0], Gf.hR[1] - 10];
    return compose(S, cam([[L.tuesday, C_(1.3, 1.4, 1100, 1100, 600, 600)]], g), G2.svg + Gf.svg + (g > L.tuesday + 1.2 ? W.vial(vp[0], vp[1]) : '')) + cueLayer(g, [{ t: L.tuesday + 0.2, d: 1.4, kind: 'calendar', side: 'topLeft', title: 'TUESDAY', mark: 'TUE', scale: 0.7 }]) + vig(0.5); }
  if (g < L.cantSpeak) { const S = W.corridor(g); // the guards drag Fenn past the court; the nurse (with you) watches
    const FK = [[0, 1900], [L.drag, 1100, 3.0], [L.drag + 4.0, 700, 2.4]], fx = T(g, FK, sm), fw = walk(g, FK);
    const Ff = figure(fx, 905, 0.88, P_('fenn', g, 21, { ex: 'shock', arm3: [{ fwd: 0.4, out: 0.3, elbow: 0.3 }, { fwd: 0.4, out: 0.3, elbow: 0.3 }], look: [-0.4, 0], lift: fw.walk.lift }), C.FENN);
    const g1 = figure(fx - 170, 905, 0.86, { ...live(g, 50), ex: 'angry', arm3: [R0, { fwd: 0.6, out: 0.6, elbow: 0.4 }], look: [-0.6, 0], lift: fw.walk.lift }, C.GUARDS[0]), g2 = figure(fx + 170, 905, 0.86, { ...live(g, 51), ex: 'angry', arm3: [{ fwd: 0.6, out: 0.6, elbow: 0.4 }, R0], look: [-0.6, 0], lift: fw.walk.lift }, C.GUARDS[1]);
    const Nf = figure(380, 905, 0.86, { ...live(g, 13), ex: 'worried', arm3: [CRADLE, CRADLE], look: [0.7, 0] }, C.NURSE), bp = heldPos(Nf);
    const court = courtRow(g, [-100, 120, 1640, 1820], 860, 0.72, { ex: 'shock', look: [0, 0.1] });
    const near = g > L.notBlack - 0.2;
    const c = cam([[L.drag, C_(1.0, 1.05, 1100, 960, 560, 560)], [L.confession, C_(1.6, 1.7, 820, 820, 520, 520)], [L.notBlack, C_(2.2, 2.4, bp[0] + 120, bp[0] + 120, bp[1] - 20, bp[1] - 20)], [L.realPoison, C_(1.3, 1.35, 700, 700, 560, 560)]], g);
    const vialV = near ? W.vial(bp[0] + 160, bp[1] - 10, 1.2) : '';
    return compose(S, c, court + g1.svg + g2.svg + Ff.svg + Nf.svg + held(Nf, g, 'focus', [0.8, 0], {}, 'skinTan') + fistSpoon(bp[0], bp[1], 0.36, 0) + vialV) + tagAt(c, Ff, 'LORD FENN', "THE QUEEN'S BROTHER", g, L.drag + 0.5, L.drag + 3)
      + bigOn('A CONFESSION?', g, L.confession + 0.1, L.setup, 200, 90, '#e8584a') + bigOn('A SETUP.', g, L.setup + 0.1, L.notBlack, 200, 100, '#f4d060') + cueLayer(g, [{ t: L.notBlack + 0.6, d: 2.4, kind: 'card', side: 'right', svg: W.spoonBig(0), title: 'NO MARK', col: '#2f6a48', scale: 0.7 }]) + vig(0.5); }
  const S = W.nursery(g, 0); // Brask bends over the cradle; the bite; he smiles and licks his finger
  const bend = clamp((g - L.cantSpeak - 1.0) / 0.8), bit = g > L.bite;
  const Bf = figure(1230, 905, 0.9, { ...live(g, 9), ex: bit ? 'smile' : 'smug', arm3: A(g, [[0, [R0, R0]], [L.cantSpeak + 1.4, [{ fwd: 0.95, out: 1.0, elbow: 0.3 }, R0], 0.6], [L.noFlinch + 0.6, [{ fwd: 0.6, out: 0.4, elbow: 1.2 }, R0], 0.5], [L.licks, [Q.face, R0], 0.5]]), look: [-0.8, 0.5], tilt: -0.22 * bend }, C.BRASK);
  const c = cam([[L.cantSpeak, C_(1.4, 1.5, 1050, 1050, 580, 580)], [L.bite, C_(2.4, 2.6, 1010, 1010, 640, 640)], [L.noFlinch, C_(2.2, 2.4, 1230, 1230, 440, 440)]], g);
  return compose(S, c, Bf.svg + babyS(960, 680, 0.5, g, bit ? 'angry' : 'focus', [0.7, -0.2], g > L.bite - 0.1 && g < L.bite + 0.8 ? { mouth: 'open' } : {}), { front: S.cribFront }) + bigOn('CHOMP!', g, L.bite + 0.1, L.noFlinch, 200, 110, '#f4d060') + vig(0.5); }

// ---------- IV · Iseult ----------
function ch4(g) {
  if (g < L.sawIt) { const S = W.hall(g, { table: [300, 1640] }); // breakfast: Iseult's chair empty
    const xs = [600, 1100, 1360], who = [C.KAEL, C.MER, C.ALDRIC], sc = [0.66, 0.9, 0.9];
    const chair = `<g><rect x="800" y="620" width="120" height="40" fill="#5a3a26" stroke="${OUT}" stroke-width="4"/><rect x="800" y="480" width="120" height="150" fill="#6a4a30" stroke="${OUT}" stroke-width="4"/></g>`;
    return compose(S, cam([[L.c4, C_(1.2, 1.3, 860, 860, 560, 560)]], g), chair + xs.map((x, i) => figure(x, 905, sc[i], { ...live(g, 10 + i), ex: 'worried', stance: 'sitChair', arm3: [R0, R0], look: [i ? -0.6 : 0.6, 0.2] }, who[i]).svg).join('') + W.table(300, 1640)) + cueLayer(g, [{ t: L.c4 + 0.6, d: 2.6, kind: 'photo', side: 'right', svg: photoOf(C.ISEULT), stamp: 'MISSING', tint: 0.1, scale: 0.7 }]) + vig(0.5); }
  if (g < L.toll2) { const S = W.corridor(g); // flashback at dawn: the tea tray, the spoon turns black, you scream, the nurse carries you away
    const NK = [[0, 900], [L.lifted + 0.8, -200, 3.0]], nx = T(g, NK, sm), turnAway = g > L.lifted;
    const Nf = figure(nx, 905, 0.86, P_('nurse', g, 13, { ex: g > L.purple ? 'worried' : 'neutral', arm3: [CRADLE, CRADLE], look: turnAway ? [-0.8, 0.3] : [0.6, 0.2], lift: walk(g, NK).walk.lift }), C.NURSE), bp = heldPos(Nf);
    const Sv = figure(1320, 905, 0.86, { ...live(g, 22), ex: 'neutral', arm3: [HOLDF, HOLDF], look: [0.4, 0] }, C.COURT[5]);
    const scream = g > L.purple && g < L.lifted + 1.6;
    const c = cam([[L.sawIt, C_(1.3, 1.35, 1100, 1100, 560, 560)], [L.dawn, C_(2.0, 2.1, 1050, 1050, 560, 560)], [L.purple, C_(2.2, 2.3, bp[0], bp[0], bp[1] - 30, bp[1] - 30)], [L.lifted, C_(1.2, 1.15, 700, 500, 560, 560)]], g);
    return compose(S, { ...c, sx: (c.sx || 0) + (scream ? Math.sin(g * 50) * 3 : 0) }, Sv.svg + W.teaTray((Sv.hL[0] + Sv.hR[0]) / 2, (Sv.hL[1] + Sv.hR[1]) / 2 - 8, 0.8) + Nf.svg + held(Nf, g, scream ? 'angry' : 'focus', [0.8, 0], scream ? { mouth: 'open' } : {}, 'skinTan') + fistSpoon(bp[0], bp[1], 0.36, blackK(g, L.dawn + 0.4, 0.6)) + (scream ? `<circle cx="${f(bp[0])}" cy="${f(bp[1] - 8)}" r="30" fill="#8a3a9a" opacity=".35"/>` : ''))
      + sepia + chip('WEDNESDAY · DAWN') + tagAt(c, Sv, "ISEULT'S TEA", '', g, L.dawn - 0.2, L.purple) + (scream ? big('WAAAH!', g, L.purple, 200, 110) : '') + vig(0.55); }
  if (g < L.fever && g > L.rolls) return compose(W.night(W.corridor(g), 0.5), cam([[L.rolls, C_(1.0, 1.3, 960, 960, 560, 600)]], g), '') + [0, 1, 2].map((k) => { const u = ((g - L.rolls) * 0.6 + k / 3) % 1; return `<circle cx="960" cy="200" r="${f(100 + 1000 * u)}" fill="none" stroke="#f4e8c8" stroke-width="${f(8 * (1 - u))}" opacity="${f(0.5 * (1 - u))}"/>`; }).join('') + vig(0.7);
  if (g < L.fever) return belfryShot(g, L.toll2, 1.0 + 0.15 * clamp((g - L.toll2) / 6)) + (g > L.single ? `<rect width="1920" height="1080" fill="#0a0c14" opacity="${f(0.25 * clamp((g - L.single) / 2))}"/>` : '') + vig(0.6);
  if (g < L.twoLeft) { const S = W.hall(g, { throne: true }); // Brask announces; the court bows; the king is not surprised, folds a letter into his sleeve
    const bowK = clamp((g - L.bowHeads) / 0.8);
    const Bf = figure(560, 905, 0.9, P_('brask', g, 9, { ex: 'neutral', arm3: A(g, [[0, [R0, R0]], [L.fever, [R0, { fwd: 0.9, out: 0.6, elbow: 0.4 }], 0.4], [L.fever + 2.4, [R0, R0], 0.5]]), look: [0.5, 0] }), C.BRASK);
    const Af = figure(960, 905, 0.9, P_('aldric', g, 2, { ex: g > L.folds ? 'worried' : 'neutral', arm3: A(g, [[0, [R0, R0]], [L.folds - 0.2, [HOLDF, HOLDF], 0.4], [L.folds + 1.4, [R0, { fwd: 0.5, out: 0.1, elbow: 1.8, inward: 1.3 }], 0.5], [L.folds + 2.4, [R0, R0], 0.5]]), look: [-0.2, 0.3] }), C.ALDRIC);
    const court = courtRow(g, [1260, 1420, 1580, 1740], 880, 0.76, (i) => ({ tilt: -0.05 * bowK, look: [-0.4, 0.2 + 0.8 * bowK], ex: 'worried' }));
    const lt = g > L.folds - 0.2 && g < L.folds + 1.6 ? W.letter((Af.hL[0] + Af.hR[0]) / 2, (Af.hL[1] + Af.hR[1]) / 2 - 10, -10, 0.8) : '';
    const c = cam([[L.fever, C_(1.7, 1.8, 600, 600, 520, 520)], [L.bowHeads, C_(1.1, 1.15, 1100, 1100, 560, 560)], [L.theKing, C_(1.9, 2.0, 960, 960, 520, 520)], [L.folds, C_(1.6, 1.7, 960, 960, 600, 600)], [L.mutters, C_(2.4, 2.6, 960, 960, 470, 470)]], g);
    return compose(S, c, Bf.svg + Af.svg + crownOn(Af) + lt + court) + tagAt(c, Bf, 'CHANCELLOR BRASK', '', g, L.fever - 0.2, L.fever + 1.6) + bigOn('NOT SURPRISED.', g, L.theKing + 1.2, L.folds, 200, 90, '#e8584a') + vig(0.55); }
  if (g < L.couldnt) { const S = W.hall(g, { throne: true }); const xs = [700, 960, 1220], who = [C.KAEL, C.DORRIT, C.ISEULT], sc = [0.66, 0.66, 0.88];
    const c = cam([[L.twoLeft, C_(1.3, 1.35, 960, 960, 600, 600)]], g);
    const F3 = xs.map((x, i) => figure(x, 905, sc[i], { ...live(g, 10 + i), ex: i < 2 ? 'worried' : 'neutral', arm3: [R0, R0], look: [0, 0.2] }, who[i]));
    return compose(S, c, F3.map((F, i) => `<g opacity="${i === 2 ? f(1 - 0.75 * clamp((g - L.twoLeft) / 0.6)) : 1}">${F.svg}</g>`).join('')) + big('2 HEIRS LEFT', g, L.twoLeft + 0.3, 160, 90, '#f4d060') + vig(0.5); }
  const S = W.nursery(g, 0.6); // so small: a slow pull back from the crib
  return compose(S, cam([[L.couldnt, C_(2.2, 1.0, 960, 960, 690, 560, 4)]], g), babyS(960, 680, 0.5, g, 'worried', [0, 0.3]) + fistSpoon(960, 680, 0.5), { front: S.cribFront }) + vig(0.65); }

// ---------- V · The Pattern ----------
function ch5(g) {
  if (g < L.notAfraid) { const nk = g < L.notch ? 0 : Math.min(4, 1 + Math.floor((g - L.notch) * 2)), S = W.nursery(g, 1, { notches: nk });
    const c = cam([[L.c5, C_(1.1, 1.15, 1050, 1050, 560, 560)], [L.notch, C_(1.6, 1.7, 1120, 1120, 560, 560)], [L.pattern, C_(2.4, 2.6, 960, 960, 680, 680)]], g);
    const cues = [{ t: L.dAlmost, d: 1.6, kind: 'photo', side: 'topLeft', svg: photoOf(C.DORRIT, 'worried'), stamp: 'ALMOST', tint: 0.1, scale: 0.6 }, { t: L.iDead, d: 1.6, kind: 'photo', side: 'center', svg: photoOf(C.ISEULT), stamp: 'DEAD', tint: 0.5, scale: 0.7 }, { t: L.duke, d: 1.8, kind: 'photo', side: 'topRight', svg: photoOf({ ...C.ALDRIC, hairStyle: 'bald', beard: false }), stamp: 'DEAD', tint: 0.5, scale: 0.6 },
      { t: L.closer + 0.2, d: L.notAfraid - L.closer - 0.2, kind: 'card', side: 'right', svg: `<g>${W.crown(0, -110, 90)}${['ISEULT ✗', 'DUKE ✗', 'DORRIT ~', 'KAEL', 'YOU'].map((n, i) => `<text x="0" y="${-50 + i * 44}" text-anchor="middle" font-family="Liberation Sans" font-weight="bold" font-size="34" fill="${i === 4 ? '#c83a4a' : '#2e221c'}">${n}</text>`).join('')}</g>`, title: 'CLOSER TO THE CROWN', col: '#5a3478', scale: 0.75 }];
    return compose(S, c, babyS(960, 680, 0.5, g, 'focus', [g > L.pattern ? 0 : 0.8, -0.3]) + fistSpoon(960, 680, 0.5), { front: S.cribFront }) + cueLayer(g, cues) + (g > L.cup ? big('NO CUP EVER CAME FOR YOU', g, L.cup + 0.3, 880, 60, '#f4d060') : '') + vig(0.6); }
  if (g < L.safe) { const S = W.nursery(g, 1); // the killer guards you: Brask's shadow behind the crib; the imagined crowned baby; 17 years
    const Bf = figure(1340, 905, 0.9, { ...live(g, 9), ex: 'smug', arm3: [Q.crossed, Q.crossed], look: [-0.8, 0.3] }, C.BRASK);
    const imagine = g > L.sixWeekKing && g < L.wantsLast;
    const c = cam([[L.notAfraid, C_(1.3, 1.35, 1100, 1100, 560, 560)], [L.sixWeekKing, C_(2.2, 2.3, 960, 960, 640, 640)], [L.whoever, C_(1.4, 1.45, 1140, 1140, 540, 540)], [L.wantsLast, C_(2.3, 2.5, 1330, 1330, 430, 430)]], g);
    return compose(S, c, `<g opacity="${f(clamp((g - L.notAfraid) / 1.0))}">${Bf.svg}</g>` + babyS(960, 680, 0.5, g, imagine ? 'shock' : 'focus', [0.6, -0.2]) + (imagine ? W.crown(960, 590, 70) : '') + fistSpoon(960, 680, 0.5), { front: S.cribFront })
      + bigOn('NOT AFRAID OF YOU.', g, L.notAfraid + 0.1, L.guarding, 200, 80, '#fff') + bigOn('GUARDING YOU.', g, L.guarding + 0.1, L.sixWeekKing, 200, 100, '#e8584a')
      + cueLayer(g, [{ t: L.regent + 0.2, d: 2.4, kind: 'counter', side: 'topLeft', label: 'REGENT RULES: ', n: 18, scale: 0.7 }, { t: L.whoever + 0.4, d: 2.6, kind: 'counter', side: 'topRight', label: 'YEARS OF POWER: ', n: 17, col: '#c83a4a', scale: 0.75 }]) + bigOn('HE WANTS YOU LAST.', g, L.last + 0.1, 1e9, 200, 90, '#e8584a') + vig(0.6); }
  if (g < L.plan) { const S = W.nursery(g, 1);
    const c = cam([[L.safe, C_(2.4, 2.6, 960, 960, 680, 680)]], g);
    return compose(S, c, babyS(960, 680, 0.5, g, 'worried', [0, 0.3]) + fistSpoon(960, 680, 0.5), { front: S.cribFront }) + cueLayer(g, [{ t: L.kaelDies, d: 2.2, kind: 'photo', side: 'left', svg: photoOf(C.KAEL, 'worried'), stamp: 'KAEL', tint: 0.2, scale: 0.7 }, { t: L.kaelDies + 1.4, d: 2.0, kind: 'object', side: 'right', svg: W.crownBig, label: 'NEVER ASKED FOR IT', scale: 0.6 }]) + vig(0.6); }
  const day = g < L.sleepDay + 1.8, S = W.nursery(g, day ? 0 : 1); // the plan: sleep by day, awake at night, spoon in fist, eyes on every cup
  const c = cam([[L.plan, C_(1.4, 1.5, 960, 960, 580, 580)], [L.sleepDay, C_(2.4, 2.5, 960, 960, 680, 680)], [L.eyes, C_(2.6, 2.8, 990, 990, 680, 680)]], g);
  return compose(S, c, babyS(960, 680, 0.5, g, day ? 'sleep' : 'focus', [0.5, 0], day ? { blink: 1 } : {}) + fistSpoon(960, 680, 0.5), { front: S.cribFront }) + (day && g > L.sleepDay ? `<text x="1040" y="${f(520 - (g * 30) % 60)}" font-family="Liberation Sans" font-weight="bold" font-size="56" fill="#fff" stroke="${OUT}" stroke-width="5" paint-order="stroke">z z</text>` : '')
    + cueLayer(g, [{ t: L.plan + 0.3, d: 2.2, kind: 'card', side: 'right', svg: `<g>${['☀ SLEEP', '☾ WATCH', '✋ SPOON', '👁 EVERY CUP'].map((n, i) => `<text x="-150" y="${-70 + i * 52}" font-family="DejaVu Sans" font-weight="bold" font-size="36" fill="#2e221c">${n}</text>`).join('')}</g>`, title: 'THE PLAN', col: '#2a4a8a', scale: 0.7 }, { t: L.eyes + 0.2, d: 2.0, kind: 'object', side: 'left', svg: `<g transform="scale(2.6)">${W.goblet(0, 40)}</g>`, scale: 0.6 }]) + vig(0.55); }

// ---------- VI · The Offer ----------
function ch6(g) {
  if (g < L.crawl) { const S = W.study(g, { desk: 860 }); S.mid += W.door(1640, 0.3); // the private word; you listen at the door (you crawled out of the nursery)
    const Af = figure(860, 905, 0.9, P_('aldric', g, 2, { ex: 'worried', stance: 'sitChair', arm3: A(g, [[0, [R0, R0]], [L.pen, [R0, { fwd: 0.75, out: 0.15, elbow: 0.55, inward: 0.3 }], 0.5]]), look: [0.6, 0.2] }), C.ALDRIC);
    const Bf = figure(1260, 905, 0.9, P_('brask', g, 9, { ex: 'smile', arm3: A(g, [[0, [R0, HOLDF]], [L.door + 6, [R0, OFFER], 0.6], [L.door + 9, [Q.crossed, Q.crossed], 0.6]]), look: [-0.8, 0.1], tilt: 0.06 }), C.BRASK);
    const Pf = pip(1640, 905, 0.5, g, { arm3: [R0, R0], bob: 0, look: [-0.8, 0] });
    const c = cam([[L.c6, C_(1.1, 1.15, 1100, 1100, 560, 560)], [L.door, C_(2.0, 2.1, 1620, 1620, 720, 720)], [L.door + 2.2, C_(1.4, 1.5, 1060, 1060, 540, 540)], [L.pen - 0.2, C_(2.2, 2.4, 880, 880, 620, 620)]], g);
    const doc = g > L.door + 6 ? W.letter(Bf.hR[0], Bf.hR[1] - 10, 6, 1.0) : '';
    return compose(S, c, Af.svg + crownOn(Af) + Bf.svg + doc + (g > L.pen ? W.quill(Af.hR[0] + 4, Af.hR[1] + 6, 20 + 4 * Math.sin(g * 2), 0.8) : '') + W.table(600, 1120) + Pf.svg)
      + cueLayer(g, [{ t: L.c6 + 0.3, d: 1.4, kind: 'calendar', side: 'topLeft', title: 'FRIDAY', mark: 'FRI', scale: 0.7 }, { t: L.door + 7.5, d: 3.0, kind: 'object', side: 'left', svg: ICON.regency, scale: 0.7 }]) + bigOn("HE DOESN'T SIGN…", g, L.notSign + 0.1, 1e9, 200, 80, '#f4d060') + bigOn('…OR PUT IT DOWN', g, L.notSign + 1.4, 1e9, 300, 60, '#fff') + vig(0.55); }
  if (g < L.stares) { const inChamber = g < L.crawlBack || g > L.carry - 0.6; // crawl to the queen; the spoon in her lap; crawl back for an almond; carry it to her
    if (g < L.sewing) { const S = W.corridor(g); const PK = [[0, 200], [L.crawl, 1500, L.sewing - L.crawl]], Pf = pip(T(g, PK, (u) => u), 905, 0.55, g, { look: [0.8, 0.2] });
      return compose(night(S), cam([[L.crawl, C_(1.3, 1.3, 600, 1300, 680, 680)]], g), Pf.svg + W.spoon(Pf.hR[0], Pf.hR[1] - 8, 30, 0, 0.8)) + vig(0.65); }
    if (inChamber) { const S = W.chamber(g); const carrying = g > L.carry - 0.6;
      const Mf = figure(1000, 905, 0.9, P_('mer', g, 4, { ex: g > L.black3 ? 'shock' : g > L.dropSpoon ? 'worried' : 'neutral', stance: 'sitChair', arm3: A(g, [[0, [{ fwd: 0.8, out: 0.1, elbow: 1.3, inward: 0.6 + 0.1 * Math.sin(g * 4) }, { fwd: 0.8, out: 0.1, elbow: 1.3, inward: 0.6 }]], [L.dropSpoon + 0.6, [HOLDF, HOLDF], 0.5]]), look: g > L.dropSpoon ? [0.4, 0.8] : [0, 0.6] }), C.MER);
      const PK = carrying ? [[0, 1700], [L.carry - 0.6, 1220, 1.6]] : [[0, 1700], [L.sewing, 1220, 1.8]];
      const Pf = pip(T(g, PK, sm), 905, 0.55, g, { look: [-0.8, -0.2], bob: g < (carrying ? L.carry + 1 : L.sewing + 1.8) ? Math.abs(Math.sin(g * 7)) * 4 : 0, arm3: g < L.dropSpoon - 0.4 || carrying && g < L.carry + 1 ? crawlArms(g) : [R0, { fwd: 1.6, out: 0.2, elbow: 0.3 }] });
      const lap = [(Mf.hL[0] + Mf.hR[0]) / 2, (Mf.hL[1] + Mf.hR[1]) / 2 - 6];
      const sp = g < L.dropSpoon ? W.spoon(Pf.hR[0], Pf.hR[1] - 8, 30, 0, 0.8) : g < L.dropSpoon + 0.5 ? W.spoon(lerp(Pf.hR[0], lap[0], (g - L.dropSpoon) / 0.5), lerp(Pf.hR[1], lap[1], (g - L.dropSpoon) / 0.5) - 60 * Math.sin(Math.PI * (g - L.dropSpoon) / 0.5), 30 + (g - L.dropSpoon) * 400, 0, 0.8) : W.spoon(lap[0], lap[1], 70, blackK(g, L.black3, 0.6), 0.8);
      const alm = carrying ? (g < L.black3 - 0.3 ? W.almond(Pf.hR[0], Pf.hR[1] - 6, 1.2) : W.almond(lap[0] + 30, lap[1] + 4, 1.2)) : '';
      const c = cam([[L.sewing, C_(1.3, 1.35, 1100, 1100, 600, 600)], [L.dropSpoon, C_(1.9, 2.0, 1080, 1080, 660, 660)], [L.carry - 0.6, C_(1.5, 1.6, 1100, 1100, 640, 640)], [L.black3 - 0.2, C_(3.0, 3.2, lap[0] + 10, lap[0] + 10, lap[1], lap[1])]], g);
      const thread = g < L.dropSpoon + 0.6 ? `<path d="M ${f(Mf.hR[0])} ${f(Mf.hR[1])} q 20 -40 ${f(10 * Math.sin(g * 4))} -60" stroke="#f4ecd8" stroke-width="3" fill="none"/>` : '';
      return compose(S, c, Mf.svg + crownOn(Mf, 0.95) + thread + Pf.svg + sp + alm) + tagAt(c, Mf, 'QUEEN MER', '', g, L.sewing + 0.3, L.dropSpoon) + cueLayer(g, [{ t: L.black3 + 0.6, d: 1.8, kind: 'object', side: 'right', svg: W.spoonBig(1), label: "BRASK'S ALMONDS", scale: 0.65 }]) + vig(0.6); }
    const S = W.nursery(g, 1); // back in the nursery: Brask's kerchief on the side table; grab one almond
    const PK = [[0, 300], [L.crawlBack, 1320, L.grab - L.crawlBack + 0.2]];
    const Pf = pip(T(g, PK, sm), 905, 0.55, g, { look: [0.8, -0.4], arm3: g > L.grab + 0.2 ? [R0, { fwd: 2.4, out: 0.2, elbow: 0.2 }] : crawlArms(g), bob: g < L.grab + 0.2 ? Math.abs(Math.sin(g * 7)) * 4 : 0 });
    const got = g > L.grab + 0.6;
    return compose(S, cam([[L.crawlBack, C_(1.3, 1.4, 1100, 1300, 640, 640)], [L.grab, C_(2.0, 2.1, 1380, 1380, 720, 720)]], g), W.table(1320, 1600, 760) + W.kerchief(1480, 760, 0.9, got ? 3 : 4) + Pf.svg + (got ? W.almond(Pf.hR[0], Pf.hR[1] - 6, 1.2) : ''), { front: S.cribFront }) + vig(0.6); }
  if (g < L.oneNight) { const pre = g < L.hawk; // the queen stares, folds the kerchief into her sleeve; then watches Brask like a hawk
    if (pre) { const S = W.chamber(g); const Mf = figure(1000, 905, 0.9, { ...live(g, 4), ex: 'focus', stance: 'sitChair', arm3: A(g, [[0, [HOLDF, HOLDF]], [L.foldsK, [{ fwd: 0.5, out: 0.1, elbow: 1.8, inward: 1.2 }, HOLDF], 0.6]]), look: [0, 0.7] }, C.MER);
      const lap = [(Mf.hL[0] + Mf.hR[0]) / 2, (Mf.hL[1] + Mf.hR[1]) / 2 - 6];
      return compose(S, cam([[L.stares, C_(2.0, 2.2, 1000, 1000, 520, 520)]], g), Mf.svg + crownOn(Mf, 0.95) + W.spoon(lap[0], lap[1], 70, 1, 0.8) + (g < L.foldsK + 0.6 ? W.kerchief(Mf.hL[0], Mf.hL[1] - 6, 0.7, 1) : '')) + vig(0.6); }
    const S = W.hall(g, { throne: true }); const Mf = figure(700, 905, 0.9, { ...live(g, 4), ex: 'angry', arm3: [Q.crossed, Q.crossed], look: [0.8, 0] }, C.MER), Bf = figure(1300, 905, 0.9, { ...live(g, 9), ex: 'smile', arm3: [R0, R0], look: [0.2, 0.1] }, C.BRASK);
    return compose(S, cam([[L.hawk, C_(1.8, 1.9, 760, 760, 520, 520)], [L.hawk + 1.2, C_(1.3, 1.35, 1000, 1000, 560, 560)]], g), Mf.svg + crownOn(Mf, 0.95) + Bf.svg) + cueLayer(g, [{ t: L.hawk + 0.3, d: 1.8, kind: 'object', side: 'topRight', svg: `<g transform="scale(2)"><path d="M -60 0 Q 0 -50 60 0 Q 0 50 -60 0 Z" fill="#fff" stroke="#2e221c" stroke-width="6"/><circle r="22" fill="#5a3a1a"/><circle r="10" fill="#111"/></g>`, label: 'WATCHING', scale: 0.55 }]) + vig(0.55); }
  const S = W.nursery(g, 1); // one night: king or not — the crown appears and fades; the spoon wins
  const crownK = g < L.breakIt ? clamp((g - L.wakeKing) / 0.5) : 1 - clamp((g - L.breakIt - 0.6) / 0.8);
  const c = cam([[L.oneNight, C_(1.4, 1.5, 960, 960, 580, 580)], [L.wakeKing, C_(2.4, 2.6, 960, 960, 650, 650)], [L.hesitate, C_(2.0, 2.2, 975, 975, 680, 680)]], g);
  return compose(S, c, babyS(960, 680, 0.5, g, g > L.wantedSpoon ? 'smile' : 'focus', [0, -0.2]) + (crownK > 0 ? `<g opacity="${f(crownK)}">${W.crown(960, 590, 70)}</g>` : '') + fistSpoon(960, 680, 0.5), { front: S.cribFront })
    + cueLayer(g, [{ t: L.oneNight + 0.2, d: 1.8, kind: 'clock', side: 'topLeft', h: 12, m: 0, label: 'ONE NIGHT', scale: 0.65 }, { t: L.noThanks, d: 2.0, kind: 'counter', side: 'topRight', label: 'THANKS: ', n: 0, scale: 0.7 }]) + bigOn('A SPOON. A KING WHO LISTENED.', g, L.wantedSpoon + 0.2, 1e9, 200, 60, '#f4d060') + vig(0.6); }
const night = (S) => W.night(S, 0.45);

// ---------- VII · The Feast ----------
function ch7(g) {
  if (g < L.run) { const S = W.hall(g, { throne: true, throneX: 1300, marble: true }); // the coronation hall
    const Kf = figure(1300, 905, 0.66, P_('kael', g, 10, { ex: g > L.hitCup ? 'shock' : 'worried', stance: g < L.raises ? 'kneel' : '', arm3: A(g, [[0, [R0, R0]], [L.bothHands - 0.2, [CUP, CUP], 0.5], [L.hitCup + 0.1, [OFFER, OFFER], 0.2], [L.spins + 1.5, [R0, R0], 0.6]]), look: g > L.rim ? [-0.8, 0.2] : [0, 0.2], wrist: g > L.bothHands && g < L.hitCup ? [0.07 * Math.sin(g * 40), 0.07 * Math.sin(g * 43)] : [0, 0] }), C.KAEL);
    const Af = figure(1600, 905, 0.9, { ...live(g, 2), ex: g > L.boots ? 'shock' : 'neutral', arm3: [R0, R0], look: g > L.boots ? [-0.3, 0.8] : [-0.6, 0.1] }, C.ALDRIC);
    const Bf = figure(T(g, [[0, 1000], [L.raises - 0.6, 1080, 0.6]], sm), 905, 0.9, P_('brask', g, 9, { ex: g > L.see ? 'shock' : 'smile', arm3: A(g, [[0, [R0, R0]], [L.raises - 0.3, [R0, RAISE], 0.5], [L.handsKael, [R0, OFFER], 0.5], [L.bothHands + 0.6, [R0, R0], 0.5]]), look: [0.8, 0] }), C.BRASK);
    const thrown = g > L.throw, flyK = clamp((g - L.throw) / 0.6);
    const Mf = figure(700, 905, 0.9, P_('mer', g, 4, { ex: g > L.poison - 0.3 ? 'angry' : thrown ? 'shock' : 'worried', arm3: A(g, [[0, [CRADLE, CRADLE]], [L.throw, [OFFER, OFFER], 0.3], [L.poison - 0.2, [R0, { fwd: 0.5, out: 1.25, elbow: 0.15 }], 0.4]]), look: [0.8, 0] }), C.MER);
    const court = courtRow(g, [-200, -40, 120, 280, 440], 860, 0.72, (i) => ({ ex: g > L.see ? 'shock' : 'neutral', look: [0.8, 0.1] })) + courtRow(g, [1820, 1980, 2140], 860, 0.72, (i) => ({ ex: g > L.see ? 'shock' : 'neutral', look: [-0.8, 0.1] }), 2);
    const TK = [[0, -300], [L.tray - 0.3, 2400, 5.0]], Sv = g > L.tray - 0.3 && g < L.tray + 4.7 ? figure(T(g, TK, (u) => u), 905, 0.86, { ...live(g, 22), arm3: [HOLDF, HOLDF], look: [0.8, 0], lift: walk(g, TK).walk.lift }, C.COURT[5]) : null;
    // the cup: Brask's hand -> Kael's hands -> knocked: spins through the air to the marble at the king's boots
    const handsK = [(Kf.hL[0] + Kf.hR[0]) / 2, (Kf.hL[1] + Kf.hR[1]) / 2 - 10];
    let cupV = '';
    if (g > L.raises - 0.3 && g < L.handsKael + 0.4) cupV = W.goblet(Bf.hR[0], Bf.hR[1] - 8, 0.8);
    else if (g >= L.handsKael + 0.4 && g < L.hitCup) cupV = W.goblet(handsK[0], handsK[1], 0.8);
    else if (g >= L.hitCup && g < L.marble) { const k = clamp((g - L.hitCup) / (L.marble - L.hitCup)); cupV = W.goblet(lerp(handsK[0], 1560, k), lerp(handsK[1], 900, k) - 200 * Math.sin(Math.PI * k), 0.8, '#d8a838', '#7a1a2a', k * 720); }
    else if (g >= L.marble) cupV = `<g transform="translate(1540 898) rotate(100)">${W.goblet(0, 0, 0.8, '#d8a838', 'none')}</g>`;
    const wine = g > L.marble ? W.splash(1600, 905, clamp((g - L.marble) / 0.3), '#5a1020', 200) : '', sm1 = g > L.smoke - 0.3 ? W.smoke(1600, 890, g, clamp((g - L.smoke + 0.3) / 0.6)) : '';
    // the baby: in the queen's arms -> thrown forward at the cup -> lands in Kael's arms
    const MP = heldPos(Mf); let babyV = '';
    if (!thrown) babyV = held(Mf, g, g > L.shake ? 'angry' : 'focus', g > L.shake && g < L.black4 ? [Math.sin(g * 12) * 0.8, -0.2] : [0.8, -0.2], {}, 'skinTan') + fistSpoon(MP[0], MP[1], 0.36, blackK(g, L.black4, 0.5));
    else { const tgt = [handsK[0] - 20, handsK[1] + 20], k = sm(flyK), x = lerp(MP[0], tgt[0], k), y = lerp(MP[1], tgt[1], k) - 140 * Math.sin(Math.PI * k);
      babyV = babyS(x, y, 0.36, g, g > L.see ? 'focus' : 'angry', [0.8, 0], { mouth: g < L.marble ? 'open' : undefined }) + fistSpoon(x, y, 0.36, 1); }
    const c = cam([[L.c7, C_(0.9, 0.95, 960, 960, 560, 560)], [L.kneels, C_(1.7, 1.8, 1300, 1300, 620, 620)], [L.carries, C_(1.6, 1.7, 760, 760, 600, 600)], [L.tray, C_(1.1, 1.15, 1000, 1000, 580, 580)], [L.raises, C_(1.6, 1.7, 1150, 1150, 520, 520)], [L.rim, C_(1.4, 1.45, 1000, 1000, 560, 560)], [L.shake, C_(2.6, 2.8, MP[0], MP[0], MP[1] - 20, MP[1] - 20)], [L.throw, C_(1.2, 1.25, 1100, 1100, 600, 600)], [L.marble, C_(1.9, 2.0, 1560, 1560, 760, 760)], [L.see, C_(0.95, 1.0, 960, 960, 560, 560)], [L.poison, C_(1.8, 1.9, 700, 700, 480, 480)]], g);
    const cues = [{ t: L.guests + 0.1, d: 2.0, kind: 'counter', side: 'topRight', label: 'GUESTS: ', n: 300, scale: 0.75 }, { t: L.black4, d: 1.6, kind: 'object', side: 'right', svg: W.spoonBig(1), label: 'POISON', scale: 0.7 }];
    const behindKael = Kf.svg + crownOn(Kf, 1.5, 6);
    return compose(S, c, court + Af.svg + crownOn(Af) + behindKael + Bf.svg + Mf.svg + crownOn(Mf, 0.95) + (Sv ? Sv.svg + W.tray((Sv.hL[0] + Sv.hR[0]) / 2, (Sv.hL[1] + Sv.hR[1]) / 2 - 8, 0.8) : '') + wine + sm1 + cupV + babyV)
      + tagAt(c, Bf, 'BRASK', 'THE CHANCELLOR', g, L.raises, L.handsKael) + (g > L.throw && g < L.marble ? big('BONK!', g, L.hitCup, 200, 110, '#f4d060') : '') + flash(g, L.hitCup, 0.12) + cueLayer(g, cues) + vig(0.5); }
  if (g < L.gates) { const S = W.corridor(g, { door: 1300, open: g > L.behind ? clamp((g - L.behind) / 0.6) : 0 }); // Brask runs; the queen's hand on the door; guards and Fenn in chains behind it
    const BK = [[0, 300], [L.run, 980, 1.2]], Bf = figure(T(g, BK, sm), 905, 0.9, { ...live(g, 9), ex: g > L.handDoor ? 'shock' : 'worried', arm3: [{ fwd: 0.6, out: 0.3, elbow: 1.4 }, { fwd: -0.4, out: 0.3, elbow: 1.4 }], look: [0.8, 0], lift: walk(g, BK).walk.lift, bob: walk(g, BK).walk.bob }, C.BRASK);
    const Mf = figure(1500, 905, 0.9, P_('mer', g, 4, { ex: 'angry', arm3: [{ fwd: 0.95, out: 0.5, elbow: 0.4 }, R0], look: [-0.8, 0] }), C.MER);
    const open = g > L.behind + 0.3;
    const gs = open ? [1180, 1420].map((x, i) => guard(x, g, i, { ex: 'angry', look: [-0.8, 0] }).svg).join('') : '';
    const Ff = open ? figure(1300, 905, 0.88, { ...live(g, 21), ex: 'worried', arm3: [{ fwd: 0.6, out: 0.1, elbow: 1.2, inward: 0.9 }, { fwd: 0.6, out: 0.1, elbow: 1.2, inward: 0.9 }], look: [-0.6, 0] }, C.FENN) : null;
    const c = cam([[L.run, C_(1.2, 1.25, 1000, 1100, 560, 560)], [L.handDoor, C_(1.7, 1.8, 1450, 1450, 560, 560)], [L.behind, C_(1.3, 1.35, 1200, 1200, 560, 560)], [L.listened, C_(2.0, 2.1, 1500, 1500, 500, 500)]], g);
    return compose(S, c, gs + (Ff ? Ff.svg + W.chains(Ff.hL, Ff.hR) : '') + Bf.svg + Mf.svg + crownOn(Mf, 0.95)) + vig(0.55); }
  const S = W.gates(g); // Brask led out in chains past the citizens; the crowd turns its back
  const BK = [[0, 300], [L.gates, 960, 3.0]], bx = T(g, BK, sm), bw = walk(g, BK);
  const Bf = figure(bx, 905, 0.9, P_('brask', g, 9, { ex: 'worried', arm3: [{ fwd: 0.6, out: 0.1, elbow: 1.2, inward: 0.9 }, { fwd: 0.6, out: 0.1, elbow: 1.2, inward: 0.9 }], look: [0, 0.3], lift: bw.walk.lift }), C.BRASK);
  const gs = [bx - 190, bx + 190].map((x, i) => figure(x, 905, 0.86, { ...live(g, 50 + i), ex: 'neutral', arm3: [R0, R0], look: [0.6, 0], lift: bw.walk.lift }, C.GUARDS[i]).svg).join('');
  const turned = g > L.backs + 0.3;
  const crowd = [-500, -340, -180, 1600, 1760, 1920, 2080].map((x, i) => figure(x + 300, 860, 0.72, { ...live(g, 90 + i), ex: 'angry', arm3: [R0, R0], look: [x < 960 ? 0.6 : -0.6, 0], backView: turned && g > L.backs + 0.3 + i * 0.12 }, C.COURT[i % 6]).svg).join('');
  const c = cam([[L.gates, C_(1.0, 1.05, 700, 960, 560, 560)], [L.order, C_(2.0, 2.1, 960, 960, 480, 480)], [L.backs, C_(1.0, 1.0, 960, 960, 560, 560)]], g);
  return compose(S, c, crowd + gs + Bf.svg + W.chains(Bf.hL, Bf.hR)) + bigOn('THE BELL DOES NOT RING', g, L.noCeremony + 0.4, L.order, 200, 60, '#f4d060') + vig(0.5); }

// ---------- VIII · Second Life ----------
function ch8(g) {
  if (g < L.freed) { const S = W.hall(g, { throne: true }); // the king alone on the throne, unable to look at a cup
    const Af = figure(960, 905, 0.9, { ...live(g, 2), ex: 'worried', stance: 'sitChair', noChair: true, arm3: [R0, R0], look: g > L.noWine ? [-0.9, 0.4] : [0, 0.4] }, C.ALDRIC);
    const c = cam([[L.c8, C_(1.2, 1.3, 960, 960, 560, 560)], [L.rang3, C_(1.5, 1.6, 960, 960, 540, 540)], [L.noWine, C_(1.9, 2.0, 1060, 1060, 580, 580)]], g);
    return compose(S, c, Af.svg + crownOn(Af) + W.table(1120, 1300, 760) + W.goblet(1210, 760, 0.8)) + cueLayer(g, [{ t: L.rang3, d: 2.6, kind: 'card', side: 'left', svg: [-110, 0, 110].map((x) => `<g transform="translate(${x} -40) scale(0.45)">${W.bell(0, 0)}</g>`).join(''), title: 'THREE TOLLS', col: '#3a3436', scale: 0.7 }]) + vig(0.6); }
  if (g < L.crowned) { const sub = g < L.regency; // Fenn freed (weeps); the queen opens every dish
    if (sub) { const S = W.corridor(g); const Ff = figure(960, 905, 0.88, { ...live(g, 21), ex: 'worried', arm3: [Q.face, Q.face], look: [0, 0.3] }, C.FENN), G1 = guard(1250, g, 1, { arm3: [R0, HOLDF] });
      const tears = [0, 1].map((i) => `<path d="M ${f(Ff.head[0] + (i ? 22 : -22))} ${f(Ff.head[1] + 10 + ((g * 60 + i * 20) % 40))} q 4 8 0 12 q -4 -4 0 -12" fill="#8ac8f0"/>`).join('');
      return compose(S, cam([[L.freed, C_(1.6, 1.7, 1060, 1060, 560, 560)]], g), Ff.svg + tears + G1.svg + `<g transform="translate(${f(G1.hR[0])} ${f(G1.hR[1])})">${W.chains([-30, 0], [30, 0])}</g>`) + vig(0.5); }
    const S = W.hall(g, { table: [300, 1640] });
    const Mf = figure(960, 905, 0.9, P_('mer', g, 4, { ex: 'focus', arm3: A(g, [[0, [R0, R0]], [L.opens - 0.6, [R0, { fwd: 1.0, out: 0.45, elbow: 0.3 }], 0.5], [L.opens + 0.2, [R0, { fwd: 1.4, out: 0.5, elbow: 0.5 }], 0.6]]), look: [0.3, 0.7] }), C.MER);
    const lift = g > L.opens - 0.1, lx = lift ? Mf.hR[0] : 1060, ly = lift ? Math.min(640, Mf.hR[1] - 20) : 640;
    const dish = `<ellipse cx="1060" cy="700" rx="90" ry="16" fill="#c8ccd4" stroke="${OUT}" stroke-width="4"/><path d="M ${f(lx - 70)} ${f(ly + 56)} Q ${f(lx)} ${f(ly - 10)} ${f(lx + 70)} ${f(ly + 56)} Z" fill="#d8dce4" stroke="${OUT}" stroke-width="4"/>`;
    return compose(S, cam([[L.regency, C_(1.3, 1.4, 1000, 1000, 560, 560)], [L.opens, C_(2.0, 2.1, 1040, 1040, 620, 620)]], g), Mf.svg + crownOn(Mf, 0.95) + W.table(300, 1640) + dish + (g > L.opens + 0.4 ? W.spoon(1030, 680, -30, 0, 1) : '')) + tagAt(c0(), Mf, 'QUEEN MER', 'REGENT', g, L.regency + 0.3, L.opens) + (g > L.silent ? big('THE BELL GOES SILENT', g, L.silent + 0.2, 200, 70, '#f4d060') : '') + vig(0.5); }
  if (g < L.yearLater) { const S = W.hall(g, { throne: true }); // that night: Kael crowned; Dorrit tucks the crown into place; he smiles at you
    const Kf = figure(960, 905, 0.66, { ...live(g, 10), ex: g > L.smiles ? 'smile' : 'neutral', arm3: [R0, R0], look: g > L.smiles ? [-0.8, 0.2] : [0, 0.2] }, C.KAEL);
    const DK = [[0, 760], [L.tucks - 0.4, 840, 0.5]], Df = figure(T(g, DK, sm), 905, 0.66, { ...live(g, 11), ex: 'smile', arm3: A(g, [[0, [R0, R0]], [L.tucks, [R0, Q.reachUp], 0.4], [L.tucks + 1.4, [R0, R0], 0.5]]), look: [0.7, -0.3] }, C.DORRIT);
    const tilt = g < L.tucks + 0.6 ? -14 : 0, crownD = W.crown(Kf.head[0] - (tilt ? 8 : 0), Kf.head[1] - Kf.headR * 0.7, Kf.headR * 1.5);
    const Mf = figure(400, 905, 0.9, { ...live(g, 4), ex: 'smile', arm3: [CRADLE, CRADLE], look: [0.8, 0] }, C.MER), bp = heldPos(Mf);
    const c = cam([[L.crowned, C_(1.7, 1.8, 920, 920, 560, 560)], [L.smiles, C_(1.05, 1.1, 700, 700, 560, 560)]], g);
    return compose(S, c, Mf.svg + crownOn(Mf, 0.95) + held(Mf, g, 'smile', [0.8, -0.2], {}, 'skinTan') + fistSpoon(bp[0], bp[1], 0.36) + Kf.svg + `<g transform="rotate(${tilt} ${f(Kf.head[0])} ${f(Kf.head[1])})">${crownD}</g>` + Df.svg) + tagAt(c, Kf, 'KING KAEL', '', g, L.crowned + 0.6, L.tucks) + vig(0.5); }
  const S = W.garden(g); // a year later: the garden, a butterfly, Kael on the grass
  const PK = [[0, 600], [L.yearLater + 0.6, 900, 3.0], [L.kaelSits, 1000, 2.0]], px = T(g, PK, sm), moving = g < L.kaelSits + 2.0;
  const Pf = pip(px, 905, 0.55, g, { ex: g > L.gurgle ? 'smile' : 'focus', look: [0.6, -0.6], arm3: moving ? crawlArms(g) : [R0, { fwd: 2.4, out: 0.3, elbow: 0.2 }], bob: moving ? Math.abs(Math.sin(g * 7)) * 4 : 0 });
  const Kf = figure(1340, 905, 0.66, P_('kael', g, 10, { ex: 'smile', stance: 'sitFloor', arm3: [R0, R0], look: [-0.8, 0.2] }), C.KAEL);
  const bx = px + 160 + 60 * Math.sin(g * 1.3), by = 600 + 50 * Math.sin(g * 2.1);
  const end = g > L.tellMe;
  const c = cam([[L.yearLater, C_(1.2, 1.3, 1000, 1000, 600, 600)], [L.kaelSits, C_(1.4, 1.45, 1160, 1160, 640, 640)], [L.gurgle, C_(2.4, 2.6, px, px, 760, 760)], [L.gurgle + 1.2, C_(1.5, 1.55, 1160, 1160, 640, 640)], [L.tellMe, C_(1.2, 1.2, 1100, 1100, 600, 600)]], g);
  return compose(S, c, Pf.svg + W.spoon(Pf.hL[0], Pf.hL[1] - 8, -20, 0, 0.8) + W.butterfly(bx, by, g) + Kf.svg) + (g > L.gurgle && g < L.gurgle + 1.2 ? big('GOO!', g, L.gurgle + 0.1, 200, 100, '#f4d060') : '')
    + (end ? `<rect width="1920" height="1080" fill="#1a1210" opacity="${f(0.55 * sm((g - L.tellMe) / 0.8))}"/>` + big('WOULD YOU HAVE TAKEN THE CROWN?', g, L.tellMe + 0.6, 540, 70) : '') + vig(0.4); }
const c0 = () => camAt(1.35, 1000, 560);

// ---------- router: HUD, chapter cards, captions, dips ----------
const CH = [[0, ch1, 'I · The Hook', { day: 'CORONATION', left: 'IN 6 DAYS', known: 3 }], [L.c2, ch2, 'II · The Spoon', { day: 'MONDAY', left: '5 DAYS', known: 3 }], [L.c3, ch3, 'III · Fenn', { day: 'TUESDAY', left: '4 DAYS', known: 3 }],
  [L.c4, ch4, 'IV · Iseult', { day: 'WEDNESDAY', left: '3 DAYS', known: 3 }], [L.c5, ch5, 'V · The Pattern', { day: 'THURSDAY', left: '2 DAYS', known: 2 }], [L.c6, ch6, 'VI · The Offer', { day: 'FRIDAY', left: '1 DAY', known: 2 }],
  [L.c7, ch7, 'VII · The Feast', { day: 'SATURDAY · CORONATION', left: '0 DAYS', known: 2 }], [L.c8, ch8, 'VIII · Second Life', { day: 'AFTERWARDS', left: '', known: 0 }]];
export const CUTS = Object.values(L).sort((a, b) => a - b);
export function draw(g) { let i = 0; while (i < CH.length - 1 && g >= CH[i + 1][0] - 0.25) i++;
  let v = CH[i][1](g); const t0 = CH[i][0];
  if (i > 0 && g < t0 + 0.2) v += `<rect width="1920" height="1080" fill="#000" opacity="${f(1 - clamp((g - (t0 - 0.25)) / 0.45))}"/>`;
  const inTitle = i === 0 && g > L.title - 0.1, h = { ...CH[i][3] };
  if (i === 3 && g > L.toll2 + 0.6) h.known = 2; if (i === 7 && g > L.yearLater) h.day = 'ONE YEAR LATER';
  const pulse = (i > 0 ? Math.max(0, 1 - (g - t0) / 0.5) : 0) + [L.toll2 + 0.6].reduce((p, t) => Math.max(p, Math.max(0, 1 - Math.abs(g - t) / 0.4)), 0);
  const goal = i === 7 ? 'KAEL WAS CROWNED ✓' : g > L.spoonFist + 1 ? 'KAEL LIVES TO BE CROWNED' : '';
  if (!inTitle && g > L.three) v += goalHUD({ ...h, of: 3, label: 'HEIRS AHEAD OF YOU', goal, pulse });
  if (i > 0 && g > t0 && g < t0 + 2.2) { const tk = sm((g - t0 - 0.15) / 1.0), op = clamp((g - t0) / 0.3) * clamp((t0 + 2.2 - g) / 0.4), title = CH[i][2].split(' · ')[1].toUpperCase();
    v += `<g opacity="${f(op)}"><rect x="0" y="420" width="1920" height="200" fill="#1a1210" opacity=".35"/><text x="960" y="545" text-anchor="middle" font-family="DejaVu Serif, Liberation Serif" font-weight="bold" font-size="76" letter-spacing="${f(28 - 18 * tk)}" fill="#f6eedc" stroke="${OUT}" stroke-width="9" paint-order="stroke">${title}</text></g>`; }
  const s = SPEAK.find((x) => g >= x.start - 0.05 && g < x.end + 0.35); if (s && !inTitle) { const parts = LINES[s.id].split(/(?<=[.…])\s+/), tot = parts.reduce((a, p) => a + p.length, 0); let acc = 0, txt = parts[parts.length - 1]; const u = (g - s.start) / (s.end - s.start) * tot;
    for (const p of parts) { acc += p.length; if (u < acc) { txt = p; break; } } v += quoteCap(txt.replace(/,$/, ''), clamp((g - s.start + 0.05) / 0.2) * clamp((s.end + 0.35 - g) / 0.25)); }
  if (g < 4.5) v += `<g opacity="${f(clamp((4.5 - g) / 0.6))}"><text x="960" y="1040" text-anchor="middle" font-family="Liberation Sans" font-size="24" fill="#fff" opacity=".8">An original animated story. Narration and voices are AI-generated.</text></g>`;
  return v; }
export const mbAt = (g) => { for (const c of CUTS) if (g - c >= 0 && g - c < 2 / 30) return 1; return [L.hitCup, L.bowlDrop, L.throw].some((t) => Math.abs(g - t) < 0.3) ? 3 : 1; };
