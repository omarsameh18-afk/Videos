// Numbers check for episode 28 (0 pixels rendered): every label's final screen box, and the speed of what the eye follows (the ear's opening) in every camera move, px per frame at 60 fps.
import {build} from 'esbuild';
const r = await build({entryPoints: ['series/elfahman/videos/28-cotton/code/timeline28.ts'], bundle: true, write: false, format: 'esm', loader: {'.json': 'json'}, external: ['react', 'remotion']});
const src = r.outputFiles[0].text; const fs = await import('node:fs'); fs.writeFileSync('node_modules/.t28.mjs', src); const M = await import(process.cwd() + '/node_modules/.t28.mjs?' + Date.now());
const {LABELS, labScale, labPos, camera, toScreen, inPic, view, shot, HOLE, END, MOVES, SCENES, FACE_X} = M, range = {}, bad = [];
let prev = null; const sp = {}, bs = {};
for (let f = 0; f < END * 60; f++) { const t = f / 60, c = camera(t), k = 1000 / (1000 - c.z), {i, scene} = shot(t);
  for (const l of LABELS) { if (labScale(l, t) < 0.6) continue; const [wx, wy] = labPos(l, t), [x, y] = toScreen(c, wx, wy), a = (l.hw + 3) * k, b = (l.hh + 3) * k, q = (range[l.k] ??= [1e9, -1e9, 1e9, -1e9, t, t]);
    q[0] = Math.min(q[0], x - a); q[1] = Math.max(q[1], x + a); q[2] = Math.min(q[2], y - b); q[3] = Math.max(q[3], y + b); q[5] = t; }
  const pt = scene === 'doctor' ? {x: -0.056, y: 0.011} : HOLE, p = toScreen(c, ...inPic(view(t), pt.x, pt.y)), e = toScreen(c, 110, 1016);
  if (prev && prev.i === i && ['ear', 'doctor'].includes(scene)) { const d = Math.hypot(p[0] - prev.p[0], p[1] - prev.p[1]); if (!(sp[i]?.[0] > d)) sp[i] = [d, t]; }
  if (prev && prev.i === i) { const d = Math.hypot(e[0] - prev.e[0], e[1] - prev.e[1]); if (!(bs[i]?.[0] > d) && e[1] < 1920) bs[i] = [d, t]; }
  prev = {i, p, e}; }
for (const [k, v] of Object.entries(range)) { const p = []; if (v[2] < 220) p.push('above y220'); if (v[1] > 900 && v[3] > 850) p.push('x>900 below y850'); if (v[0] < 12 || v[1] > 1068) p.push('off the side'); console.log(k.padEnd(8), 'x', Math.round(v[0]) + '..' + Math.round(v[1]), 'y', Math.round(v[2]) + '..' + Math.round(v[3]), 'on screen', (v[5] - v[4]).toFixed(2) + ' s', p.join(', ') || 'ok'); }
console.log('target speed, px per frame (max):', Object.entries(sp).map(([i, [d, t]]) => `shot ${i} ${d.toFixed(0)} @${t.toFixed(2)}`).join(' | ')); console.log('board corner speed:', Object.entries(bs).map(([i, [d, t]]) => `${i} ${d.toFixed(0)} @${t.toFixed(2)}`).join(' | '));
console.log('captions step aside:', FACE_X.map(([a, b]) => a.toFixed(2) + '-' + b.toFixed(2)).join(' '));
fs.unlinkSync('node_modules/.t28.mjs');
if (process.argv.includes('--moves')) console.log(JSON.stringify({MOVES, SCENES, T: M.T, LOOP_IN: M.LOOP_IN, END}));
