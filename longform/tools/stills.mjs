// Render review stills (not the video) and a contact sheet.
// node longform/tools/stills.mjs <comp> <outdir> <t1> <t2> ...   (times in seconds)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';

const [comp, outDir, ...ts] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
const root = path.resolve('longform');
const serveUrl = await bundle({entryPoint: path.join(root, 'remotion/index.ts'), publicDir: path.join(root, 'public')});
const browserExecutable = process.env.REMOTION_BROWSER || null;
const composition = await selectComposition({serveUrl, id: comp, browserExecutable});
const files = [];
for (const t of ts) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(t) * composition.fps));
  const output = path.join(outDir, `f${String(frame).padStart(5, '0')}.png`);
  await renderStill({serveUrl, composition, frame, output, browserExecutable, scale: 0.5});
  files.push(output);
}
execFileSync('python3', [path.join(root, 'tools/sheet.py'), path.join(outDir, 'sheet.png'), ...files], {stdio: 'inherit'});
