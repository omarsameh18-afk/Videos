// Renders the #23 thumbnail still -> images/elfahman/thumbs/elfahman-24-thumb.png (+ .jpg < 2 MB) and the QA copies (180x320, 4:5 crop, side by side with frame 0).
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
const browserExecutable = process.env.REMOTION_BROWSER;
const D = 'images/elfahman/thumbs'; fs.mkdirSync(D, {recursive: true});
const serveUrl = await bundle({entryPoint: 'series/elfahman/videos/24-hitchhiker-thumb/code/index.ts', publicDir: process.cwd() + '/public'});
const png = `${D}/elfahman-24-thumb.png`;
await renderStill({serveUrl, composition: await selectComposition({serveUrl, id: 'Elfahman24Thumb', browserExecutable}), frame: 0, output: png, browserExecutable});
await renderStill({serveUrl, composition: await selectComposition({serveUrl, id: 'Elfahman24Hitch', browserExecutable}), frame: 0, output: `${D}/qa24-frame0.png`, browserExecutable});
execFileSync('python3', ['-c', `
from PIL import Image
D='${D}'; im=Image.open(D+'/elfahman-24-thumb.png').convert('RGB')
im.save(D+'/elfahman-24-thumb.png', icc_profile=None); im.save(D+'/elfahman-24-thumb.jpg', quality=92, optimize=True, subsampling=0)
small=im.resize((180,320), Image.LANCZOS); small.save(D+'/qa24-thumb-180x320.png')
crop=im.crop((0,285,1080,1635)); crop.save(D+'/qa24-thumb-4x5.png')
f0=Image.open(D+'/qa24-frame0.png').convert('RGB')
H=960; parts=[im.resize((540,960)), crop.resize((int(1080*H/1350),H)), f0.resize((540,960))]
sm=small.resize((180,320)); W=sum(p.width for p in parts)+180+60
out=Image.new('RGB',(W,H),'white'); x=0
for p in parts: out.paste(p,(x,0)); x+=p.width+20
out.paste(sm,(x,0)); out.save(D+'/qa24-thumb-side-by-side.png')
`]);
console.log('ok');
