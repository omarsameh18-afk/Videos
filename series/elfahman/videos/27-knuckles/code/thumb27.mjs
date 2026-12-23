// Renders the #27 thumbnail -> images/elfahman/thumbs/elfahman-27-thumb.png (+ .jpg < 2 MB) and the QA copies (180x320, 4:5 crop).
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
const browserExecutable = process.env.REMOTION_BROWSER || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions = {gl: 'swangle'};
const D = 'images/elfahman/thumbs', serveUrl = await bundle({entryPoint: 'series/elfahman/videos/27-knuckles/code/index.ts', publicDir: process.cwd() + '/public'});
await renderStill({serveUrl, composition: await selectComposition({serveUrl, id: 'Elfahman27Thumb', browserExecutable, chromiumOptions}), frame: 0, output: `${D}/elfahman-27-thumb.png`, browserExecutable, chromiumOptions});
execFileSync('python3', ['-c', `
from PIL import Image
D='${D}'; im=Image.open(D+'/elfahman-27-thumb.png').convert('RGB')
im.save(D+'/elfahman-27-thumb.png', icc_profile=None); im.save(D+'/elfahman-27-thumb.jpg', quality=92, optimize=True, subsampling=0)
small=im.resize((180,320), Image.LANCZOS); small.save(D+'/qa27-thumb-180x320.png'); crop=im.crop((0,285,1080,1635)); crop.save(D+'/qa27-thumb-4x5.png')
H=960; g=Image.new('RGB',(540+20+768+20+180,H),'white'); g.paste(im.resize((540,960)),(0,0)); g.paste(crop.resize((768,960)),(560,0)); g.paste(small,(1348,0)); g.save('out/thumb27.png')
`]);
console.log('ok');
