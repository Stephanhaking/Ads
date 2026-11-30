import { makeRenderer } from '../ifsuperpower/src/core.mjs';
import { setDefs } from '../ifsuperpower/src/sets/sets.mjs';
import { figure, baby } from '../ifsuperpower/src/characters/figure.mjs';
import * as SETS from './src/sets.mjs';
import * as C from './src/cast.mjs';
import { compose, camAt, alive, P } from './src/base.mjs';
import { lampDefs, starLamp, cake, stopwatch, clipboard, hud, bubble } from './src/props.mjs';
const R = await makeRenderer(); await R.page.evaluate((d) => { document.querySelector('svg defs').insertAdjacentHTML('beforeend', d); }, setDefs() + lampDefs);
const names = ['party', 'backyard', 'maternity', 'purpleRoom', 'clinic', 'studio', 'bathroom', 'living', 'park', 'track', 'carNight'];
for (const n of names) { const html = R.frameSVG(() => { const S = n === 'park' ? SETS.park(1, n === 'park' && process.argv[2] === 'rain' ? 1 : 0) : SETS[n](1, n === 'purpleRoom' ? 0.8 : 0);
  const ch = figure(700, 900, 0.95, alive(1, 3, 'smug', P.toast), C.DEREK22).svg + figure(1150, 920, 0.9, alive(1, 4, 'shock'), C.YOU22).svg + (n === 'purpleRoom' ? starLamp(1300, 700, 1.2, 1, 1) : '') + (n === 'party' ? cake(960, 960, 0.9, 3, 1, 1) : '');
  return compose(S, camAt(1, 960, 600), ch) + (S.rain ? S.rain(1) : '') + hud({ chap: 'I · Not You', age: 0, grudge: 82 }, 1) + bubble(1150, 260, 520, 170, 1080, 520, 'NOT YOU!', 0, 2); }, [1]);
  await R.shot(html, `/tmp/claude-0/-home-user-Ads/39da0d2d-0a28-5f4d-8f2b-387f68a03331/scratchpad/set_${n}.png`); }
await R.close(); console.log('ok');
