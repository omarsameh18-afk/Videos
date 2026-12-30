// Prints every value of T beside its word, writes out/t29.json (for leg_sfx.py) and t-table.md. usage: node .../dump29.mjs
import {build} from 'esbuild'; import fs from 'node:fs';
const D = 'series/elfahman/videos/29-leg/', r = await build({entryPoints: [D + 'code/timeline29.ts'], bundle: true, write: false, format: 'esm', loader: {'.json': 'json'}, external: ['react', 'remotion', 'react/jsx-runtime']});
fs.writeFileSync('node_modules/.t29.mjs', r.outputFiles[0].text); const M = await import(process.cwd() + '/node_modules/.t29.mjs?' + Date.now()); fs.unlinkSync('node_modules/.t29.mjs');
const {T, F, END, words, SCENES} = M, near = (t) => words.reduce((a, w) => Math.abs(w.s - t) < Math.abs(a.s - t) ? w : a);
const rows = Object.entries(T).map(([k, t]) => { const w = near(t); return `| ${k} | ${t.toFixed(3)} | ${w.w} (line ${w.line + 1}) | ${w.s.toFixed(3)} | ${(t - w.s).toFixed(2)} |`; });
const md = `# T table, #29 (seconds)\n\nEND ${END.toFixed(3)} · F ${F.toFixed(4)} bounces/s (${(F * END).toFixed(2)} in the video) · ${words.length} words\n\n| T | time | nearest word start | word at | T - word |\n|---|---|---|---|---|\n${rows.join('\n')}\n\nCuts: ${SCENES.map(([a, n]) => a.toFixed(2) + ' ' + n).join(' · ')}\n`;
fs.writeFileSync(D + 't-table.md', md); fs.mkdirSync('out', {recursive: true}); fs.writeFileSync('out/t29.json', JSON.stringify({T, F, END, words, SCENES})); console.log(md);
