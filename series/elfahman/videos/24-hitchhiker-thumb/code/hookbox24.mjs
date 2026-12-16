// Measures the ink box of the 3-line HOOK CARD (Cairo Black, outline included) in headless Chromium: prints x/y extents per line.
// usage: node series/elfahman/videos/24-hitchhiker-thumb/code/hookbox24.mjs <fs> <y1> <y2> <y3>
import {createRequire} from 'node:module';
import fs from 'node:fs';
const {chromium} = createRequire('/')('playwright');
const [fsz, ...ys] = process.argv.slice(2).map(Number);
const b64 = (p) => fs.readFileSync(p).toString('base64');
const css = `@font-face{font-family:Cairo;font-weight:900;src:url(data:font/woff2;base64,${b64('public/elfahman/fonts/cairo-arabic-900-normal.woff2')}) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC}
@font-face{font-family:Cairo;font-weight:900;src:url(data:font/woff2;base64,${b64('public/elfahman/fonts/cairo-latin-900-normal.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+2000-206F}body{margin:0;background:#fff}`;
const L = ['صباعك الكبير', 'بيرجع لورا كده؟', 'جرب دلوقتي!'];
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1920}});
const out = [];
for (let i = 0; i < 3; i++) {
  await pg.setContent(`<style>${css}</style><svg width="1080" height="1920"><text x="510" y="${ys[i]}" text-anchor="middle" direction="rtl" font-family="Cairo" font-weight="900" font-size="${fsz}" stroke="#000" stroke-width="${fsz * 0.2}" stroke-linejoin="round" paint-order="stroke" fill="#fff">${L[i]}</text></svg>`);
  await pg.evaluate(() => document.fonts.ready);
  const png = await pg.screenshot({fullPage: false});
  fs.writeFileSync('/tmp/claude-0/s/284850266523/scratchpad/hb.png', png);
  const {execFileSync} = await import('node:child_process');
  out.push(execFileSync('python3', ['-c', `from PIL import Image; import numpy as np; a=np.array(Image.open('/tmp/claude-0/s/284850266523/scratchpad/hb.png').convert('L')); ys,xs=np.where(a<128); print(xs.min(),xs.max(),ys.min(),ys.max())`]).toString().trim());
}
await br.close();
console.log(L.map((l, i) => `${l}: x ${out[i]}`).join('\n'));
