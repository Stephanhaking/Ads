// Shared scene helpers: compose depth planes, camera, poses, holding the baby.
import { f, clamp, lerp, sm, easeInOut, easeOut, rand, blink, breath, spring } from '../../ifsuperpower/src/lib/util.mjs';
import { layer, useCam, grade } from '../../ifsuperpower/src/lib/components.mjs';
export function compose(S, cam, chars, o = {}) {
  useCam(cam);
  let v = layer(0.15, S.sky, cam) + layer(0.35, S.mid, cam, { filter: 'farblur' }) + (S.back ? layer(0.7, S.back, cam) : '') + layer(1, (S.floor || '') + chars + (o.front || ''), cam);
  if (o.fg) v += layer(1.25, o.fg, cam);
  if (o.over) v += o.over;
  return v + grade();
}
export const camAt = (z, cx, cy, extra = {}) => ({ z, cx, cy, ax: 960, ay: 540, ...extra });
export const still = (ex, arms) => ({ arms: arms || [[0.16, -0.3], [0.16, -0.3]], ex });
// poses
export const P = {
  rest: [[0.16, -0.3], [0.16, -0.3]],
  hips: [[0.9, -1.9], [0.9, -1.9]],
  cradle: [[0.35, -2.2], [0.35, -2.2]],          // forearms in front of the chest (holding a baby)
  toast: [[0.16, -0.3], [2.3, 0.5]],             // right hand up with a glass
  point: [[0.16, -0.3], [1.5, 0.05]],
  wave: [[0.16, -0.3], [2.6, 0.6]],
  cheer: [[2.6, 0.3], [2.6, 0.3]],
  reach: [[1.2, -0.2], [1.2, -0.2]],
  shrug: [[0.7, -0.9], [0.7, -0.9]],
  holdOut: [[1.0, -0.9], [1.0, -0.9]],           // both hands forward (offering)
  clap: (t) => [[1.05, -1.45 - 0.25 * Math.abs(Math.sin(t * 14))], [1.05, -1.45 - 0.25 * Math.abs(Math.sin(t * 14))]],
};
// an idle, alive pose: breathing, seeded blinks, small sway; never fully static
// who speaks when (story/speak.json): the speaker lip-syncs from their own voice and nods on stresses; everyone else
// listens (small nods, eyes to the side). NOW is the global film time, set by the shot router every frame.
import fs from 'fs';
const SPEAK = (() => { try { return JSON.parse(fs.readFileSync(new URL('../story/speak.json', import.meta.url))); } catch (e) { return []; } })();
const SEEDS = { derek: [2], maya: [3], linda: [7], okafor: [8], brad: [9], coach: [11], priya: [12], kid: [62, 61] };
let NOW = 0; export const setNow = (g) => { NOW = g; };
export const speakingNow = () => SPEAK.find((s) => NOW >= s.start && NOW < s.end);
export function talkFor(seed) { const s = speakingNow(); if (!s) return null; const mine = (SEEDS[s.who] || []).includes(seed);
  if (!mine) return { listen: true, headLag: [0, 2.5 * Math.max(0, Math.sin(NOW * 2.4 + seed))] };
  const i = Math.floor((NOW - s.start) * 30), e = s.env, lv = e[i] || 0, d = lv - (e[i - 2] || 0);
  return { mouth: lv > 0.5 ? 'open' : lv > 0.22 ? 'o' : lv > 0.08 ? 'smile' : 'neutral', headLag: [0, -Math.max(0, d) * 10], tilt: 0.025 * Math.sin(NOW * 5.3) }; }
export const alive = (t, seed, ex, arms, extra = {}) => { const base = { arms: arms || P.rest, ex, blink: blink(t, seed), breath: breath(t, seed), tilt: 0.012 * Math.sin(t * 0.8 + seed), look: [0.15 * Math.sin(t * 0.6 + seed), 0], headLag: [0, 0] };
  const tk = talkFor(seed); const o = { ...base, ...extra };
  if (tk) { if (tk.mouth && !extra.mouth) o.mouth = tk.mouth; o.headLag = [(o.headLag || [0, 0])[0] + tk.headLag[0], (o.headLag || [0, 0])[1] + tk.headLag[1]]; if (tk.tilt) o.tilt = (o.tilt || 0) + tk.tilt; }
  return o; };
// walk: contact/passing, counter-rotating shoulders, arms opposite to legs, two dips per cycle, head/hair follow-through
export const walkP = (t, sp = 7, amp = 0.55) => { const p = t * sp, sL = Math.sin(p);
  return { lift: [Math.pow(Math.max(0, -sL), 1.4) * amp, Math.pow(Math.max(0, sL), 1.4) * amp], bob: 7 * (1 - Math.cos(2 * p)) / 2, tilt: -0.035 * sL,
    arms: [[0.16 + 0.22 * Math.max(0, sL), -0.3 - 0.8 * Math.max(0, sL)], [0.16 + 0.22 * Math.max(0, -sL), -0.3 - 0.8 * Math.max(0, -sL)]],
    headLag: [-2 * sL, 3 * Math.cos(2 * p)], hairLag: [-3 * Math.cos(p), 2 * Math.sin(2 * p)], blink: blink(t, 13) }; };
export const runP = (p) => ({ arms: [[0.3 + 1.0 * Math.max(0, Math.sin(p)), -2.2 * Math.max(0.35, Math.sin(p))], [0.3 + 1.0 * Math.max(0, -Math.sin(p)), -2.2 * Math.max(0.35, -Math.sin(p))]], lift: [Math.max(0, -Math.sin(p)), Math.max(0, Math.sin(p))], bob: Math.abs(Math.cos(p)) * 14, tilt: Math.sin(p) * 0.04 });
export { f, clamp, lerp, sm, easeInOut, easeOut, rand, blink, breath, spring };
