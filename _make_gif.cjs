const { chromium } = require('@playwright/test');
const { PNG } = require('pngjs');
const { GIFEncoder, quantize, applyPalette } = require('gifenc');
const path = require('path');
const fs = require('fs');

const WIDTH = 960;
const HEIGHT = 540;
const FRAME_MS = 130;                 // ~7.7fps
const TOTAL_MS = 17000 + 2600 + 900;  // travel + hold + reset, matching the page's own cycle
const OUT = path.resolve(__dirname, 'docs/pipeline-flow.gif');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
  const filePath = 'file:///' + path.resolve(__dirname, 'docs/pipeline-flow.html').replace(/\\/g, '/');
  await page.goto(filePath, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);

  const gif = GIFEncoder();
  const frameCount = Math.round(TOTAL_MS / FRAME_MS);
  console.log('Capturing', frameCount, 'frames...');

  const t0 = Date.now();
  for (let i = 0; i < frameCount; i++) {
    const targetElapsed = i * FRAME_MS;
    const now = Date.now() - t0;
    if (targetElapsed > now) await page.waitForTimeout(targetElapsed - now);

    const buf = await page.screenshot({ type: 'png' });
    const png = PNG.sync.read(buf);
    const rgba = new Uint8Array(png.data.buffer, png.data.byteOffset, png.data.length);

    const palette = quantize(rgba, 128);
    const index = applyPalette(rgba, palette);
    gif.writeFrame(index, png.width, png.height, { palette, delay: FRAME_MS, repeat: 0 });

    if (i % 20 === 0) console.log('frame', i, '/', frameCount);
  }

  gif.finish();
  fs.writeFileSync(OUT, gif.bytes());
  await browser.close();
  console.log('GIF written:', OUT, '-', (fs.statSync(OUT).size / 1024 / 1024).toFixed(2), 'MB');
})();
