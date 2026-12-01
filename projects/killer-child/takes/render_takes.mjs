// node takes/render_takes.mjs [--stills 1,2,3] -> takes/Teste_killer_30s_360p.mp4 (voices + original sfx/ambience)
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { makeRenderer } from '../../ifsuperpower/src/core.mjs';
import { setDefs } from '../../ifsuperpower/src/sets/sets.mjs';
import { draw, TOTAL, VOICES, STARTS } from './takes.mjs';
const D = path.dirname(fileURLToPath(import.meta.url)), FPS = 30, N = Math.round(TOTAL * FPS);
const R = await makeRenderer(); await R.page.evaluate((d) => { document.querySelector('svg defs').insertAdjacentHTML('beforeend', d); }, setDefs());
const st = process.argv.indexOf('--stills');
const list = st > 0 ? process.argv[st + 1].split(',').map((s) => Math.round(+s * FPS)) : Array.from({ length: N }, (_, i) => i);
fs.mkdirSync(path.join(D, 'frames'), { recursive: true });
for (const n of list) await R.shot(R.frameSVG((g) => draw(g), [n / FPS]), path.join(D, 'frames', `${String(n).padStart(4, '0')}.png`));
await R.close();
if (st < 0) {
  execFileSync('python3', [path.join(D, 'sfx.py'), String(TOTAL), STARTS.join(','), path.join(D, 'amb.wav')]);
  const inputs = VOICES.flatMap(([n]) => ['-i', path.join(D, 'voices', n + '.wav')]).concat(['-i', path.join(D, 'amb.wav')]);
  const fl = VOICES.map(([, o], i) => `[${i}]aresample=48000,pan=stereo|c0=c0|c1=c0,adelay=${Math.round(o * 1000)}|${Math.round(o * 1000)}[v${i}]`).join(';') + `;[${VOICES.length}]volume=0.9[amb];` + VOICES.map((_, i) => `[v${i}]`).join('') + `[amb]amix=inputs=${VOICES.length + 1}:normalize=0,apad,atrim=0:${TOTAL},alimiter=limit=0.7:level=false[a]`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', fl, '-map', '[a]', path.join(D, 'track.wav')]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(D, 'frames', '%04d.png'), '-i', path.join(D, 'track.wav'), '-vf', 'scale=640:360:flags=lanczos', '-c:v', 'libx264', '-crf', '22', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', path.join(D, 'Teste_killer_30s_360p.mp4')]);
}
console.log('done', list.length, 'frames,', TOTAL.toFixed(1), 's');
