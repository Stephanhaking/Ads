// node src/render.mjs --sheet [--every 2.5]   -> build/sheets/sheet_XX.png (a still every N seconds)
// node src/render.mjs --range FROM TO           -> build/frames/NNNNN.png (run several in parallel)
// node src/render.mjs --stills 12.5,40          -> build/stills/
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { makeRenderer } from '../../ifsuperpower/src/core.mjs';
import { setDefs } from '../../ifsuperpower/src/sets/sets.mjs';
import { draw, mbAt, DURATION } from './film.mjs';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), FPS = 30, TOTAL = Math.ceil(DURATION * FPS);
const args = process.argv.slice(2), arg = (k) => { const i = args.indexOf('--' + k); return i < 0 ? null : args[i + 1]; };
const R = await makeRenderer(); await R.page.evaluate((d) => { document.querySelector('svg defs').insertAdjacentHTML('beforeend', d); }, setDefs());
const html = (n) => { const g = n / FPS, mb = mbAt(g); return R.frameSVG((gg) => draw(gg), Array.from({ length: mb }, (_, k) => g - (k / mb) * (0.5 / FPS))); };
const t0 = Date.now(); let cnt = 0;
if (args.includes('--sheet')) { const dir = path.join(ROOT, 'build', 'sheets'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const ev = +(arg('every') || 2.5), files = [];
  for (let g = 0.5; g < DURATION; g += ev) { const file = path.join(dir, `f${String(Math.round(g * 10)).padStart(5, '0')}.png`); await R.shot(html(Math.round(g * FPS)), file); files.push([file, g]); cnt++; }
  for (let i = 0; i < files.length; i += 20) { const part = files.slice(i, i + 20), inputs = part.flatMap(([p]) => ['-i', p]);
    const fl = part.map(([, g], j) => `[${j}]scale=480:270,drawtext=text='${Math.floor(g / 60)}\\:${String(Math.floor(g % 60)).padStart(2, '0')}':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.5[s${j}]`).join(';') + ';' + part.map((_, j) => `[s${j}]`).join('') + `xstack=inputs=${part.length}:layout=` + part.map((_, j) => `${(j % 4) * 480}_${Math.floor(j / 4) * 270}`).join('|') + (part.length < 20 ? ':fill=black' : '');
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...inputs, '-filter_complex', fl, path.join(dir, `sheet_${String(i / 20 + 1).padStart(2, '0')}.png`)]); } }
if (arg('range')) { const from = +arg('range'), to = Math.min(TOTAL, +args[args.indexOf('--range') + 2]), dir = path.join(ROOT, 'build', 'frames'); fs.mkdirSync(dir, { recursive: true });
  for (let n = from; n < to; n++) { const file = path.join(dir, `${String(n).padStart(5, '0')}.png`); if (fs.existsSync(file)) continue; await R.shot(html(n), file); cnt++; } }
if (arg('stills')) { const dir = path.join(ROOT, 'build', 'stills'); fs.mkdirSync(dir, { recursive: true }); for (const s of arg('stills').split(',')) { await R.shot(html(Math.round(+s * FPS)), path.join(dir, `${s}.png`)); cnt++; } }
await R.close(); console.log(`${cnt} frames, ${((Date.now() - t0) / Math.max(1, cnt)).toFixed(0)} ms/frame; total ${TOTAL}`);
