// node src/render.mjs --stills 6,60,114 [--suffix after]   -> renders/polish/<scene>_<frame>_<suffix>.png
// node src/render.mjs --video out.mp4                        -> every frame, then ffmpeg (30 fps)
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { makeRenderer } from './core.mjs';
import { SCENES } from './scenes/scenes.mjs';
import { setDefs } from './sets/sets.mjs';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), FPS = 30;
const args = {}; for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].slice(2)] = process.argv[i + 1];
let acc = 0; const starts = SCENES.map((s) => { const a = acc; acc += s.dur; return a; }); const TOTAL = Math.round(acc * FPS);
const at = (n) => { const g = n / FPS; let i = SCENES.length - 1; while (i > 0 && g < starts[i]) i--; return [i, g - starts[i]]; };
const R = await makeRenderer();
await R.page.evaluate((d) => { document.querySelector('svg defs').insertAdjacentHTML('beforeend', d); }, setDefs());
function html(n) { const [i, t] = at(n), S = SCENES[i], samples = S.mb ? S.mb(t) : 1;
  const ts = Array.from({ length: samples }, (_, k) => t - (k / samples) * (0.5 / FPS)); // 180° shutter
  let h = R.frameSVG((tt) => S.draw(Math.max(0, tt)), ts);
  if (S.xin && t < S.xin && i > 0) { const P = SCENES[i - 1], k = t / S.xin, e = k * k * (3 - 2 * k);
    h = `<div style="position:absolute;inset:0">${R.frameSVG((tt) => P.draw(tt), [P.dur - S.xin + t])}</div><div style="position:absolute;inset:0;opacity:${e.toFixed(3)}">${h}</div>`; }
  return { h, name: S.name }; }
const t0 = Date.now(); let count = 0;
if (args.stills) { const dir = path.join(ROOT, 'renders', 'polish'); fs.mkdirSync(dir, { recursive: true });
  for (const n of args.stills.split(',').map(Number)) { const { h, name } = html(n); const file = path.join(dir, `${name}_${String(n).padStart(3, '0')}_${args.suffix || 'after'}.png`); await R.shot(h, file); count++; console.log(file); } }
// --pairs label:frame,...  -> renders/polish/<label>_after.png (pairs with <label>_before.png)
if (args.pairs) { const dir = path.join(ROOT, 'renders', 'polish');
  for (const pr of args.pairs.split(',')) { const [lab, n] = pr.split(':'); const t1 = Date.now(); await R.shot(html(+n).h, path.join(dir, `${lab}_after.png`)); count++; console.log(lab, Date.now() - t1, 'ms'); } }
if (args.video) { const dir = path.join(ROOT, 'build', 'frames'); fs.mkdirSync(dir, { recursive: true });
  const from = +(args.from || 0), to = +(args.to || TOTAL);
  for (let n = from; n < to; n++) { await R.shot(html(n).h, path.join(dir, `${String(n).padStart(4, '0')}.png`)); count++; if (n % 60 === 0) console.log('frame', n, '/', TOTAL); }
  if (!args.from) execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, '%04d.png'), '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', args.video]); }
await R.close();
console.log(`${count} frame(s), ${((Date.now() - t0) / Math.max(1, count)).toFixed(0)} ms/frame avg, total ${TOTAL} frames (${(TOTAL / FPS).toFixed(2)} s)`);
