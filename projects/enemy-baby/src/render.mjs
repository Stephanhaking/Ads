// node src/render.mjs --sheet [--every 1]        -> build/sheets/sheet_XX.png (one still per beat, mid-beat)
// node src/render.mjs --range FROM TO             -> build/frames/NNNNN.png (run several in parallel)
// node src/render.mjs --stills 100,2000           -> build/stills/
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { makeRenderer } from '../../ifsuperpower/src/core.mjs';
import { setDefs } from '../../ifsuperpower/src/sets/sets.mjs';
import { lampDefs } from './props.mjs';
import { drawShot } from './film.mjs';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), FPS = 30;
const PLAN = JSON.parse(fs.readFileSync(path.join(ROOT, 'story', 'plan.json'), 'utf8')), SH = PLAN.shots;
const TOTAL = Math.ceil(SH[SH.length - 1].end * FPS) + 15;
const args = process.argv.slice(2), arg = (k) => { const i = args.indexOf('--' + k); return i < 0 ? null : args[i + 1]; };
const shotAt = (g) => { let lo = 0; for (let i = 0; i < SH.length; i++) if (SH[i].start <= g) lo = i; return SH[lo]; };
const MB = (s) => s.sec === 'race' && /field day|Faster than|learned to run|Theo falls|Everyone runs/i.test(s.line) ? 3 : 1;
const R = await makeRenderer();
await R.page.evaluate((d) => { document.querySelector('svg defs').insertAdjacentHTML('beforeend', d); }, setDefs() + lampDefs);
const html = (n) => { const g = n / FPS, s = shotAt(g), info = { ...s, dur: s.end - s.start }, mb = MB(s);
  const ts = Array.from({ length: mb }, (_, k) => g - (k / mb) * (0.5 / FPS));
  return R.frameSVG((gg) => drawShot(info, Math.max(0, gg - s.start), gg), ts); };
const t0 = Date.now(); let cnt = 0;
if (args.includes('--sheet')) { const dir = path.join(ROOT, 'build', 'sheets'); fs.mkdirSync(dir, { recursive: true });
  const only = arg('shots') ? arg('shots').split(',') : null; const list = SH.filter((s) => !only || only.includes(s.id));
  const files = [];
  for (const s of list) { const n = Math.round(((s.start + s.end) / 2) * FPS), file = path.join(dir, `${s.id}.png`); await R.shot(html(n), file); files.push(file); cnt++; }
  for (let i = 0; i < files.length; i += 20) { const part = files.slice(i, i + 20), inputs = part.flatMap((p) => ['-i', p]);
    const fl = part.map((_, j) => `[${j}]scale=480:270[s${j}]`).join(';') + ';' + part.map((_, j) => `[s${j}]`).join('') + `xstack=inputs=${part.length}:layout=` + part.map((_, j) => `${(j % 4) * 480}_${Math.floor(j / 4) * 270}`).join('|') + (part.length < 20 ? `:fill=black` : '');
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...inputs, '-filter_complex', fl, path.join(dir, `sheet_${String(i / 20 + 1).padStart(2, '0')}.png`)]); } }
if (arg('range')) { const from = +arg('range'), to = Math.min(TOTAL, +args[args.indexOf('--range') + 2]), dir = path.join(ROOT, 'build', 'frames'); fs.mkdirSync(dir, { recursive: true });
  for (let n = from; n < to; n++) { const file = path.join(dir, `${String(n).padStart(5, '0')}.png`); if (fs.existsSync(file)) continue; await R.shot(html(n), file); cnt++; if (n % 300 === 0) console.log('frame', n, '/', TOTAL, new Date().toISOString().slice(11, 19)); } }
if (arg('stills')) { const dir = path.join(ROOT, 'build', 'stills'); fs.mkdirSync(dir, { recursive: true }); for (const n of arg('stills').split(',').map(Number)) { await R.shot(html(n), path.join(dir, `${n}.png`)); cnt++; } }
await R.close(); console.log(`${cnt} frames, ${((Date.now() - t0) / Math.max(1, cnt)).toFixed(0)} ms/frame; total ${TOTAL}`);
