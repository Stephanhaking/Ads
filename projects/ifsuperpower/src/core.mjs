// Renderer core: one Chromium page; the static defs (material gradients, textures) are uploaded ONCE into a
// hidden <svg>, every frame only replaces the frame SVG. Motion blur = averaged sub-frame samples (low count).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { staticDefs } from './lib/components.mjs';
import { newFrame, CTX } from './lib/util.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const uri = (f, mime) => `data:${mime};base64,${fs.readFileSync(path.join(ROOT, 'assets', f)).toString('base64')}`;
export const TEX = { paint: uri('paint.jpg', 'image/jpeg'), grain: uri('grain.png', 'image/png'), cloud: [0, 1, 2].map((k) => uri(`cloud_${k}.png`, 'image/png')) };
export async function makeRenderer() {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await page.setContent(`<html><body style="margin:0;background:#000;overflow:hidden"><svg width="0" height="0" style="position:absolute"><defs>${staticDefs(TEX)}</defs></svg><div id="L"></div></body></html>`);
  // draw(t) -> svg body string. samples: list of [t, weight-free] for motion blur (averaged by progressive opacity)
  const frameSVG = (drawAt, ts) => ts.map((t, i) => { newFrame(t); const body = drawAt(t); return `<svg width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;left:0;top:0;opacity:${(1 / (i + 1)).toFixed(4)}"><defs>${CTX.defs.join('')}</defs>${body}</svg>`; }).join('');
  return {
    async shot(html, file) { await page.evaluate((h) => { document.getElementById('L').innerHTML = h; }, html); await page.screenshot({ path: file }); },
    frameSVG, close: () => browser.close(), page,
  };
}
