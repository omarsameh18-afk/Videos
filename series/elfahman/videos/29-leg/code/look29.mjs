import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions = {gl: 'swangle'};
const serveUrl = await bundle({entryPoint: path.resolve('series/elfahman/videos/29-leg/code/Look29.tsx'), outDir: path.resolve('out/look29')});
const composition = await selectComposition({serveUrl, id: 'Proto', browserExecutable, chromiumOptions}); console.log(composition.durationInFrames / 30, 's');
const t0 = Date.now(); let last = 0;
await renderMedia({serveUrl, composition, codec: 'h264', crf: 20, muted: true, scale: 0.5, concurrency: +(process.env.C || 4), outputLocation: process.argv[2] || 'out/look29.mp4', browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000, onProgress: ({progress}) => { if (progress - last > .1) { last = progress; console.log(Math.round(progress * 100) + '%', Math.round((Date.now() - t0) / 1000) + 's'); } }});
