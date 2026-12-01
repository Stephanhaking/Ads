import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
import { makeRenderer } from '../../ifsuperpower/src/core.mjs'; import { setDefs } from '../../ifsuperpower/src/sets/sets.mjs';
import { draw, TOTAL } from './opening.mjs';
const D = path.dirname(fileURLToPath(import.meta.url)), FPS = 30, N = Math.round(TOTAL * FPS);
const R = await makeRenderer(); await R.page.evaluate((d) => { document.querySelector('svg defs').insertAdjacentHTML('beforeend', d); }, setDefs());
const st = process.argv.indexOf('--stills'); const list = st > 0 ? process.argv[st + 1].split(',').map((s) => Math.round(+s * FPS)) : Array.from({ length: N }, (_, i) => i);
fs.mkdirSync(path.join(D, 'frames'), { recursive: true });
for (const n of list) await R.shot(R.frameSVG((g) => draw(g), [n / FPS]), path.join(D, 'frames', `${String(n).padStart(4, '0')}.png`));
await R.close();
if (st < 0) { execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(D, 'voice_track30.wav'), '-i', path.join(D, 'amb.wav'), '-filter_complex', '[0]aresample=48000,pan=stereo|c0=c0|c1=c0[v];[1]volume=0.8[a];[v][a]amix=inputs=2:normalize=0,aresample=192000,alimiter=limit=0.5:level=false,aresample=48000[o]', '-map', '[o]', path.join(D, 'track.wav')]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(D, 'frames', '%04d.png'), '-i', path.join(D, 'track.wav'), '-vf', 'scale=1280:720:flags=lanczos', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', path.join(D, 'Killer_primeiros_30s.mp4')]); }
console.log('done', list.length);
