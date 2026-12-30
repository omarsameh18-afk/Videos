// Stills / contact sheet for episode 29 (bundles the episode entry once into out/build29; REBUNDLE=1 to refresh).
// usage: node .../shots29.mjs <out.png> <t> <t> ...   env: COMP (Elfahman29Leg), SCALE (0.34), COLS, PROPS='{"bare":true}', DIR (keeps the single stills), UI=1 (Shorts UI mock)
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const [out, ...times] = process.argv.slice(2), chromiumOptions = {gl: 'swangle'}, inputProps = JSON.parse(process.env.PROPS || '{}');
const browserExecutable = process.env.REMOTION_BROWSER || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const B = path.resolve(process.env.BUILD || 'out/build29'), DIR = process.env.DIR || "out/shots29"; fs.mkdirSync(DIR, {recursive: true});
const serveUrl = fs.existsSync(B + '/index.html') && process.env.REBUNDLE !== '1' ? B :
  await bundle({entryPoint: path.resolve('series/elfahman/videos/29-leg/code/index.ts'), outDir: B, publicDir: path.resolve('public')});
const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions});
const o = {serveUrl, browserExecutable, chromiumOptions, inputProps, puppeteerInstance: browser, timeoutInMilliseconds: 120000};
const composition = await selectComposition({...o, id: process.env.COMP || 'Elfahman29Leg'}), files = times.map((t) => [`${DIR}/${composition.id}-${t}.png`, t]);
const queue = [...files]; await Promise.all([0, 1, 2, 3].map(async () => { for (let f; (f = queue.shift());) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(parseFloat(f[1]) * composition.fps)); await renderStill({...o, composition, frame, output: f[0], scale: parseFloat(process.env.SCALE || '0.34')}); } }));
await browser.close({silent: true});
execFileSync('python3', ['-c', `
import sys; from PIL import Image, ImageDraw
cols=int(sys.argv[2]); ui=sys.argv[3]=='1'; fs=sys.argv[4:]; ims=[Image.open(p).convert('RGB') for p in fs[0::2]]; w,h=ims[0].size; n=len(ims); cols=min(cols,n); rows=(n+cols-1)//cols
k=w/1080
def mock(im):
  o=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(o)
  d.rectangle([0,0,w,220*k],fill=(0,0,0,70)); d.rectangle([0,1620*k,w,h],fill=(0,0,0,90))
  d.line([0,130*k,w,130*k],fill=(255,0,255,220)); d.line([0,220*k,w,220*k],fill=(0,255,255,220)); d.line([900*k,850*k,900*k,1620*k],fill=(255,255,0,220))
  d.ellipse([930*k,60*k,1000*k,130*k],outline=(255,255,255,255),width=2)
  for i in range(5): y=(900+i*150)*k; d.ellipse([930*k,y,1040*k,y+110*k],fill=(255,255,255,170))
  d.rectangle([40*k,1680*k,520*k,1720*k],fill=(255,255,255,170)); d.rectangle([40*k,1750*k,760*k,1785*k],fill=(255,255,255,140))
  return Image.alpha_composite(im.convert('RGBA'),o).convert('RGB')
g=Image.new('RGB',(cols*(w+6),rows*(h+24)),'white'); d=ImageDraw.Draw(g)
for i,(im,t) in enumerate(zip(ims,fs[1::2])):
  x=(i%cols)*(w+6); y=(i//cols)*(h+24); g.paste(mock(im) if ui else im,(x,y+20)); d.text((x+4,y+4),t+'s',fill='black')
g.save(sys.argv[1])`, out, process.env.COLS || '6', process.env.UI || '0', ...files.flat()]);
console.log('wrote', out);
