// Direction audit: one still per narrated sentence (at 60 % of the sentence), the sentence burned in under it, so
// every "he kneels / she sits / he takes photos" can be checked against what is actually on screen.
//   node ifsuperpower/tools/audit_sheet.mjs <project dir> [fromSec toSec]   -> <project>/build/audit/audit_XX.png
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
import { makeRenderer } from '../src/core.mjs';
import { setDefs } from '../src/sets/sets.mjs';
const P = path.resolve(process.argv[2]), from = +(process.argv[3] || 0), to = +(process.argv[4] || 1e9);
const { draw } = await import(path.join(P, 'src', 'film.mjs'));
// sentences rebuilt from the (re-timed, post-splice) words.json
const Wd = JSON.parse(fs.readFileSync(path.join(P, 'timeline', 'words.json'))).words, S = []; let cur = [];
for (const w of Wd) { cur.push(w); if (/[.!?]["”]?$/.test(w.word)) { S.push({ start: cur[0].start, end: cur[cur.length - 1].end, text: cur.map((x) => x.word).join(' ') }); cur = []; } }
if (cur.length) S.push({ start: cur[0].start, end: cur[cur.length - 1].end, text: cur.map((x) => x.word).join(' ') });
const D = path.join(P, 'build', 'audit'); fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
const R = await makeRenderer(); await R.page.evaluate((d) => { document.querySelector('svg defs').insertAdjacentHTML('beforeend', d); }, setDefs());
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const files = []; let n = 0;
for (const s of S) { if (s.end < from || s.start > to) continue; const g = s.start + 0.6 * (s.end - s.start), f = path.join(D, `s${String(n++).padStart(3, '0')}.png`);
  const txt = esc((s.text || s.sentence || '').trim()), lines = txt.match(/.{1,58}(\s|$)/g) || [txt];
  await R.shot(R.frameSVG((gg) => draw(gg) + `<rect x="0" y="${1080 - 70 * lines.length - 20}" width="1920" height="${70 * lines.length + 20}" fill="#000" opacity=".82"/>` + lines.map((l, i) => `<text x="30" y="${1080 - 70 * (lines.length - i) + 40}" font-family="Liberation Sans" font-weight="bold" font-size="54" fill="#ffe680">${i ? '' : Math.floor(g / 60) + ':' + String(Math.floor(g % 60)).padStart(2, '0') + '  '}${l.trim()}</text>`).join(''), [g]), f); files.push(f); }
await R.close();
for (let i = 0; i < files.length; i += 12) { const part = files.slice(i, i + 12), inputs = part.flatMap((p) => ['-i', p]);
  const fl = part.map((_, j) => `[${j}]scale=640:360[s${j}]`).join(';') + ';' + part.map((_, j) => `[s${j}]`).join('') + `xstack=inputs=${part.length}:layout=` + part.map((_, j) => `${(j % 3) * 640}_${Math.floor(j / 3) * 360}`).join('|') + (part.length < 12 ? ':fill=black' : '');
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', fl, path.join(D, `audit_${String(i / 12 + 1).padStart(2, '0')}.png`)]); }
console.log(files.length, 'sentences ->', D);
