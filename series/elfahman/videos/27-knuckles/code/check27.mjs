// Numbers check for episode 27 (0 pixels rendered): runs the real scene in headless Chromium and measures, in final screen px, every 0.1 s:
// labels below y 220 and left of x 900 when below y 850; fingertips / joint / cup rim below y 130. Prints the violations as time ranges.
import {build} from 'esbuild';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const {chromium} = createRequire(import.meta.url)('playwright');
const D = 'series/elfahman/videos/27-knuckles/code/', glb = 'data:model/gltf-binary;base64,' + fs.readFileSync('public/elfahman/3d/hand_right.glb').toString('base64');
const r = await build({stdin: {contents: `import {buildStage} from './Stage27'; import {LABELS, labScale, camera, unit, toScreen, END, w} from './timeline27';
  window.run = async (url, a, b, dt) => { const s = await buildStage(url)(), out = [], add = (k, t, v) => out.push([k, t, v]);
    for (let t = a; t < b; t += dt) { s.update(t); const c = camera(t), k = 1000 / (1000 - c.z), q = 820 / 1080, p = s.probe();
      for (const l of LABELS) { const g = labScale(l, t); if (g < 0.6) continue; const [x, y] = toScreen(c, ...unit(l.x, l.y)), hh = l.hh * q * k, hw = l.hw * q * k; add('label ' + l.k, t, [x - hw, x + hw, y - hh, y + hh]); }
      for (const h of p.hands) { add('tips ' + h.name, t, h.box); add('joint ' + h.name, t, h.joint); }
      if (p.cup !== undefined) add('cup', t, p.cup); if (p.jar) add('jar', t, p.jar); }
    return out; };`, resolveDir: path.resolve(D), loader: 'ts'}, bundle: true, write: false, format: 'iife', loader: {'.json': 'json'}, define: {'process.env.NODE_ENV': '"production"'}});
const br = await chromium.launch(), N = 4;
const parts = await Promise.all([...Array(N)].map(async (_, i) => { const pg = await br.newPage(); pg.on('pageerror', (e) => console.log(e.message)); await pg.setContent('<html></html>'); await pg.addScriptTag({content: r.outputFiles[0].text}); return pg.evaluate(([u, a, b]) => window.run(u, a, b, 0.1), [glb, (62.4 * i) / N, (62.4 * (i + 1)) / N]); }));
await br.close(); const all = parts.flat(); fs.writeFileSync('out/check27.json', JSON.stringify(all));
const bad = {}; const flag = (k, t, m) => (bad[k + ' ' + m] ??= []).push([t]);
const range = {};
for (const [k, t, v] of all) {
  if (k.startsWith('label')) { if (v[2] < 220) flag(k, t, 'above y220'); if (v[1] > 900 && v[3] > 850) flag(k, t, 'x>900'); if (v[1] > 1060 || v[0] < 20) flag(k, t, 'off the side'); const q = (range[k] ??= [1e9, -1e9, 1e9, -1e9]); q[0] = Math.min(q[0], v[0]); q[1] = Math.max(q[1], v[1]); q[2] = Math.min(q[2], v[2]); q[3] = Math.max(q[3], v[3]); }
  if (k.startsWith('tips') && v[2] < 130) flag(k, t, 'above y130'); if (k.startsWith('joint') && v[1] < 130) flag(k, t, 'above y130'); if (k === 'cup' && v < 130) flag(k, t, 'above y130');
}
for (const [k, v] of Object.entries(range)) console.log(k.padEnd(18), 'x', v.slice(0, 2).map(Math.round).join('..'), ' y', v.slice(2).map(Math.round).join('..'));
const e = Object.entries(bad); console.log(e.length ? 'VIOLATIONS' : 'NO VIOLATIONS'); for (const [k, ts] of e) console.log(' ', k, ts.map(([t]) => t.toFixed(1)).join(' '));
