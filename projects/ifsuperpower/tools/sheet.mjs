// Character sheet check: every character from the style system on a neutral ground.
import { makeRenderer } from '../src/core.mjs';
import { figure, baby, KID, BULLY, DOCTOR } from '../src/characters/figure.mjs';
import { layer, useCam } from '../src/lib/components.mjs';
const R = await makeRenderer();
const out = process.argv[2] || '/tmp/sheet.png', z = +(process.argv[3] || 1), cx = +(process.argv[4] || 960), cy = +(process.argv[5] || 540);
const html = R.frameSVG(() => { const cam = useCam({ z, cx, cy, ax: 960, ay: 540 });
  const st = (ex, arms) => ({ arms: arms || [[0.18, -0.15], [0.18, -0.15]], ex });
  const chars = figure(330, 900, 1.0, st('angry'), KID).svg + figure(720, 900, 1.2, st('smug', [[2.3, 0.2], [0.25, -0.2]]), BULLY).svg + figure(1150, 940, 1.0, st('neutral'), DOCTOR).svg + baby(1600, 900, 1.0, { ex: 'pout' }).svg;
  return `<rect width="1920" height="1080" fill="#cbbfae"/>` + layer(1, chars, cam); }, [0]);
await R.shot(html, out); await R.close(); console.log('wrote', out);
