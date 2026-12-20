// Measures the ink box of the 3-line HOOK CARD of #26 (Cairo Black, outline included, per-line sizes) in headless Chromium.
// usage: node series/elfahman/videos/26-fuel-week/code/hookbox26.mjs <fs1> <fs2> <fs3> <y1> <y2> <y3>
import {createRequire} from 'node:module';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const {chromium} = createRequire('/')('playwright');
const a = process.argv.slice(2).map(Number); const fsz = a.slice(0, 3), ys = a.slice(3);
const b64 = (p) => fs.readFileSync(p).toString('base64');
const css = `@font-face{font-family:Cairo;font-weight:900;src:url(data:font/woff2;base64,${b64('public/elfahman/fonts/cairo-arabic-900-normal.woff2')}) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC}
@font-face{font-family:Cairo;font-weight:900;src:url(data:font/woff2;base64,${b64('public/elfahman/fonts/cairo-latin-900-normal.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+2000-206F}body{margin:0;background:#fff}`;
const L = ['لو البنزين خلص', 'من الدنيا كلها أسبوع…', 'هيحصل إيه؟'];
const tmp = '/tmp/claude-0/s/171471719108/scratchpad/hb.png';
const br = await chromium.launch(); const pg = await br.newPage({viewport: {width: 1080, height: 1920}});
const out = [];
for (let i = 0; i < 3; i++) {
  await pg.setContent(`<style>${css}</style><svg width="1080" height="1920"><text x="510" y="${ys[i]}" text-anchor="middle" direction="rtl" font-family="Cairo" font-weight="900" font-size="${fsz[i]}" stroke="#000" stroke-width="${fsz[i] * 0.2}" stroke-linejoin="round" paint-order="stroke" fill="#fff">${L[i]}</text></svg>`);
  await pg.evaluate(() => document.fonts.ready);
  fs.writeFileSync(tmp, await pg.screenshot({fullPage: false}));
  out.push(execFileSync('python3', ['-c', `from PIL import Image; import numpy as np; a=np.array(Image.open('${tmp}').convert('L')); ys,xs=np.where(a<128); print(xs.min(),xs.max(),ys.min(),ys.max())`]).toString().trim());
}
await br.close();
console.log(L.map((l, i) => `${l} (${fsz[i]} px): x0 x1 y0 y1 = ${out[i]}`).join('\n'));
