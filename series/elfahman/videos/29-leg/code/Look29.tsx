// Silent moving preview of #29 with estimated word times: node series/elfahman/videos/29-leg/code/look29.mjs
import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {INK} from '../../../../../src/elfahman/lib/anim';
import {Layer} from '../../../../../src/elfahman/lib/camera';
import {DESK_SCREEN_Y, SetBack, SetFront} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character} from '../../../../../src/elfahman/lib/Character';
import {BOARD, Board3D, Stage} from '../../../../../src/elfahman/lib3d/Board3D';
import {build29} from './Stage29';
import {direct} from './Direct29';
import {E, END, T, camera, down, duck, words} from './timeline29';
const FPS = 30, CS = 0.42, W = '#fff', Y = '#FFD23F', Rd = '#FF5A4E';
const YEL = ['قلبك', 'التاني!', 'التاني.', 'القلب', 'صدرك', 'بسهولة.', 'سمّانة', 'السمّانة', 'كعبك،', 'بتعصر', 'وبوابة', 'صغيرة', 'تلات', 'ساعات،', 'نفس', 'ونفس'], RED = ['بينام،', 'تورم!', 'تزقه', 'بيطلع', 'بتقفل', 'بيتجمع', 'ضاقت', 'ممنوع', 'تتحرك.', 'ورمت', 'إوعى', 'تبطّل!'];
const Ln: React.FC<{y: number; fs: number; p: [string, string][]}> = ({y, fs, p}) => <text x={510} y={y} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={fs} stroke="#000" strokeWidth={fs * 0.2} strokeLinejoin="round" paintOrder="stroke">{p.map(([x, c], i) => <tspan key={i} fill={c}>{x}{i < p.length - 1 ? ' ' : ''}</tspan>)}</text>;
const chunks = (() => { const o: (typeof words)[] = []; let c: typeof words = []; words.forEach((x, i) => { if (x.line === 0) return; c.push(x); const nx = words[i + 1]; if (c.length === 3 || !nx || nx.line !== x.line || /[…،.!:]$/.test(x.w)) { o.push(c); c = []; } }); return o; })();
const build = async (): Promise<Stage> => { const k = await build29(); return {scene: k.scene, camera: k.camera, update: (t) => direct(k, t)}; };
export const Look: React.FC = () => {
  const t = useCurrentFrame() / FPS, cam = camera(t), dk = duck(t), up = E(t, T.hookOut, T.hookOut + 0.2) * 900, back = t > END - 0.15, ch = t < T.in0 + 0.5 || back ? null : chunks.filter((c) => t >= c[0].s - 0.03).slice(-1)[0];
  const sp = words.some((x) => t >= x.s && t < x.e) ? 0.5 + 0.5 * Math.sin(t * 34) : 0, bob = 5 * down(t);
  return <AbsoluteFill style={{backgroundColor: '#04202b'}}><Fonts /><SetBack cam={cam} dim={0.06} />
    <Layer cam={cam} z={1000}><div style={{position: 'absolute', left: 94, top: 90, width: 852, height: 942, borderRadius: 26, background: '#8a5a33', border: `10px solid ${INK}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: BOARD.x, top: BOARD.y, width: BOARD.w, height: BOARD.h, borderRadius: 14, border: `6px solid ${INK}`, boxSizing: 'border-box', background: '#FBF6EA'}} /></Layer>
    <Board3D t={t} cam={cam} build={build} />
    <Layer cam={cam} z={1000}><Character pose={t < T.c3 ? 'shocked' : t > END - 1.4 ? 'shocked' : 'explain'} mouth={sp} blink={false} x={540 - (CANVAS[0] * CS) / 2} y={DESK_SCREEN_Y - 1450 * CS + dk + bob} scale={CS} t={t} /></Layer><SetFront cam={cam} dim={0.06} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {(t < T.hookOut + 0.2 || back) && <g transform={`translate(0 ${back ? 0 : -up})`} opacity={back ? 1 : 1 - up / 900}><Ln y={762} fs={82} p={[['رجلك اللي بتهزها دي…', W]]} /><Ln y={866} fs={98} p={[['بتشغل', Y]]} /><Ln y={984} fs={108} p={[['قلبك التاني!', Rd]]} /></g>}
      {ch && <Ln y={1415} fs={92} p={ch.map((x) => [x.w, RED.includes(x.w) ? Rd : YEL.includes(x.w) ? Y : W])} />}</svg></AbsoluteFill>;
};
registerRoot(() => <Composition id="Proto" component={Look} durationInFrames={Math.round(END * FPS)} fps={FPS} width={1080} height={1920} />);
