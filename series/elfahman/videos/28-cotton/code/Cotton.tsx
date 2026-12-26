import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Fonts} from '../../../../../src/elfahman/lib/fonts';
import {FPS, clamp, easeIn, easeOut, popIn, rand, seg} from '../../../../../src/elfahman/lib/anim';
import {Layer} from '../../../../../src/elfahman/lib/camera';
import {SetBack, SetFront, DESK_SCREEN_Y} from '../../../../../src/elfahman/lib/Set';
import {CANVAS, Character, HEAD, Pose, PoseKey, blinkTimes, mouthStates, poseAt, squashAt} from '../../../../../src/elfahman/lib/Character';
import {Captions, Group, RED, YELLOW, Word} from '../../../../../src/elfahman/lib/Captions';
import {SweatDrop} from '../../../../../src/elfahman/lib/fx';
import {T as Txt, YEL, INK} from '../../../../../src/elfahman/Boards17';
import {Board3D} from '../../../../../src/elfahman/lib3d/Board3D';
import {buildStage} from './Play28';
import {END, FACE_X, HOOK_GONE, HOOK_OUT, LABELS, LOOP_IN, Lab, SENT, T, camera, duck, inPic, labPos, labScale, shot, view, w, words} from './timeline28';
import ENV from './cotton.env.json';
import WW from './cotton.wordw.json';
import VOL from './cotton.vol.json';
import VO from '../audio/vo.mp3';
import S_RUB from '../audio/sfx/rub.wav';
import S_RUBS from '../audio/sfx/rubshort.wav';
import S_THUD from '../audio/sfx/thud.wav';
import S_AIR from '../audio/sfx/airlow.wav';
import S_PULSE from '../audio/sfx/pulse.wav';
import S_SCATTER from '../audio/sfx/scatter.wav';
import S_TAG from '../audio/sfx/tagpop.wav';
import S_SCAN from '../audio/sfx/scan.wav';
import S_SWELL from '../audio/sfx/swell.wav';
import S_HIT from '../audio/sfx/warmhit.wav';
import S_PUSH from '../audio/sfx/push.wav';
import S_CLOSE from '../audio/sfx/close.wav';
import S_TOWEL from '../audio/sfx/towel.wav';
import S_SQUEEZE from '../audio/sfx/squeeze.wav';
import S_DING from '../audio/sfx/ding.wav';
import S_CLEAN from '../audio/sfx/clean.wav';
import S_SWAY from '../audio/sfx/sway.wav';
import S_FALL from '../audio/sfx/fallair.wav';

// Episode 28: cotton in the ear. LAYOUT = #27 (../../27-knuckles/code/Knuckles.tsx), unchanged: set, board x 110 y 106 820 x 910 on the character plane,
// الفهمان at 0.42 behind the desk, captions at y 1385, the 3-line hook card. The board shows the tested picture kit (./Stage28.ts), played by ./Play28.ts;
// the 2.5D camera travels (./timeline28.ts). 11 ready pictures, 0 new ones, 0 downloads. Voice: ONE eleven_v4 take, re-paced with tools/pace.py.
export const COTTON_DURATION_S = END;

// ============================================================ character
const TALKABLE: Pose[] = ['hero', 'explain', 'point_up', 'thinking', 'temple', 'thumbs_up', 'worried'];
const S = (i: number) => SENT[i].s;
export const POSES: PoseKey[] = [
  [0, 'shocked'],                                  // 1
  [S(1), 'explain'], [T.fall, 'shocked'],          // 2
  [T.c3, 'explain'],                               // 3
  [T.c4, 'worried'],                               // 4
  [T.c5, 'thinking'],                              // 5
  [T.c7, 'explain'],                               // 6 (below the frame) -> 7
  [T.c10, 'temple'], [w(80), 'point_up'],          // 9 explain -> 10
  [T.c12, 'explain'], [w(93), 'thumbs_up'],        // 12
  [T.c13, 'thinking'], [w(102), 'hero'],           // 13
  [T.c15, 'explain'], [w(127), 'thumbs_up'],       // 15
  [T.c16 + 0.08, 'explain'], [w(130), 'temple'], [w(131), 'point_up'], // 16
];
const MOUTH = mouthStates((ENV as {level: number[]}).level);
const BLINKS = blinkTimes(END, 28);
const CS = 0.42;                                  // = #27
const CHAR_X = 540 - (CANVAS[0] * CS) / 2;        // = #27
const CHAR_Y = DESK_SCREEN_Y - 1450 * CS;         // = #27

// ============================================================ captions (from line 2): 2-3 words, key words coloured, ZERO tashkeel
const strip = (x: string) => x.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
const COL: Record<number, string> = {};
const paint = (c: string, ...ids: number[]) => ids.forEach((i) => { COL[i] = c; });
paint(YELLOW, 11, 12, 20, 21, 26, 27, 42, 49, 56, 57, 73, 74, 78, 79, 85, 86, 97, 104, 105, 115, 120, 130);
paint(RED, 14, 16, 34, 44, 59, 60, 61, 91, 125);
const CARDS: number[][] = [
  [7, 8], [9, 10], [11, 12], [13], [14], [15, 16], [17, 18, 19], [20, 21], [22, 23], [24, 25], [26, 27], [28, 29], [30, 31],
  [32, 33, 34], [35, 36], [37, 38], [39, 40], [41, 42], [43, 44], [45, 46, 47], [48, 49], [50, 51, 52], [53, 54], [55, 56, 57], [58], [59, 60],
  [61, 62], [63, 64, 65], [66, 67], [68, 69, 70], [71, 72], [73, 74], [75, 76, 77], [78, 79], [80, 81, 82], [83, 84], [85, 86, 87], [88, 89], [90, 91],
  [92, 93], [94, 95], [96, 97], [98, 99], [100, 101], [102, 103], [104, 105], [106, 107, 108], [109, 110], [111, 112], [113, 114, 115],
  [116, 117], [118, 119], [120, 121], [122, 123], [124, 125], [126, 127], [128, 129], [130, 131],
];
export const GROUPS: Group[] = (() => {
  if (CARDS.flat().join() !== Array.from({length: 125}, (_, i) => i + 7).join()) throw new Error('a word is missing from the caption cards');
  const ww = WW as Record<string, number>, cl = (x: string) => x.replace(/\.\.\.|…/g, '').replace(/[.،,:]$/g, '');
  const out: Group[] = CARDS.map((c) => {
    const ws: Word[] = c.map((i) => ({w: strip(words[i].w), s: words[i].s, e: words[i].e, ...(COL[i] ? {c: COL[i]} : {})}));
    return {words: ws, s: ws[0].s, e: ws[ws.length - 1].e, fs: 92, maxW: 780, w100: ws.reduce((a, x, j) => a + (ww[cl(x.w)] ?? ww[x.w] ?? 60 * cl(x.w).length) + (j ? ww[' '] : 0), 0)};
  });
  out[0].s = HOOK_GONE; // no normal caption while the hook card is up
  for (let k = 0; k < out.length; k++) { const nx = out[k + 1]; out[k].e = nx ? (nx.s - out[k].e < 1.2 ? nx.s : out[k].e + 0.25) : LOOP_IN - 0.14; } // the last one is gone before the card returns
  for (const [a, b] of FACE_X) for (const g of out) { if (g.s < a && g.e > a) g.e = a; else if (g.s >= a && g.s < b + 0.03) g.s = b + 0.03; }
  return out;
})();
const CAP_Y = 1385; // = #27

// ============================================================ the HOOK CARD (= #27: only the text, its sizes and colours change; numbers from Look28c)
const HOOK: [number, number, string, string][] = [[730, 88, 'لو لسه بتنضف', '#fff'], [842, 98, 'ودنك بالقطن', '#FFD23F'], [962, 98, 'بطّل النهارده!', '#FF5A4E']];
const HOOK_X = 510;
const HookCard: React.FC<{t: number}> = ({t}) => {
  const out = t < LOOP_IN - 0.13 ? seg(t, HOOK_OUT, HOOK_GONE) : 1 - seg(t, LOOP_IN - 0.13, LOOP_IN - 0.01);
  if (out >= 1) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - out}}>
      <g transform={`translate(0 ${-70 * easeOut(out)})`}>
        {HOOK.map(([y, fs, x, c]) => <text key={y} x={HOOK_X} y={y} textAnchor="middle" direction="rtl" fontFamily="Cairo" fontWeight={900} fontSize={fs}
          stroke="#000" strokeWidth={fs * 0.2} strokeLinejoin="round" paintOrder="stroke" fill={c} style={{filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.35))'}}>{x}</text>)}
      </g>
    </svg>
  );
};

// ============================================================ flat things on the board (world px of the board's plane)
const Label: React.FC<{l: Lab; t: number}> = ({l, t}) => {
  const s = labScale(l, t); if (s <= 0.001) return null;
  const [x, y] = labPos(l, t), box = (fill: string, rx = l.hh, sw = 5) => <rect x={-l.hw} y={-l.hh} width={2 * l.hw} height={2 * l.hh} rx={rx} fill={fill} stroke={INK} strokeWidth={sw} />;
  let body: React.ReactNode = null;
  if (l.kind === 'num') body = <g>{box(YEL)}<Txt x={0} y={3} size={l.size} color={INK}>{l.text}</Txt></g>;
  if (l.kind === 'pill') body = <g>{box('#fff', l.hh, l.pic ? 3 : 5)}<Txt x={0} y={l.size * 0.05} size={l.size} color={INK}>{l.text}</Txt></g>;
  if (l.kind === 'check') body = <g>{[[INK, 40], ['#43C463', 22]].map(([c, k]) => <path key={c} d="M -44 4 L -12 36 L 46 -34" fill="none" stroke={c as string} strokeWidth={k} strokeLinecap="round" strokeLinejoin="round" />)}</g>;
  if (l.kind === 'tag') {
    const d = t - T.scatter, n = l.letters!.length;
    body = <g>{box('#fff', 14)}
      {d < 0 ? <Txt x={0} y={3} size={l.size} color={INK}>{l.text}</Txt> : l.letters!.map((ch, i) => { const u = clamp(d / 0.42), q = (n - 1) / 2 - i, r = rand(i * 3.1 + l.x * 10) - 0.5; // the letters come apart and drop
        return u >= 1 ? null : <Txt key={i} x={q * 30 * (1 + 1.1 * u) + 30 * r * u} y={3 - 34 * Math.sin(Math.PI * Math.min(1, u * 1.2)) * (0.6 + r) + 120 * easeIn(u)} size={l.size * (1 - 0.35 * u)} color={INK} rot={(r * 260) * u} o={1 - easeIn(u)}>{ch}</Txt>; })}
      {d > 0.16 && <g transform={`scale(${popIn(d - 0.16, 0.24)})`}><Txt x={0} y={3} size={l.size * 1.2} color="#E8453A">؟</Txt></g>}</g>;
  }
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{body}</g>;
};
// red rings from his ear with each stress; bigger when the pain comes back
const RINGS: [number, number][] = [[w(22), 1], [w(24), 1], [w(25), 1], [w(26), 1], [w(27), 1], [w(30), 1.75], [w(31), 1.75]];
const Rings: React.FC<{t: number; list: [number, number][]}> = ({t, list}) => {
  const [x, y] = inPic(view(t), 0.13, 0.10);
  return <>{list.flatMap(([a, k]) => [0, 1, 2].map((j) => { const u = clamp((t - a - j * 0.09) / 0.55); if (u <= 0 || u >= 1) return null;
    return <circle key={`${a}${j}`} cx={x} cy={y} r={k * (22 + 88 * easeOut(u))} fill="none" stroke="#F2281E" strokeWidth={10 * (1 - u) + 3} opacity={0.95 * (1 - u * u)} />; }))}</>;
};
const Overlay: React.FC<{t: number}> = ({t}) => {
  const {i} = shot(t);
  const scan = seg(t, w(42), w(42) + 0.55), beat = (a: number) => (t < a ? 0 : Math.min(1, (t - a) / 0.07) * Math.exp(-4.2 * Math.max(0, t - a - 0.07)));
  const p5 = i === 5 ? clamp(beat(w(34)) + 0.85 * beat(w(35)) + 0.75 * beat(w(36)) + 0.18 * seg(t, w(34), w(36))) : 0;
  return <>
    {p5 > 0 && <div style={{position: 'absolute', left: -6, top: -6, width: BW, height: BH, background: 'radial-gradient(ellipse 56% 56% at 50% 46%, rgba(20,6,26,0) 45%, rgba(20,6,26,0.92) 100%)', opacity: p5}} />}
    <svg width={BW} height={BH} viewBox={`${BX} ${BY} ${BW} ${BH}`} style={{position: 'absolute', left: -6, top: -6}}>
      {i === 6 && scan > 0 && scan < 1 && <g transform={`translate(0 ${BY + BH * (0.03 + 0.94 * scan)})`}><rect x={BX} y={-46} width={BW} height={46} fill="url(#scan28)" /><rect x={BX} y={-2.5} width={BW} height={5} fill="#E9FBFF" /></g>}
      <defs><linearGradient id="scan28" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FE6FF" stopOpacity="0" /><stop offset="1" stopColor="#8FE6FF" stopOpacity="0.55" /></linearGradient></defs>
      {i === 4 && <Rings t={t} list={RINGS} />}{i === 18 && <Rings t={t} list={[[T.c15b, 1.2], [T.c15b + 0.33, 1.2]]} />}
      {LABELS.map((l) => <Label key={l.k} l={l} t={t} />)}
    </svg></>;
};

// ============================================================ board (= #27)
const BX = 110, BY = 106, BW = 820, BH = 910;

// ============================================================ sound (synthesized: series/elfahman/tools/cotton_sfx.py; no music). dB = relative to "18 dB under the voice"
type Cue = [number, string, number];
const D: Record<string, string> = {rub: S_RUB, rubshort: S_RUBS, thud: S_THUD, airlow: S_AIR, pulse: S_PULSE, scatter: S_SCATTER, tagpop: S_TAG, scan: S_SCAN, swell: S_SWELL, warmhit: S_HIT, push: S_PUSH,
  close: S_CLOSE, towel: S_TOWEL, squeeze: S_SQUEEZE, ding: S_DING, clean: S_CLEAN, sway: S_SWAY, fallair: S_FALL};
export const SFX: Cue[] = [
  [0, 'd:rub', -1], [HOOK_OUT, 'whoosh', -4], [w(8), 'd:rubshort', -3], [T.slideOut, 'd:rubshort', -1],              // 1-2
  [T.fallCut, 'd:sway', 0], [T.fall, 'd:fallair', 0], [T.land, 'd:thud', 7],
  [T.a3, 'd:airlow', 3],                                                                                          // 3
  ...RINGS.map(([a, k]): Cue => [a, 'd:pulse', a === w(31) ? 1 : k > 1 ? 4 : 1]), ...[0, 1, 2, 3, 4].map((n): Cue => [w(26) + 0.12 * n, 'd:tagpop', -3]),   // 4
  [w(34), 'd:pulse', 3], [w(35), 'd:pulse', 3], [w(38), 'd:tagpop', 0], [w(38) + 0.12, 'd:tagpop', 0], [w(38) + 0.24, 'd:tagpop', 0], [T.scatter, 'd:scatter', 0], // 5
  [w(41) + 0.1, 'd:scan', 0], [w(44), 'd:swell', 0], [w(48), 'd:swell', -1], [w(49), 'd:tagpop', -1],                 // 6
  [T.a7, 'd:airlow', 3], [T.lit - 0.05, 'd:warmhit', 8],                                                            // 7: 10 dB under the voice, starts in the gap before "حتة"
  [T.check, 'd:ding', 2], [T.rare, 'd:tagpop', 0], [T.c10, 'whoosh', -4], [w(77), 'd:rubshort', -2], [w(80), 'swish', -3], // 9-10
  [T.p1 - 0.03, 'd:push', 3], [T.p2 - 0.03, 'd:push', 4], [T.shut, 'd:close', 3],                                   // 11
  [w(93), 'd:rubshort', -2], [T.a12, 'd:airlow', 3], [T.b12, 'd:close', -4],                                         // 12
  [T.a13, 'd:airlow', 2], [T.b13, 'd:clean', -2],                                                                   // 13
  ...[w(108), w(108) + 0.28, w(110), w(110) + 0.28].map((a): Cue => [a, 'd:squeeze', 1]), [w(113), 'd:sway', 0],    // 14
  [T.c15 + 0.05, 'd:towel', 0], [T.c15b, 'd:pulse', 3], [T.c15b + 0.33, 'd:pulse', 2], [w(127), 'd:ding', -2],        // 15
  [T.c16, 'whoosh', -5], [T.c16 + 0.1, 'd:rubshort', -3], [LOOP_IN - 0.13, 'swish', -5],                             // 16
];
const vol = (n: string, db: number) => (VOL as Record<string, number>)[n] * 10 ** (db / 20);
const sfxFile = (n: string) => (n.startsWith('d:') ? D[n.slice(2)] : staticFile(`elfahman/sfx/${n}.wav`));

// ============================================================ composition. rest = debug only: drift + shake off (layout comparison with #27); bare = no hook card / captions
export const Cotton: React.FC<{rest?: boolean; bare?: boolean}> = ({rest = false, bare = false}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = camera(t, rest);
  const pose = poseAt(t, POSES);
  const squash = Math.max(squashAt(t, POSES), t > END - 0.07 ? Math.sin(((t - END + 0.07) / 0.07) * Math.PI / 2) : 0);
  const vf = Math.round(t * FPS);
  const talking = TALKABLE.includes(pose) && vf < MOUTH.length;
  const mouth = talking ? MOUTH[vf] : 0;
  const blink = BLINKS.some((b) => t >= b && t < b + 0.1) && pose !== 'shocked' && t > 0.3;
  const ROOM = 0.06; // = #27
  const ws = POSES.filter(([, p]) => p === 'worried').map(([k]) => k).filter((k) => k <= t).pop() ?? 0;
  return (
    <AbsoluteFill style={{backgroundColor: '#140e0b'}}>
      <Fonts />
      <SetBack cam={cam} dim={ROOM} />
      <Layer cam={cam} z={1000}>
        <div style={{position: 'absolute', left: BX - BW * 0.32, top: BY - BH * 0.48, width: BW * 1.64, height: BH * 1.96, borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(255,233,176,0.18) 55%, rgba(255,233,176,0) 72%)'}} />
        <div style={{position: 'absolute', left: BX - 16, top: BY - 16, width: BW + 32, height: BH + 32, borderRadius: 26, background: '#8a5a33', border: `10px solid ${INK}`, boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', left: BX, top: BY, width: BW, height: BH, borderRadius: 14, overflow: 'hidden', border: `6px solid ${INK}`, boxSizing: 'border-box', background: '#FBF6EA'}} />
      </Layer>
      <Board3D t={t} cam={cam} build={buildStage} />
      <Layer cam={cam} z={1000}>
        <div style={{position: 'absolute', left: BX, top: BY, width: BW, height: BH, borderRadius: 14, overflow: 'hidden', border: '6px solid transparent', boxSizing: 'border-box'}}>
          <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 62% 58% at 50% 42%, rgba(255,246,216,0.06) 0%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.22) 100%)'}} />
          <Overlay t={t} />
        </div>
      </Layer>
      <Layer cam={cam} z={1000}>
        <div style={{position: 'absolute', inset: 0}}>
          <Character pose={pose} mouth={mouth} blink={blink} x={CHAR_X} y={CHAR_Y + duck(t)} scale={CS} squash={squash} t={t}>
            <svg width={10} height={10} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              {pose === 'worried' && [0, 1, 2].map((i) => <SweatDrop key={i} x={HEAD[0] + (i % 2 ? 230 : -220)} y={HEAD[1] - 170} dt={t - (ws + 0.15 + i * 0.95)} s={0.9} />)}
            </svg>
          </Character>
        </div>
      </Layer>
      <SetFront cam={cam} dim={ROOM} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 78% 62% at 50% 36%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.3) 100%)'}} />
      {!bare && <HookCard t={t} />}
      {!bare && <Captions t={t} groups={GROUPS} colors={{}} y={CAP_Y} x={460} />}
      <Audio src={VO} />
      {SFX.map(([tt, n, db], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(tt * fps))} durationInFrames={Math.round(3 * fps)}>
          <Audio src={sfxFile(n)} volume={vol(n, db)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
