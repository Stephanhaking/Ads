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
  hips: [[0.75, -2.3], [0.75, -2.3]],
  cradle: [[0.35, -2.2], [0.35, -2.2]],          // forearms in front of the chest (holding a baby)
  toast: [[0.16, -0.3], [2.3, 0.5]],             // right hand up with a glass
  point: [[0.16, -0.3], [1.5, 0.05]],
  wave: [[0.16, -0.3], [2.6, 0.6]],
  cheer: [[2.6, 0.3], [2.6, 0.3]],
  reach: [[1.2, -0.2], [1.2, -0.2]],
  shrug: [[0.9, -1.6], [0.9, -1.6]],
  holdOut: [[1.0, -0.9], [1.0, -0.9]],           // both hands forward (offering)
  clap: (t) => [[0.6, -2.3 - 0.2 * Math.abs(Math.sin(t * 14))], [0.6, -2.3 - 0.2 * Math.abs(Math.sin(t * 14))]],
};
// an idle, alive pose: breathing, seeded blinks, small sway; never fully static
export const alive = (t, seed, ex, arms, extra = {}) => ({ arms: arms || P.rest, ex, blink: blink(t, seed), breath: breath(t, seed), tilt: 0.012 * Math.sin(t * 0.8 + seed), look: [0.15 * Math.sin(t * 0.6 + seed), 0], ...extra });
export const walkP = (t, sp = 6.5, amp = 0.34) => { const p = t * sp; return { arms: [[0.14 + 0.28 * Math.max(0, Math.sin(p)), -0.35], [0.14 + 0.28 * Math.max(0, -Math.sin(p)), -0.35]], lift: [Math.max(0, -Math.sin(p)) * amp, Math.max(0, Math.sin(p)) * amp], bob: Math.abs(Math.cos(p)) * 8, tilt: Math.sin(p) * 0.018 }; };
export const runP = (p) => ({ arms: [[0.3 + 1.0 * Math.max(0, Math.sin(p)), -2.2 * Math.max(0.35, Math.sin(p))], [0.3 + 1.0 * Math.max(0, -Math.sin(p)), -2.2 * Math.max(0.35, -Math.sin(p))]], lift: [Math.max(0, -Math.sin(p)), Math.max(0, Math.sin(p))], bob: Math.abs(Math.cos(p)) * 14, tilt: Math.sin(p) * 0.04 });
export { f, clamp, lerp, sm, easeInOut, easeOut, rand, blink, breath, spring };
