import React from 'react';
import {AbsoluteFill, Audio, useCurrentFrame, useVideoConfig} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {FPS, INK} from '../../../../../src/elfahman/lib/anim';
import {Layer} from '../../../../../src/elfahman/lib/camera';
import {DESK_SCREEN_Y, SetBack, SetFront} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character, Pose, PoseKey, blinkTimes, mouthStates, poseAt, squashAt} from '../../../../../src/elfahman/lib/Character';
import {Captions, Group, RED, Word, YELLOW, clean} from '../../../../../src/elfahman/lib/Captions';
import {BOARD, Board3D, Stage} from '../../../../../src/elfahman/lib3d/Board3D';
import {build29} from './Stage29';
import {direct} from './Direct29';
import {E, END, T, at, camera, down, duck, words} from './timeline29';
import ENV from './leg.env.json';
import WW from './leg.wordw.json';
import VO from '../audio/vo.mp3';
import SFX from '../audio/sfx_mix.wav';

// Episode 29: the bouncing leg. The picture = Look29.tsx (the approved preview), unchanged; added here: the real voice, lip-sync, blinks, poses hidden in the
// squash, caption cards, the sound (one mix, tools/leg_sfx.py, on the same clock) and 60 fps. Every time comes from ./timeline29.ts.
export const LEG_DURATION_S = END;
const CS = 0.42, W = '#fff', CHAR_X = 540 - (CANVAS[0] * CS) / 2, CHAR_Y = DESK_SCREEN_Y - 1450 * CS, BACK = END - 0.15;

// ============================================================ character (seen in lines 1 and 13 only; `shocked` has no mouth sprites, so its mouth stays as drawn)
export const POSES: PoseKey[] = [[0, 'shocked'], [T.c3, 'explain'], [at(13, 8), 'worried'], [at(13, 9), 'point_up'], [END - 0.3, 'shocked']];
const TALKABLE: Pose[] = ['explain', 'point_up', 'worried'], MOUTH = mouthStates((ENV as {level: number[]}).level), BLINKS = blinkTimes(END, 29);
const BREATH = Math.round(0.27 * END) / (0.27 * END); // whole breaths in the video, so the loop closes

// ============================================================ captions (from line 2): 2-3 words, colours by word as in Look29
const YEL = ['قلبك', 'التاني!', 'التاني.', 'القلب', 'صدرك', 'بسهولة.', 'سمّانة', 'السمّانة', 'كعبك،', 'بتعصر', 'وبوابة', 'صغيرة', 'تلات', 'ساعات،', 'نفس', 'ونفس'],
  REDS = ['بينام،', 'تورم!', 'تزقه', 'بيطلع', 'بتقفل', 'بيتجمع', 'ضاقت', 'ممنوع', 'تتحرك.', 'ورمت', 'إوعى', 'تبطّل!'];
const SIZES = [[3, 1, 3, 3], [2, 3, 2, 2], [2, 2, 2, 3], [2, 2, 2, 2], [2, 2, 3, 3], [2, 2, 2, 2], [2, 2, 3, 2, 3], [3, 2, 2, 2, 2, 1, 2], [3, 2], [2, 2, 2], [3, 1, 3, 1], [2, 2, 3, 2, 2, 1]]; // words per card, lines 2-13
// his face (world y 925-1095 + duck) crosses the captions' band while he goes down and comes back: no caption in those moments
const FACE_X: [number, number][] = (() => { const o: [number, number][] = []; let a = -1;
  for (let f = Math.floor(T.in0 * FPS); f <= END * FPS; f++) { const t = f / FPS, c = camera(t), d = duck(t), y = (wy: number) => 960 + (wy + d - c.y) * 1000 / (1000 - c.z), h = d > 0.5 && y(1095) > 1325 && y(925) < 1450;
    if (h && a < 0) a = t; if (!h && a >= 0) { o.push([a - 1 / FPS, t + 1 / FPS]); a = -1; } } return o; })();
export const GROUPS: Group[] = (() => {
  const ww = WW as Record<string, number>, out: Group[] = []; let k = words.findIndex((x) => x.line === 1);
  SIZES.forEach((sz, li) => sz.forEach((n) => { const c = words.slice(k, k + n); k += n; if (c.some((x) => x.line !== li + 1)) throw new Error('a caption card crosses a line');
    const ws: Word[] = c.map((x) => ({w: x.w, s: x.s, e: x.e, c: REDS.includes(x.w) ? RED : YEL.includes(x.w) ? YELLOW : W}));
    out.push({words: ws, s: ws[0].s, e: ws[n - 1].e, fs: 92, maxW: 760, w100: ws.reduce((a, x, j) => a + ww[clean(x.w)] + (j ? ww[' '] : 0), 0)}); }));
  if (k !== words.length) throw new Error('a word is missing from the caption cards');
  out.forEach((g, i) => { const nx = out[i + 1]; g.e = nx ? (nx.s - g.e < 0.6 ? nx.s - 0.03 : g.e + 0.25) : BACK; });
  out[0].s = Math.max(out[0].s, T.in0 + 0.53); // he has left the picture (as in Look29)
  for (const [a, b] of FACE_X) for (const g of out) { if (g.s < a && g.e > a) g.e = a; else if (g.s >= a && g.s < b + 0.03) g.s = b + 0.03; }
  return out;
})();

// ============================================================ the HOOK CARD, exactly as in Look29.tsx
const Ln: React.FC<{y: number; fs: number; p: [string, string][]}> = ({y, fs, p}) => <text x={510} y={y} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={fs} stroke="#000" strokeWidth={fs * 0.2} strokeLinejoin="round" paintOrder="stroke">{p.map(([x, c], i) => <tspan key={i} fill={c}>{x}{i < p.length - 1 ? ' ' : ''}</tspan>)}</text>;
const HookCard: React.FC<{t: number}> = ({t}) => {
  const back = t > BACK, up = E(t, T.hookOut, T.hookOut + 0.2) * 900; if (!back && t >= T.hookOut + 0.2) return null;
  return <svg width={1080} height={1920} style={{position: 'absolute'}}><g transform={`translate(0 ${back ? 0 : -up})`} opacity={back ? 1 : 1 - up / 900}><Ln y={762} fs={82} p={[['رجلك اللي بتهزها دي…', W]]} /><Ln y={866} fs={98} p={[['بتشغل', '#FFD23F']]} /><Ln y={984} fs={108} p={[['قلبك التاني!', '#FF5A4E']]} /></g></svg>;
};

const build = async (): Promise<Stage> => { const k = await build29(); return {scene: k.scene, camera: k.camera, update: (t) => direct(k, t)}; };
export const Leg: React.FC<{bare?: boolean}> = ({bare = false}) => {
  const {fps} = useVideoConfig(), t = useCurrentFrame() / fps, cam = camera(t), pose = poseAt(t, POSES), vf = Math.round(t * FPS);
  const mouth = TALKABLE.includes(pose) && vf < MOUTH.length ? MOUTH[vf] : 0, blink = pose !== 'shocked' && BLINKS.some((b) => t >= b && t < b + 0.1);
  return <AbsoluteFill style={{backgroundColor: '#04202b'}}><Fonts /><SetBack cam={cam} dim={0.06} />
    <Layer cam={cam} z={1000}><div style={{position: 'absolute', left: 94, top: 90, width: 852, height: 942, borderRadius: 26, background: '#8a5a33', border: `10px solid ${INK}`, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: BOARD.x, top: BOARD.y, width: BOARD.w, height: BOARD.h, borderRadius: 14, border: `6px solid ${INK}`, boxSizing: 'border-box', background: '#FBF6EA'}} /></Layer>
    <Board3D t={t} cam={cam} build={build} />
    <Layer cam={cam} z={1000}><Character pose={pose} mouth={mouth} blink={blink} squash={squashAt(t, POSES)} x={CHAR_X} y={CHAR_Y + duck(t) + 5 * down(t)} scale={CS} t={t * BREATH} /></Layer><SetFront cam={cam} dim={0.06} />
    {!bare && <HookCard t={t} />}{!bare && <Captions t={t} groups={GROUPS} colors={{}} y={1415} x={510} />}
    <Audio src={VO} /><Audio src={SFX} />
  </AbsoluteFill>;
};
