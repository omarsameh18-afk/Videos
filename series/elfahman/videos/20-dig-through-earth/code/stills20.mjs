// Stills / contact sheet for episode 20 (bundles the episode entry once into out/build20).
// usage: node series/elfahman/videos/20-dig-through-earth/code/stills20.mjs <out.png> <t> <t> ...   env: COMP (default Elfahman20Dig), SCALE, REBUNDLE=1, COLS
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const [out, ...times] = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_BROWSER || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const B = path.resolve('out/build20');
const serveUrl = fs.existsSync(B + '/index.html') && process.env.REBUNDLE !== '1' ? B :
  await bundle({entryPoint: path.resolve('series/elfahman/videos/20-dig-through-earth/code/index.ts'), outDir: B, publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id: process.env.COMP || 'Elfahman20Dig', browserExecutable});
const files = [];
fs.mkdirSync('out/stills20', {recursive: true});
for (const t of times) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(parseFloat(t) * 60));
  const o = `out/stills20/${composition.id}-f${String(frame).padStart(4, '0')}.png`;
  await renderStill({serveUrl, composition, frame, output: o, scale: parseFloat(process.env.SCALE || '0.25'), browserExecutable});
  files.push([o, t]);
}
execFileSync('python3', ['-c', `
import sys; from PIL import Image, ImageDraw
cols=int(sys.argv[2]); fs=sys.argv[3:]; ims=[Image.open(p) for p in fs[0::2]]; w,h=ims[0].size; n=len(ims); cols=min(cols,n); rows=(n+cols-1)//cols
g=Image.new('RGB',(cols*(w+6),rows*(h+28)),'white'); d=ImageDraw.Draw(g)
for i,(im,t) in enumerate(zip(ims,fs[1::2])):
  x=(i%cols)*(w+6); y=(i//cols)*(h+28); g.paste(im.convert('RGB'),(x,y+24)); d.text((x+4,y+4),t+'s',fill='black')
g.save(sys.argv[1])`, out, process.env.COLS || '6', ...files.flat()]);
console.log('wrote', out);
