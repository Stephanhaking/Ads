// node pilot/render.mjs [--stills 1,5,12] -> pilot/Teste_fluido_30s.mp4 (+ pilot/Antes_30s.mp4 and the side-by-side)
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { makeRenderer } from '../../../ifsuperpower/src/core.mjs';
import { setDefs } from '../../../ifsuperpower/src/sets/sets.mjs';
import { draw, mbAt, T0, DUR, K } from './pilot.mjs';
const D = path.dirname(fileURLToPath(import.meta.url)), FPS = 30, N = Math.round(DUR * FPS);
const R = await makeRenderer(); await R.page.evaluate((d) => { document.querySelector('svg defs').insertAdjacentHTML('beforeend', d); }, setDefs());
const st = process.argv.indexOf('--stills');
const list = st > 0 ? process.argv[st + 1].split(',').map((s) => Math.round(+s * FPS)) : Array.from({ length: N }, (_, i) => i);
const out = path.join(D, st > 0 ? 'stills' : 'frames'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
for (const n of list) { const t = n / FPS, mb = mbAt(t); const ts = Array.from({ length: mb }, (_, k) => t - (k / mb) * (0.5 / FPS));
  await R.shot(R.frameSVG((tt) => draw(tt), ts), path.join(out, `${String(n).padStart(4, '0')}.png`)); }
await R.close();
if (st < 0) { const A = path.join(D, '..', 'build', 'mix_full.wav'), F = path.join(D, '..', 'out', 'What_If_You_Were_Reborn_as_Your_Killers_Only_Child.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(out, '%04d.png'), '-ss', String(T0), '-t', String(DUR), '-i', A, '-af', `afade=t=in:d=0.3,afade=t=out:st=${DUR - 0.5}:d=0.5`, '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.join(D, 'Teste_fluido_30s.mp4')]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(29.6 + T0), '-t', String(DUR), '-i', F, '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', path.join(D, 'Antes_30s.mp4')]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(D, 'Antes_30s.mp4'), '-i', path.join(D, 'Teste_fluido_30s.mp4'), '-filter_complex', "[0:v]scale=960:540,drawtext=text='ANTES':x=20:y=20:fontsize=40:fontcolor=white:box=1:boxcolor=black@0.5[a];[1:v]scale=960:540,drawtext=text='DEPOIS':x=20:y=20:fontsize=40:fontcolor=white:box=1:boxcolor=black@0.5[b];[a][b]hstack[v]", '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', path.join(D, 'Antes_vs_Depois_30s.mp4')]); }
console.log('done', list.length, 'frames; keys', JSON.stringify(Object.fromEntries(Object.entries(K).map(([k, v]) => [k, +v.toFixed(2)]))));
