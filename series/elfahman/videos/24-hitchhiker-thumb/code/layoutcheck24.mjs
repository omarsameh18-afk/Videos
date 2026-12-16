// Layout check for episode 24: stills at 0 s, 15 s, 40 s of #24 next to #23 -> <out>/layout-check.png,
// plus frame 0 at phone size (360x640) with a YouTube Shorts UI mock (bottom 25% dark bar, right 15% button column),
// and frame 0 of #24 next to frame 0 of #23 -> <out>/frame0-phone.png
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
const out = process.argv[2]; mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: 'series/elfahman/videos/24-hitchhiker-thumb/code/index.ts', publicDir: process.cwd() + '/public'});
const browserExecutable = process.env.REMOTION_BROWSER;
const files = [];
for (const id of ['Elfahman23Gas', 'Elfahman24Hitch']) {
  const composition = await selectComposition({serveUrl, id, browserExecutable});
  for (const s of [0, 15, 40]) {
    const output = `${out}/${id}-${s}.png`;
    await renderStill({serveUrl, composition, frame: s * 60, output, browserExecutable, scale: 0.5});
    files.push([output, `${id === 'Elfahman24Hitch' ? '#24' : '#23'} ${s}s`]);
  }
}
const order = [0, 3, 1, 4, 2, 5].map((i) => files[i]);
const guides = 'drawbox=x=0:y=20:w=540:h=2:color=cyan,drawbox=x=0:y=575:w=540:h=2:color=cyan,drawbox=x=20:y=0:w=2:h=960:color=cyan,drawbox=x=520:y=0:w=2:h=960:color=cyan,drawbox=x=0:y=625:w=540:h=2:color=yellow,drawbox=x=0:y=750:w=540:h=2:color=yellow,drawbox=x=0:y=775:w=540:h=2:color=red';
execFileSync('ffmpeg', ['-v', 'error', '-y', ...order.flatMap(([f]) => ['-i', f]), '-filter_complex',
  `${order.map(([, l], i) => `[${i}:v]${guides},drawtext=text='${l}':x=10:y=930:fontsize=26:fontcolor=red[v${i}]`).join(';')};${order.map((_, i) => `[v${i}]`).join('')}xstack=inputs=6:layout=0_0|540_0|1080_0|1620_0|2160_0|2700_0`, `${out}/layout-check.png`]);
// phone mock: 360x640; bottom 25% (y 480-640) dark bar, right 15% (x 306-360) button column
const mock = 'scale=360:640,drawbox=x=0:y=480:w=360:h=160:color=black@0.55:t=fill,drawbox=x=306:y=0:w=54:h=480:color=black@0.35:t=fill,' +
  [0, 1, 2, 3].map((i) => `drawbox=x=316:y=${250 + i * 55}:w=34:h=34:color=white@0.8:t=fill`).join(',') +
  ',drawbox=x=12:y=560:w=200:h=12:color=white@0.8:t=fill,drawbox=x=12:y=585:w=150:h=10:color=white@0.6:t=fill';
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', files[3][0], '-i', files[0][0], '-filter_complex',
  `[0:v]${mock},drawtext=text='#24 frame 0 (phone)':x=8:y=8:fontsize=16:fontcolor=red[a];[1:v]${mock},drawtext=text='#23 frame 0 (phone)':x=8:y=8:fontsize=16:fontcolor=red[b];[a][b]hstack=inputs=2`, `${out}/frame0-phone.png`]);
console.log('ok');
